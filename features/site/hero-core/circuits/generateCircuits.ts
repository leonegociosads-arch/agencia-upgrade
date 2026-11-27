/**
 * Gerador procedural dos circuitos — FONTE ÚNICA da geometria: o SVG desenha as trilhas, o Canvas 2D
 * anda sobre as mesmas amostras e as portas são as da logo projetada.
 *
 * Revisão de 26/11/2026 (P0, pedido do dono: o dobro de trilhas, roteamento de placa de verdade):
 * 1. Portas procedurais por faixa do contorno real (`ports.ts`), agrupadas em barramentos.
 * 2. Cada alimentadora é ROTEADA (A* octilinear, `router.ts`) de um ponto da borda até o raio da sua
 *    porta: entrada perpendicular à borda (≥ 2 × P), dobras de 45°/90° com custo, desvios por um ponto
 *    intermediário sorteado, ruído suave de custo e "componentes" invisíveis — em vez de moldes
 *    retos. Linhas do mesmo barramento se atraem e correm juntas a P/2; a última dobra de cada linha
 *    cai numa distância sorteada além do halo (sem "moldura invisível").
 * 3. Secundárias terminam em "vias" (pads) reservadas ANTES das alimentadoras — as alimentadoras
 *    desviam delas, como numa placa.
 * Regras que não mudam: só 0°/45°/90°; zero cruzamentos; nada no vão do U, no corte verde, na cunha
 * nem no respiro; só o último segmento de alimentadora entra no halo; dobras e pads fora das zonas de
 * silêncio, do indicador e das faixas de borda. Sem `Math.random`: mesma semente + mesmo palco =
 * mesmos circuitos (remount e resize não "sorteiam" de novo).
 */

import { HERO_CORE_CONFIG, perDevice, pick } from "../config/heroCoreConfig";
import type { ResolvedPort } from "../brand/logoGeometry";
import { inBox, inEllipse, type Box, type StageLayout } from "../layout/stageLayout";
import { createRng, type Rng } from "./prng";
import { buildTracePath, type TracePath, type Vec } from "./tracePath";
import { getStageObstacles, offsetPolyline, segmentDistance, selfCrosses, type StageObstacles } from "./geometry";
import { planPorts, type PortPlan } from "./ports";
import {
  DIRS,
  RouterWork,
  nodeAt,
  nodeX,
  nodeY,
  nodesToVertices,
  passable,
  prepare,
  route,
  type RouteGoal,
  type RouteRequest,
  type RouteSeg,
  type RouterGrid,
} from "./router";

export { getStageObstacles, polylinesCross, segmentDistance, segmentsIntersect, type StageObstacles } from "./geometry";

const C = HERO_CORE_CONFIG;

export type Edge = "left" | "right" | "top" | "bottom";

export interface CircuitStub {
  readonly vertices: Vec[];
  readonly path: TracePath;
  readonly pad: Vec;
}

export interface CircuitTrace {
  readonly id: string;
  /** Identificador estável do "lugar" da trilha (renovação gera outra trilha no mesmo slot). */
  readonly slot: string;
  readonly kind: "feeder" | "secondary";
  /** Borda de onde a trilha nasce (limite de pulsos por borda, sorteio por lado). */
  readonly side: Edge;
  readonly vertices: Vec[];
  readonly path: TracePath;
  readonly bends: number;
  readonly busId?: string;
  readonly port?: ResolvedPort;
  /** Porta projetada no palco (fim real da trilha, antes da sobreposição sob a borda). */
  readonly portStage?: Vec;
  /** Direção unitária do último segmento (rumo à logo). */
  readonly approachDir?: Vec;
  readonly pad?: Vec;
  readonly stub?: CircuitStub;
}

export interface CircuitSet {
  readonly traces: CircuitTrace[];
  readonly feeders: CircuitTrace[];
  readonly secondaries: CircuitTrace[];
  readonly seed: string;
}

export interface GenerateOptions {
  readonly seed?: string;
  /** Fração das trilhas mantida (qualidade reduzida = 0,7; saem secundárias primeiro). */
  readonly traceFraction?: number;
  /** Renovações aplicadas por slot (geração N da trilha secundária daquele slot). */
  readonly renewals?: ReadonlyMap<string, number>;
}

/** Sobreposição da ponta sob a borda da logo (encaixe — a borda/bisel cobre a ponta). */
const TIP_OVERLAP = 1.5;

// ---------------------------------------------------------------------------------------------
// Grade do roteador (estática por palco + semente)
// ---------------------------------------------------------------------------------------------

interface GridBundle {
  readonly grid: RouterGrid;
  readonly work: RouterWork;
  readonly keepouts: Box[];
}

const gridMemo = new WeakMap<StageLayout, Map<string, GridBundle>>();

function getGrid(layout: StageLayout, seed: string): GridBundle {
  let bySeed = gridMemo.get(layout);
  if (!bySeed) {
    bySeed = new Map();
    gridMemo.set(layout, bySeed);
  }
  const cached = bySeed.get(seed);
  if (cached) return cached;
  const bundle = buildGrid(layout, seed);
  bySeed.set(seed, bundle);
  return bundle;
}

function buildGrid(layout: StageLayout, seed: string): GridBundle {
  const sub = layout.sub;
  const P = layout.pitch;
  const W = layout.width;
  const H = layout.height;
  const ni = Math.floor(W / sub) + 1;
  const nj = Math.floor(H / sub) + 1;
  const rng = createRng(`${seed}|grid|${layout.device}`);
  const halo = layout.haloBox;

  // "Componentes" invisíveis: ilhas retangulares longe do halo que as trilhas contornam.
  const keepouts: Box[] = [];
  const want = perDevice(C.router.keepouts, layout.device);
  const [kMin, kMax] = C.router.keepoutSize;
  for (let attempt = 0; attempt < 80 && keepouts.length < want; attempt++) {
    const w = rng.range(kMin, kMax) * P;
    const h = rng.range(kMin, kMax) * P;
    const cx = rng.range(P + w / 2, W - P - w / 2);
    const cy = rng.range(layout.headerBand + 2 * P + h / 2, H - layout.bottomBand - P - h / 2);
    const box: Box = { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 };
    if (boxesNear(box, halo, 3 * P) || boxesNear(box, layout.indicatorBox, 2 * P)) continue;
    if (keepouts.some((k) => boxesNear(k, box, 3 * P))) continue;
    keepouts.push(box);
  }

  // Ruído de valor suave (manchas de custo de ~5 × P): desvios orgânicos.
  const cell = C.router.noiseScale * P;
  const li = Math.ceil(W / cell) + 2;
  const lj = Math.ceil(H / cell) + 2;
  const lattice = new Float32Array(li * lj);
  for (let k = 0; k < lattice.length; k++) lattice[k] = rng.next();
  const noiseAt = (x: number, y: number) => {
    const fx = x / cell;
    const fy = y / cell;
    const i0 = Math.floor(fx);
    const j0 = Math.floor(fy);
    const tx = smooth(fx - i0);
    const ty = smooth(fy - j0);
    const v = (i: number, j: number) => lattice[Math.min(lj - 1, j) * li + Math.min(li - 1, i)];
    return (v(i0, j0) * (1 - tx) + v(i0 + 1, j0) * tx) * (1 - ty) + (v(i0, j0 + 1) * (1 - tx) + v(i0 + 1, j0 + 1) * tx) * ty;
  };

  const moatW = C.router.moatWidth * P;
  const n = ni * nj;
  const free = new Uint8Array(n);
  const bend = new Uint8Array(n);
  const weight = new Float32Array(n);
  for (let j = 0; j < nj; j++) {
    const y = j * sub;
    for (let i = 0; i < ni; i++) {
      const x = i * sub;
      const k = j * ni + i;
      const blocked = inBox(x, y, halo) || inBox(x, y, layout.indicatorBox, 4) || keepouts.some((b) => inBox(x, y, b));
      free[k] = blocked ? 0 : 1;
      const silent = layout.silence.some((e) => inEllipse(x, y, e));
      bend[k] = !blocked && !silent && y >= layout.headerBand && y <= H - layout.bottomBand ? 1 : 0;
      // "Fosso" em volta do halo: andar rente ao halo custa mais — as trilhas chegam RADIAIS e não
      // fecham o caminho das portas vizinhas.
      const dHalo = Math.max(halo.x0 - x, x - halo.x1, halo.y0 - y, y - halo.y1);
      const moat = dHalo > 0 && dHalo < moatW ? C.router.moatCost - 1 : 0;
      weight[k] = 1 + C.router.noise * noiseAt(x, y) + (silent ? C.router.silenceCost - 1 : 0) + moat;
    }
  }
  const grid: RouterGrid = { sub, ni, nj, free, bend, weight };
  return { grid, work: new RouterWork(grid), keepouts };
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

function boxesNear(a: Box, b: Box, gap: number): boolean {
  return a.x0 < b.x1 + gap && a.x1 > b.x0 - gap && a.y0 < b.y1 + gap && a.y1 > b.y0 - gap;
}

// ---------------------------------------------------------------------------------------------
// Validador final (rede de segurança das regras da Seção 2)
// ---------------------------------------------------------------------------------------------

interface Seg extends RouteSeg {
  readonly owner: string;
}

class Validator {
  readonly segs: Seg[] = [];
  constructor(
    readonly layout: StageLayout,
    readonly obstacles: StageObstacles,
    readonly maxBends: number,
  ) {}

  /** Vértice de dobra ou pad: proibido em zonas de silêncio, faixas de borda, indicador, halo. */
  bendPointOk(x: number, y: number): boolean {
    const L = this.layout;
    if (y < L.headerBand || y > L.height - L.bottomBand) return false;
    if (x < 0 || x > L.width) return false;
    if (L.silence.some((e) => inEllipse(x, y, e))) return false;
    if (inBox(x, y, L.indicatorBox, 4)) return false;
    if (inBox(x, y, L.haloBox)) return false;
    return true;
  }

  check(vertices: Vec[], opts: { owner: string; bus: string; feeder: boolean }): boolean {
    const L = this.layout;
    const P = L.pitch;
    const n = vertices.length;
    if (n < 2 || n - 2 > this.maxBends) return false;
    for (let i = 1; i < n; i++) {
      const dx = vertices[i][0] - vertices[i - 1][0];
      const dy = vertices[i][1] - vertices[i - 1][1];
      const len = Math.hypot(dx, dy);
      if (len < 1e-3) return false;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      if (!(ax < 1e-3 || ay < 1e-3 || Math.abs(ax - ay) < 1e-3)) return false;
      if (n > 2) {
        if (i === 1 && len < C.trace.minLeadIn * P - 1e-6) return false;
        if (i > 1 && len < C.trace.minSegmentAfterBend * P - 1e-6) return false;
      } else if (len < C.trace.minSegment * P) return false;
    }
    for (let i = 1; i < n - 1; i++) if (!this.bendPointOk(vertices[i][0], vertices[i][1])) return false;
    const [sx, sy] = vertices[0];
    if (sx < -0.5 || sx > L.width + 0.5 || sy < -0.5 || sy > L.height + 0.5) return false;
    for (let i = 1; i < n; i++) {
      const a = vertices[i - 1];
      const b = vertices[i];
      const finalFeederSeg = opts.feeder && i === n - 1;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(1, Math.ceil(len / 2));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const x = a[0] + (b[0] - a[0]) * t;
        const y = a[1] + (b[1] - a[1]) * t;
        if (inBox(x, y, L.indicatorBox, 4)) return false;
        if (!finalFeederSeg) {
          if (inBox(x, y, L.haloBox)) return false;
        } else if (len * (1 - t) > 3) {
          if (this.obstacles.inLogo(x, y) || this.obstacles.inForbidden(x, y)) return false;
        }
      }
    }
    if (selfCrosses(vertices)) return false;
    // Folgas: 1 × P de outro barramento (0,92 × P no meio de um passo diagonal da grade); mesmo
    // barramento ≥ 0,65 × P/2 — e nada cruza.
    for (let i = 1; i < n; i++) {
      const a = vertices[i - 1];
      const b = vertices[i];
      for (const s of this.segs) {
        if (s.owner === opts.owner) continue;
        const need = s.bus === opts.bus ? C.router.sameBusMinGap * L.sub * 0.98 : C.layout.clearance * P * 0.92;
        if (segmentDistance(a[0], a[1], b[0], b[1], s.ax, s.ay, s.bx, s.by) < need - 1e-6) return false;
      }
    }
    return true;
  }

  add(vertices: readonly Vec[], owner: string, bus: string) {
    for (let i = 1; i < vertices.length; i++) {
      this.segs.push({ ax: vertices[i - 1][0], ay: vertices[i - 1][1], bx: vertices[i][0], by: vertices[i][1], owner, bus });
    }
  }

  remove(owner: string) {
    for (let i = this.segs.length - 1; i >= 0; i--) if (this.segs[i].owner === owner || this.segs[i].owner === `${owner}:stub`) this.segs.splice(i, 1);
  }
}

// ---------------------------------------------------------------------------------------------
// Bordas, inícios e raios das portas
// ---------------------------------------------------------------------------------------------

interface Start {
  readonly edge: Edge;
  /** Ponto na borda do palco. */
  readonly point: Vec;
  /** Nó da grade no fim da entrada perpendicular. */
  readonly node: number;
  /** Direção da entrada (para dentro do palco). */
  readonly dir: number;
}

const EDGE_DIR: Record<Edge, number> = { left: 0, right: 4, top: 2, bottom: 6 };

function leadInLength(layout: StageLayout, edge: Edge): number {
  const P = layout.pitch;
  const band = edge === "top" ? layout.headerBand : edge === "bottom" ? layout.bottomBand : 0;
  return Math.max(C.trace.minLeadIn * P, band + layout.sub);
}

/** Início na borda `edge` com coordenada ao longo da borda `along` (px; ajustada à grade). */
function makeStart(layout: StageLayout, grid: RouterGrid, edge: Edge, along: number): Start | null {
  const sub = layout.sub;
  const lead = leadInLength(layout, edge);
  const vertical = edge === "left" || edge === "right";
  const lo = vertical ? layout.headerBand + sub : sub;
  const hi = vertical ? layout.height - layout.bottomBand - sub : layout.width - sub;
  const k = Math.round(Math.min(hi, Math.max(lo, along)) / sub);
  if (k * sub < lo - 1e-6 || k * sub > hi + 1e-6) return null;
  let i: number;
  let j: number;
  let point: Vec;
  if (edge === "left") {
    i = Math.ceil(lead / sub);
    j = k;
    point = [0, j * sub];
  } else if (edge === "right") {
    i = Math.floor((layout.width - lead) / sub);
    j = k;
    point = [layout.width, j * sub];
  } else if (edge === "top") {
    i = k;
    j = Math.ceil(lead / sub);
    point = [i * sub, 0];
  } else {
    i = k;
    j = Math.floor((layout.height - lead) / sub);
    point = [i * sub, layout.height];
  }
  const node = nodeAt(grid, i, j);
  if (node < 0) return null;
  return { edge, point, node, dir: EDGE_DIR[edge] };
}

/** Nós da entrada perpendicular (da borda até o nó de início) — precisam estar livres. */
function leadInNodes(grid: RouterGrid, s: Start): number[] {
  const out: number[] = [];
  const [dx, dy] = DIRS[s.dir];
  let i = s.node % grid.ni;
  let j = Math.floor(s.node / grid.ni);
  for (;;) {
    const n = nodeAt(grid, i, j);
    if (n < 0) break;
    out.push(n);
    i -= dx;
    j -= dy;
  }
  return out;
}

/** Nós da grade no raio da porta, de fora do halo para longe da logo. */
function rayNodes(layout: StageLayout, grid: RouterGrid, p: PortPlan, maxBeyond: number): number[] {
  const sub = layout.sub;
  const m = Math.round(p.line / sub);
  const [ex, ey] = p.haloExit;
  let i: number;
  let j: number;
  switch (p.approach) {
    case "fromLeft":
    case "fromRight":
      i = Math.round(ex / sub);
      j = m;
      break;
    case "fromTop":
    case "fromBottom":
      i = m;
      j = Math.round(ey / sub);
      break;
    case "fromBottomLeft":
      i = Math.round(ex / sub);
      j = m - i;
      break;
    default:
      i = Math.round(ex / sub);
      j = i - m;
  }
  const [ux, uy] = DIRS[(p.dir + 4) % 8];
  // volta até ficar dentro do halo, depois anda para fora
  for (let g = 0; g < 4 && !inBox(i * sub, j * sub, layout.haloBox); g++) {
    i -= ux;
    j -= uy;
  }
  const out: number[] = [];
  for (let g = 0; g < 200; g++) {
    const x = i * sub;
    const y = j * sub;
    const n = nodeAt(grid, i, j);
    if (n < 0) break;
    if (!inBox(x, y, layout.haloBox)) {
      if (Math.hypot(x - ex, y - ey) > maxBeyond) break;
      out.push(n);
    }
    i += ux;
    j += uy;
  }
  return out;
}

function gauss(rng: Rng): number {
  // soma de 3 uniformes: aproximação suave e determinística
  return (rng.next() + rng.next() + rng.next() - 1.5) / 0.5;
}

/** Bordas possíveis para uma porta (a do lado de chegada é a principal). */
function edgeChoices(p: PortPlan, layout: StageLayout): Array<{ edge: Edge; weight: number }> {
  const mobile = layout.device === "mobile" || layout.device === "tablet";
  const upper = p.stage[1] < layout.centerY;
  const leftHalf = p.stage[0] < layout.centerX;
  switch (p.approach) {
    case "fromLeft":
      return [
        { edge: "left", weight: mobile ? 0.45 : 0.8 },
        { edge: upper ? "top" : "bottom", weight: mobile ? 0.55 : 0.2 },
      ];
    case "fromRight":
      return [
        { edge: "right", weight: mobile ? 0.45 : 0.8 },
        { edge: upper ? "top" : "bottom", weight: mobile ? 0.55 : 0.2 },
      ];
    case "fromTop":
      return [
        { edge: "top", weight: 0.8 },
        { edge: leftHalf ? "left" : "right", weight: 0.2 },
      ];
    case "fromBottom":
      return [
        { edge: "bottom", weight: 0.8 },
        { edge: leftHalf ? "left" : "right", weight: 0.2 },
      ];
    case "fromBottomLeft":
      return [
        { edge: "left", weight: 0.5 },
        { edge: "bottom", weight: 0.5 },
      ];
    default:
      return [
        { edge: "right", weight: 0.5 },
        { edge: "bottom", weight: 0.5 },
      ];
  }
}

/** Coordenada ao longo da borda para o início de uma porta (espalha as trilhas, converge na logo). */
function alongFor(p: PortPlan, edge: Edge, layout: StageLayout, rng: Rng): number {
  const W = layout.width;
  const H = layout.height;
  const halo = layout.haloBox;
  const P = layout.pitch;
  const desktop = layout.device === "desktop";
  const vertical = edge === "left" || edge === "right";
  const sideApproach = p.approach === "fromLeft" || p.approach === "fromRight";
  if (vertical) {
    if (sideApproach) {
      // mesma borda da chegada: no celular, quase alinhada (pouco espaço lateral)
      const sigma = desktop ? C.router.startSpread * H : layout.device === "landscape" ? 0.18 * H : 0.6 * P;
      return p.stage[1] + gauss(rng) * sigma;
    }
    // chegada por cima/baixo/diagonal vinda da lateral
    if (p.approach === "fromTop") return rng.range(layout.headerBand + P, Math.max(layout.headerBand + 2 * P, halo.y0 - 2 * P));
    if (p.approach === "fromBottom") return rng.range(Math.min(H - layout.bottomBand - 2 * P, halo.y1 + 2 * P), H - layout.bottomBand - P);
    return p.stage[1] + Math.abs(gauss(rng)) * 0.2 * H;
  }
  if (sideApproach) {
    // descendo/subindo pela margem lateral até a altura da porta
    return p.approach === "fromLeft" ? rng.range(P * 0.5, Math.max(P, halo.x0 - P)) : rng.range(Math.min(W - P, halo.x1 + P), W - P * 0.5);
  }
  if (p.approach === "fromBottomLeft") return p.stage[0] - Math.abs(gauss(rng)) * 0.18 * W;
  if (p.approach === "fromBottomRight") return p.stage[0] + Math.abs(gauss(rng)) * 0.18 * W;
  return p.stage[0] + gauss(rng) * (desktop ? C.router.startSpread * 0.75 : 0.22) * W;
}

// ---------------------------------------------------------------------------------------------
// Roteamento de uma trilha
// ---------------------------------------------------------------------------------------------

interface RouteCtx {
  readonly layout: StageLayout;
  readonly grid: RouterGrid;
  readonly work: RouterWork;
  readonly validator: Validator;
  /** dono (barramento) de cada nó reservado (raios de porta, vias). */
  readonly reserved: Map<number, string>;
  /** linhas das portas ainda não roteadas (custo extra para as outras). */
  readonly penalty: Map<number, string>;
  readonly maxBends: number;
  readonly rng: Rng;
}

function baseRequest(ctx: RouteCtx, bus: string, owner: string, segs: readonly RouteSeg[]): Omit<RouteRequest, "start" | "startDir" | "startRun" | "goals"> {
  const P = ctx.layout.pitch;
  return {
    bus,
    segs,
    reserved: ctx.reserved,
    owner,
    penalty: ctx.penalty,
    penaltyCost: C.router.unroutedLineCost * P,
    pitch: P,
    bend45: C.router.bend45 * P,
    bend90: C.router.bend90 * P,
    busAttract: C.router.busAttract,
    sameBusMinGap: C.router.sameBusMinGap,
    maxExpansions: C.router.maxExpansions,
  };
}

/** Roteia uma alimentadora a partir de `start`; devolve os vértices (borda → porta) ou null. */
function routeFeeder(ctx: RouteCtx, p: PortPlan, start0: Start, useWaypoint: boolean, allowShift = true): Vec[] | null {
  const { layout, grid, work } = ctx;
  const P = layout.pitch;
  const base = baseRequest(ctx, p.bus, p.id, []);
  prepare(work, base);
  // Objetivos: nós do raio da porta além do halo (a última dobra cai numa distância sorteada)
  const pref = ctx.rng.range(C.layout.lastBendExtra.min, C.layout.lastBendExtra.max) * P;
  const goals = new Map<number, RouteGoal>();
  for (const n of rayNodes(layout, grid, p, (C.layout.lastBendExtra.max + 2) * P)) {
    if (!passable(work, n)) break;
    const d = Math.hypot(nodeX(grid, n) - p.haloExit[0], nodeY(grid, n) - p.haloExit[1]);
    goals.set(n, { dir: p.dir, extra: Math.abs(d - pref) * 0.5 });
  }
  if (!goals.size) return null;
  const leadOk = (s: Start) => leadInNodes(grid, s).every((n) => passable(work, n));
  // Caminho rápido (o caso comum, graças à ordem circular dos inícios): busca direta do início pedido.
  if (!useWaypoint && leadOk(start0)) {
    const r = route(work, { ...base, start: start0.node, startDir: start0.dir, startRun: 2, goals });
    if (r) return finishFeeder(grid, p, start0, r.nodes);
    if (!allowShift) return null;
  }
  // Senão: só tenta inícios que ALCANÇAM o raio (preenchimento a partir dele) e com a entrada livre;
  // se o pedido não serve, desliza pela borda (até ±10 × P/2).
  const reach = work.floodFrom(goals.keys());
  const startOk = (s: Start) => reach[s.node] === 1 && leadOk(s);
  let start: Start | null = startOk(start0) ? start0 : null;
  if (!start && allowShift) {
    const vertical = start0.edge === "left" || start0.edge === "right";
    const along0 = vertical ? start0.point[1] : start0.point[0];
    for (let k = 1; k <= 10 && !start; k++)
      for (const sgn of [1, -1]) {
        const s2 = makeStart(layout, grid, start0.edge, along0 + sgn * k * layout.sub);
        if (s2 && startOk(s2)) {
          start = s2;
          break;
        }
      }
  }
  if (!start && allowShift) {
    // último recurso: o ponto ALCANÇÁVEL da borda mais perto do pedido (qualquer borda)
    let best: Start | null = null;
    let bestD = Infinity;
    const P2 = layout.pitch;
    for (const edge of ["left", "right", "top", "bottom"] as Edge[]) {
      const vertical = edge === "left" || edge === "right";
      const span = vertical ? layout.height : layout.width;
      for (let a = 0; a <= span; a += layout.sub) {
        const s2 = makeStart(layout, grid, edge, a);
        if (!s2) continue;
        const d = Math.hypot(s2.point[0] - start0.point[0], s2.point[1] - start0.point[1]) + (edge === start0.edge ? 0 : 2 * P2);
        if (d >= bestD || !startOk(s2)) continue;
        best = s2;
        bestD = d;
      }
    }
    start = best;
  }
  if (!start) return null;

  let legNodes: number[] = [];
  let curStart = start.node;
  let curDir = start.dir;
  let curRun = 2;
  const legSegs: RouteSeg[] = [];
  if (useWaypoint) {
    const wp = pickWaypoint(ctx, start, p);
    if (wp >= 0) {
      const leg = route(work, { ...base, start: curStart, startDir: curDir, startRun: curRun, goals: new Map([[wp, { dir: -1, extra: 0 }]]) });
      if (leg) {
        legNodes = leg.nodes;
        curStart = wp;
        curDir = leg.endDir;
        curRun = leg.endRun;
        // a 1ª perna vira obstáculo da 2ª (menos o último trecho, de onde a 2ª continua)
        const v = nodesToVertices(grid, leg.nodes, start.dir).vertices;
        const pts: Vec[] = [[nodeX(grid, start.node), nodeY(grid, start.node)], ...v, [nodeX(grid, wp), nodeY(grid, wp)]];
        for (let k = 1; k < pts.length - 1; k++) legSegs.push({ ax: pts[k - 1][0], ay: pts[k - 1][1], bx: pts[k][0], by: pts[k][1], bus: p.bus });
      }
    }
  }
  const req2: RouteRequest = { ...base, segs: legSegs, start: curStart, startDir: curDir, startRun: curRun, goals };
  if (legSegs.length) prepare(work, req2);
  const leg2 = route(work, req2);
  if (!leg2) {
    if (!legNodes.length) return null;
    // sem desvio: tenta direto
    return routeFeeder(ctx, p, start, false, false);
  }
  return finishFeeder(grid, p, start, legNodes.length ? [...legNodes, ...leg2.nodes.slice(1)] : leg2.nodes);
}

/** Nós da busca → vértices (borda → … → última dobra → porta, com a ponta sob a borda da logo). */
function finishFeeder(grid: RouterGrid, p: PortPlan, start: Start, nodes: number[]): Vec[] {
  const { vertices: inner, lastDir } = nodesToVertices(grid, nodes, start.dir);
  const goalNode = nodes[nodes.length - 1];
  const verts: Vec[] = [start.point];
  for (const v of inner) verts.push(v);
  if (lastDir !== p.dir) verts.push([nodeX(grid, goalNode), nodeY(grid, goalNode)]);
  verts.push([p.stage[0] + p.unit[0] * TIP_OVERLAP, p.stage[1] + p.unit[1] * TIP_OVERLAP]);
  // primeiro vértice (borda) colinear com o nó de início: remove dobra "fantasma"
  return dedupe(verts);
}

function pickWaypoint(ctx: RouteCtx, start: Start, p: PortPlan): number {
  const { layout, grid, work, rng } = ctx;
  const P = layout.pitch;
  const sx = nodeX(grid, start.node);
  const sy = nodeY(grid, start.node);
  const [gx, gy] = p.haloExit;
  const len = Math.hypot(gx - sx, gy - sy);
  if (len < 8 * P) return -1;
  for (let attempt = 0; attempt < 6; attempt++) {
    const t = rng.range(0.3, 0.65);
    const nx = -(gy - sy) / len;
    const ny = (gx - sx) / len;
    const off = rng.range(C.router.waypointOffset[0], C.router.waypointOffset[1]) * P * (rng.chance(0.5) ? 1 : -1);
    const x = sx + (gx - sx) * t + nx * off;
    const y = sy + (gy - sy) * t + ny * off;
    const n = nodeAt(grid, Math.round(x / grid.sub), Math.round(y / grid.sub));
    if (n < 0 || !grid.bend[n] || !passable(work, n) || !work.reach[n]) continue;
    return n;
  }
  return -1;
}

function dedupe(v: Vec[]): Vec[] {
  const out: Vec[] = [];
  for (const p of v) {
    const last = out[out.length - 1];
    if (last && Math.abs(last[0] - p[0]) < 1e-6 && Math.abs(last[1] - p[1]) < 1e-6) continue;
    out.push(p);
  }
  // remove vértices colineares (mesma direção antes e depois)
  for (let i = out.length - 2; i >= 1; i--) {
    const a = out[i - 1];
    const b = out[i];
    const c = out[i + 1];
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    const dot = (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]);
    if (Math.abs(cross) < 1e-6 && dot > 0) out.splice(i, 1);
  }
  return out;
}

function commit(ctx: RouteCtx, vertices: readonly Vec[], owner: string, bus: string) {
  ctx.validator.add(vertices, owner, bus);
  const segs: RouteSeg[] = [];
  for (let i = 1; i < vertices.length; i++) segs.push({ ax: vertices[i - 1][0], ay: vertices[i - 1][1], bx: vertices[i][0], by: vertices[i][1], bus });
  ctx.work.commitSegs(segs, ctx.layout.pitch * 1.05);
}


// ---------------------------------------------------------------------------------------------
// Gerador
// ---------------------------------------------------------------------------------------------

/** Últimos conjuntos gerados (remount / volta de navegação reaproveitam na hora, sem flash). */
const resultCache = new Map<string, CircuitSet>();
const RESULT_CACHE_SIZE = 4;

function cacheKey(layout: StageLayout, options: GenerateOptions): string {
  const renewals = options.renewals ? [...options.renewals.entries()].sort().map(([k, v]) => `${k}:${v}`).join(",") : "";
  return [options.seed ?? C.seed, layout.width, layout.height, layout.viewportW, layout.viewportH, layout.pose, options.traceFraction ?? 1, renewals].join("|");
}

/** Versão síncrona (testes, renovação): consome todos os passos de `generateCircuitsSteps`. */
export function generateCircuits(layout: StageLayout, options: GenerateOptions = {}): CircuitSet {
  const it = generateCircuitsSteps(layout, options);
  for (;;) {
    const r = it.next();
    if (r.done) return r.value;
  }
}

/**
 * Gera os circuitos em PASSOS (`yield` entre portas/barramentos): o motor executa em fatias de poucos
 * ms, sem tarefa longa no carregamento (revisão técnica — o roteamento custa ~100–350 ms de CPU).
 * Se o roteamento ficar abaixo da meta de alimentadoras do aparelho (o dobro da versão anterior),
 * tenta outra variante determinística da mesma semente (no máximo 3) e fica com a melhor — mesma
 * semente + mesmo palco = mesmo resultado.
 */
export function* generateCircuitsSteps(layout: StageLayout, options: GenerateOptions = {}): Generator<void, CircuitSet, void> {
  const key = cacheKey(layout, options);
  const cached = resultCache.get(key);
  if (cached) return cached;
  const target = perDevice(C.layout.feederTarget, layout.device);
  let best: CircuitSet | null = null;
  for (let variant = 0; variant < 3; variant++) {
    const set: CircuitSet = yield* generateOnce(layout, options, variant);
    if (!best || set.feeders.length > best.feeders.length) best = set;
    if (best.feeders.length >= target) break;
  }
  resultCache.set(key, best!);
  if (resultCache.size > RESULT_CACHE_SIZE) resultCache.delete(resultCache.keys().next().value!);
  return best!;
}

function* generateOnce(layout: StageLayout, options: GenerateOptions, variant: number): Generator<void, CircuitSet, void> {
  const seed = options.seed ?? C.seed;
  const P = layout.pitch;
  const device = layout.device;
  const maxBends = pick(C.trace.maxBends, device);
  const obstacles = getStageObstacles(layout);
  const { grid, work } = getGrid(layout, seed);
  yield;
  const validator = new Validator(layout, obstacles, maxBends);
  const rng = createRng(`${seed}|${device}|${Math.round(layout.width)}x${Math.round(layout.height)}|v${variant}`);
  const radius = C.trace.bendRadius * P;
  const ctx: RouteCtx = { layout, grid, work, validator, reserved: new Map(), penalty: new Map(), maxBends, rng };
  work.resetCommitted();

  // ---- Portas e raios reservados ----
  const ports: PortPlan[] = yield* planPorts(layout, obstacles, rng);
  yield;
  for (const p of ports) for (const n of rayNodes(layout, grid, p, C.router.corridor * P)) ctx.reserved.set(n, p.bus);

  // ---- Vias das secundárias (reservadas antes: as alimentadoras desviam delas) ----
  const secCount = perDevice(C.layout.secondaries, device);
  const vias: Array<{ slot: string; side: Edge; node: number }> = [];
  for (let s = 0; s < secCount; s++) {
    const side = SECONDARY_SIDES[s % SECONDARY_SIDES.length];
    const node = pickPad(ctx, side, ports, createRng(`${seed}|via|${s}`));
    if (node < 0) continue;
    const slot = `sec-${s}`;
    vias.push({ slot, side, node });
    reserveAround(ctx, node, slot);
  }

  // ---- Alimentadoras ----
  const traces: CircuitTrace[] = [];
  const wpChance = perDevice(C.router.waypointChance, device);
  const pushFeeder = (p: PortPlan, v: Vec[], side: Edge) => {
    traces.push({
      id: `feeder-${p.id}`,
      slot: `feeder-${p.id}`,
      kind: "feeder",
      side,
      vertices: v,
      path: buildTracePath(v, radius),
      bends: v.length - 2,
      busId: p.bus,
      port: p.port,
      portStage: p.stage,
      approachDir: p.unit,
    });
  };
  // Inícios na borda na MESMA ordem circular das portas em volta da logo: no anel logo↔borda, só
  // assim as trilhas chegam sem se cruzar e nenhuma porta fica cercada pelas vizinhas.
  const starts = assignStarts(ports, layout, rng);
  // Enquanto uma porta não é roteada, a linha do raio dela até o seu início CUSTA caro para as outras
  // trilhas (atravessá-la é o que cercaria a porta). Ao rotear (ou desistir), o custo sai.
  const lines = new Map<string, number[]>();
  for (const p of ports) {
    const wish = starts.get(p.id)!;
    const st = makeStart(layout, grid, wish.edge, wish.along);
    const ray = rayNodes(layout, grid, p, C.router.corridor * P + layout.sub);
    if (!st || !ray.length) continue;
    const nodes = rasterLine(grid, ray[ray.length - 1], st.node);
    for (const n of nodes) if (!ctx.penalty.has(n)) ctx.penalty.set(n, p.id);
    lines.set(p.id, nodes);
  }
  const release = (p: PortPlan) => {
    for (const n of lines.get(p.id) ?? []) if (ctx.penalty.get(n) === p.id) ctx.penalty.delete(n);
  };
  const buses = new Map<string, PortPlan[]>();
  for (const p of ports) buses.set(p.bus, [...(buses.get(p.bus) ?? []), p]);
  // Ordem de varredura angular (a partir da maior folga entre portas): as portas ainda não roteadas
  // ficam todas de um lado — ninguém é cercado pelos dois lados.
  const order = [...buses.values()];
  const angOf = (m: PortPlan[]) => Math.atan2(m[0].haloExit[1] - layout.centerY, m[0].haloExit[0] - layout.centerX);
  order.sort((a, b) => angOf(a) - angOf(b));
  if (order.length > 1) {
    let gapAt = 0;
    let gapMax = -1;
    for (let i = 0; i < order.length; i++) {
      const a = angOf(order[i]);
      const b = angOf(order[(i + 1) % order.length]) + (i + 1 === order.length ? 2 * Math.PI : 0);
      if (b - a > gapMax) {
        gapMax = b - a;
        gapAt = (i + 1) % order.length;
      }
    }
    order.push(...order.splice(0, gapAt));
  }
  for (const members of order) {
    members.sort((a, b) => a.line - b.line);
    const waypoint = rng.chance(wpChance);
    let leader: { p: PortPlan; v: Vec[] } | null = null;
    for (let m = 0; m < members.length; m++) {
      yield;
      const p = members[m];
      const owner = `feeder-${p.id}`;
      // Seguidor do barramento: a trilha do líder deslocada para o raio desta porta (dobram juntas).
      if (leader) {
        release(p);
        const a = p.unit;
        const nx = a[1];
        const ny = -a[0];
        const d = (p.stage[0] - leader.p.stage[0]) * nx + (p.stage[1] - leader.p.stage[1]) * ny;
        const off = offsetPolyline(leader.v.slice(0, -1).concat([[leader.p.stage[0], leader.p.stage[1]]]), d);
        if (off) {
          off[off.length - 1] = [p.stage[0] + a[0] * TIP_OVERLAP, p.stage[1] + a[1] * TIP_OVERLAP];
          const v = clampStartToEdge(off, layout);
          if (v && validator.check(v, { owner, bus: p.bus, feeder: true })) {
            commit(ctx, v, owner, p.bus);
            pushFeeder(p, v, sideOfStart(v[0], layout));
            continue;
          }
        }
      }
      const wish = starts.get(p.id)!;
      release(p);
      const tries: Array<{ edge: Edge; along: number; wp: boolean }> = [
        { edge: wish.edge, along: wish.along, wp: waypoint && m === 0 },
        { edge: wish.edge, along: wish.along, wp: false },
      ];
      let done = false;
      for (const t of tries) {
        const start = makeStart(layout, grid, t.edge, t.along);
        const v = start ? routeFeeder(ctx, p, start, t.wp) : null;
        if (!v || !validator.check(v, { owner, bus: p.bus, feeder: true })) continue;
        commit(ctx, v, owner, p.bus);
        pushFeeder(p, v, sideOfStart(v[0], layout));
        if (!leader) leader = { p, v };
        done = true;
        break;
      }
      // Entrada reta da borda (o raio da porta chega livre até a borda — comum nas laterais do celular)
      if (!done) {
        const v = straightFeeder(ctx, p);
        if (v && validator.check(v, { owner, bus: p.bus, feeder: true })) {
          commit(ctx, v, owner, p.bus);
          pushFeeder(p, v, sideOfStart(v[0], layout));
        }
      }
    }
  }

  // ---- Secundárias (até as vias reservadas) ----
  for (const via of vias) {
    yield;
    const gen = options.renewals?.get(via.slot) ?? 0;
    const t =
      gen === 0
        ? routeSecondary(ctx, via.slot, via.side, via.node, createRng(`${seed}|${via.slot}|0`))
        : routeSecondary(ctx, via.slot, via.side, -1, createRng(`${seed}|${via.slot}|${gen}`), gen);
    if (t) traces.push(t);
  }

  // ---- Ramais (stubs) ----
  const stubRatio = pick(C.layout.stubRatio, device);
  const stubRng = createRng(`${seed}|stubs|${device}`);
  for (let i = 0; i < traces.length; i++) {
    const t = traces[i];
    if (!stubRng.chance(stubRatio)) continue;
    const stub = proposeStub(t, layout, stubRng, validator, radius);
    if (stub) {
      validator.add(stub.vertices, `${t.slot}:stub`, `${t.slot}:stub`);
      traces[i] = { ...t, stub };
    }
  }

  return finalize(traces, seed, options.traceFraction ?? 1);
}

/** Qualidade reduzida: mantém uma fração das trilhas — saem as secundárias primeiro, depois as
 * alimentadoras numa ordem estável (o conjunto reduzido é SUBCONJUNTO do completo: a troca recolhe
 * trilhas, não redesenha nada). */
/** Subconjunto reduzido de um conjunto completo (mesma geometria; para o rebaixamento gradual). */
export function subsetCircuits(set: CircuitSet, fraction: number): CircuitSet {
  return finalize(set.traces, set.seed, fraction);
}

function finalize(traces: CircuitTrace[], seed: string, fraction: number): CircuitSet {
  let finalTraces = traces;
  if (fraction < 1) {
    const keep = Math.round(traces.length * fraction);
    const drop = new Set<string>();
    const secondaries = traces.filter((t) => t.kind === "secondary");
    const feeders = traces.filter((t) => t.kind === "feeder");
    const order = [...secondaries.map((t) => t.id), ...[...feeders].sort((a, b) => hashOf(`${seed}|${a.id}`) - hashOf(`${seed}|${b.id}`)).map((t) => t.id)];
    for (const id of order) {
      if (traces.length - drop.size <= keep) break;
      drop.add(id);
    }
    finalTraces = traces.filter((t) => !drop.has(t.id));
  }
  return {
    traces: finalTraces,
    feeders: finalTraces.filter((t) => t.kind === "feeder"),
    secondaries: finalTraces.filter((t) => t.kind === "secondary"),
    seed,
  };
}

function hashOf(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const SECONDARY_SIDES: readonly Edge[] = ["left", "right", "top", "bottom", "left", "right"];

/** Pad (via) de secundária: 1–8 × P além do halo (ou na periferia), longe dos raios das portas. */
function pickPad(ctx: RouteCtx, side: Edge, ports: readonly PortPlan[], rng: Rng, probe?: RouteRequest): number {
  const { layout, grid } = ctx;
  const P = layout.pitch;
  const halo = layout.haloBox;
  const W = layout.width;
  const H = layout.height;
  for (let attempt = 0; attempt < 60; attempt++) {
    const periphery = rng.chance(0.35);
    const d = periphery ? rng.range(9, 16) * P : rng.range(C.layout.secondaryEndBeyondHalo.min, C.layout.secondaryEndBeyondHalo.max) * P;
    let x: number;
    let y: number;
    if (side === "left" || side === "right") {
      x = side === "left" ? halo.x0 - d : halo.x1 + d;
      y = rng.range(layout.headerBand + 2 * P, H - layout.bottomBand - 2 * P);
    } else {
      y = side === "top" ? halo.y0 - d : halo.y1 + d;
      x = rng.range(2 * P, W - 2 * P);
    }
    if (x < 3 * P || x > W - 3 * P || y < layout.headerBand + 2 * P || y > H - layout.bottomBand - P) continue;
    const n = nodeAt(grid, Math.round(x / grid.sub), Math.round(y / grid.sub));
    if (n < 0 || !grid.bend[n] || ctx.reserved.has(n)) continue;
    const nx = nodeX(grid, n);
    const ny = nodeY(grid, n);
    // longe dos raios das portas (deixa a chegada livre)
    const nearRay = ports.some((p) => {
      const far: Vec = [p.haloExit[0] - p.unit[0] * 8 * P, p.haloExit[1] - p.unit[1] * 8 * P];
      return segmentDistance(nx, ny, nx, ny, p.stage[0], p.stage[1], far[0], far[1]) < 1.5 * P;
    });
    if (nearRay) continue;
    if (probe && !passable(ctx.work, n)) continue;
    return n;
  }
  return -1;
}

function reserveAround(ctx: RouteCtx, node: number, owner: string) {
  const g = ctx.grid;
  const i = node % g.ni;
  const j = Math.floor(node / g.ni);
  for (let dj = -1; dj <= 1; dj++)
    for (let di = -1; di <= 1; di++) {
      const n = nodeAt(g, i + di, j + dj);
      if (n >= 0 && !ctx.reserved.has(n)) ctx.reserved.set(n, owner);
    }
}

/** Roteia uma secundária da borda `side` até o pad `padNode` (ou escolhe outro pad, se −1). */
function routeSecondary(ctx: RouteCtx, slot: string, side: Edge, padNode: number, rng: Rng, gen = 0): CircuitTrace | null {
  const { layout, grid, work } = ctx;
  const base = baseRequest(ctx, slot, slot, []);
  const probe: RouteRequest = { ...base, start: 0, startDir: 0, startRun: 2, goals: new Map() };
  prepare(work, probe);
  for (let attempt = 0; attempt < 5; attempt++) {
    const pad = padNode >= 0 && attempt < 2 ? padNode : pickPad(ctx, side, [], rng, probe);
    if (pad < 0) continue;
    if (!passable(work, pad)) continue;
    const px = nodeX(grid, pad);
    const py = nodeY(grid, pad);
    const vertical = side === "left" || side === "right";
    const span = vertical ? layout.height : layout.width;
    const along = (vertical ? py : px) + gauss(rng) * 0.18 * span;
    // início na borda que ALCANÇA o pad (o mais perto do sorteado): sem buscas inúteis entre "cunhas"
    const reach = work.floodFrom([pad]);
    let start: Start | null = null;
    for (let k = 0; k <= Math.ceil(span / layout.sub) && !start; k++)
      for (const sgn of k === 0 ? [1] : [1, -1]) {
        const s2 = makeStart(layout, grid, side, along + sgn * k * layout.sub);
        if (s2 && reach[s2.node] && leadInNodes(grid, s2).every((n) => passable(work, n))) {
          start = s2;
          break;
        }
      }
    if (!start) continue;
    const r = route(work, { ...base, start: start.node, startDir: start.dir, startRun: 2, goals: new Map([[pad, { dir: -1, extra: 0 }]]) });
    if (!r) continue;
    const inner = nodesToVertices(grid, r.nodes, start.dir).vertices;
    const v = dedupe([start.point, ...inner, [px, py]]);
    if (!ctx.validator.check(v, { owner: slot, bus: slot, feeder: false })) continue;
    commit(ctx, v, slot, slot);
    return {
      id: gen === 0 ? slot : `${slot}~${gen}`,
      slot,
      kind: "secondary",
      side,
      vertices: v,
      path: buildTracePath(v, C.trace.bendRadius * layout.pitch),
      bends: v.length - 2,
      pad: v[v.length - 1],
    };
  }
  return null;
}

/**
 * Renovação (Seção 6.1): nova trilha secundária no mesmo slot, com semente derivada. Valida contra
 * todas as outras trilhas do conjunto (a antiga sai). Retorna null se não couber nada válido.
 */
export function renewSecondary(set: CircuitSet, layout: StageLayout, slot: string, generation: number, seed = C.seed): CircuitTrace | null {
  const old = set.traces.find((t) => t.slot === slot);
  if (!old || old.kind !== "secondary") return null;
  const maxBends = pick(C.trace.maxBends, layout.device);
  const obstacles = getStageObstacles(layout);
  const { grid, work } = getGrid(layout, seed);
  const validator = new Validator(layout, obstacles, maxBends);
  const ctx: RouteCtx = { layout, grid, work, validator, reserved: new Map(), penalty: new Map(), maxBends, rng: createRng(`${seed}|${slot}|${generation}`) };
  work.resetCommitted();
  for (const t of set.traces) {
    if (t.slot === slot) continue;
    commit(ctx, t.vertices, t.slot, t.busId ?? t.slot);
    if (t.stub) validator.add(t.stub.vertices, `${t.slot}:stub`, `${t.slot}:stub`);
  }
  return routeSecondary(ctx, slot, old.side, -1, ctx.rng, generation);
}

/** O 1º vértice de uma polilinha deslocada precisa continuar exatamente na borda do palco. */
function clampStartToEdge(v: Vec[], layout: StageLayout): Vec[] | null {
  const [x, y] = v[0];
  const eps = 0.5;
  if (Math.abs(x) < eps || Math.abs(x - layout.width) < eps || Math.abs(y) < eps || Math.abs(y - layout.height) < eps) return v;
  return null;
}

/** Trilha reta da borda até a porta, se o raio da porta sai livre até a borda do palco. */
function straightFeeder(ctx: RouteCtx, p: PortPlan): Vec[] | null {
  const { layout, grid, work } = ctx;
  if (p.unit[0] !== 0 && p.unit[1] !== 0) return null;
  prepare(work, baseRequest(ctx, p.bus, p.id, []));
  const ray = rayNodes(layout, grid, p, Math.max(layout.width, layout.height));
  if (!ray.length || !ray.every((n) => passable(work, n))) return null;
  const last = ray[ray.length - 1];
  const x = nodeX(grid, last);
  const y = nodeY(grid, last);
  // o raio precisa terminar na borda (a menos de P/2 dela)
  const edgePoint: Vec | null =
    p.unit[0] > 0 && x < grid.sub ? [0, p.stage[1]] : p.unit[0] < 0 && x > layout.width - grid.sub - 1e-6 ? [layout.width, p.stage[1]] : p.unit[1] > 0 && y < grid.sub ? [p.stage[0], 0] : p.unit[1] < 0 && y > layout.height - grid.sub - 1e-6 ? [p.stage[0], layout.height] : null;
  if (!edgePoint) return null;
  return [edgePoint, [p.stage[0] + p.unit[0] * TIP_OVERLAP, p.stage[1] + p.unit[1] * TIP_OVERLAP]];
}

/** Linha 4-conectada de nós entre dois nós (barreira: nenhuma diagonal passa entre os nós). */
function rasterLine(grid: RouterGrid, a: number, b: number): number[] {
  let i = a % grid.ni;
  let j = Math.floor(a / grid.ni);
  const i1 = b % grid.ni;
  const j1 = Math.floor(b / grid.ni);
  const dx = Math.abs(i1 - i);
  const dy = Math.abs(j1 - j);
  const sx = i < i1 ? 1 : -1;
  const sy = j < j1 ? 1 : -1;
  let err = dx - dy;
  const out: number[] = [];
  for (let guard = 0; guard < 4 * (dx + dy) + 4; guard++) {
    out.push(j * grid.ni + i);
    if (i === i1 && j === j1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      i += sx;
      if (e2 < dx) out.push(j * grid.ni + i); // passo diagonal vira dois passos retos
    }
    if (e2 < dx) {
      err += dx;
      j += sy;
    }
  }
  return out;
}

/** Borda em que está o 1º vértice. */
function sideOfStart(v: Vec, layout: StageLayout): Edge {
  if (v[0] <= 0.5) return "left";
  if (v[0] >= layout.width - 0.5) return "right";
  return v[1] <= 0.5 ? "top" : "bottom";
}

/**
 * Inícios das alimentadoras na borda do palco (perímetro τ, sentido horário a partir do canto
 * superior esquerdo). Cada barramento sorteia um "desejo" (borda + posição perto da sua porta); os
 * desejos são então redistribuídos para seguir a ordem angular das portas (melhor rotação cíclica) e
 * espaçados (P/2 dentro do barramento, ≥ 1 × P entre barramentos).
 */
function assignStarts(ports: readonly PortPlan[], layout: StageLayout, rng: Rng): Map<string, { edge: Edge; along: number }> {
  const W = layout.width;
  const H = layout.height;
  const per = 2 * (W + H);
  const cx = layout.centerX;
  const cy = layout.centerY;
  const tauOf = (edge: Edge, along: number) => (edge === "top" ? along : edge === "right" ? W + along : edge === "bottom" ? W + H + (W - along) : 2 * W + H + (H - along));
  const fromTau = (t0: number): { edge: Edge; along: number } => {
    const t = ((t0 % per) + per) % per;
    if (t < W) return { edge: "top", along: t };
    if (t < W + H) return { edge: "right", along: t - W };
    if (t < 2 * W + H) return { edge: "bottom", along: W - (t - W - H) };
    return { edge: "left", along: H - (t - 2 * W - H) };
  };
  const angleOfTau = (t: number) => {
    const { edge, along } = fromTau(t);
    const [x, y] = edge === "top" ? [along, 0] : edge === "right" ? [W, along] : edge === "bottom" ? [along, H] : [0, along];
    return Math.atan2(y - cy, x - cx);
  };
  const byBus = new Map<string, PortPlan[]>();
  for (const p of ports) byBus.set(p.bus, [...(byBus.get(p.bus) ?? []), p]);
  const wishes: number[] = [];
  for (const members of byBus.values()) {
    const lead = members[0];
    const edge = weightedEdge(edgeChoices(lead, layout), rng);
    const t0 = tauOf(edge, alongFor(lead, edge, layout, rng));
    members.forEach((_, m) => wishes.push(t0 + m * 1e-3));
  }
  const n = ports.length;
  const angP = ports.map((p) => Math.atan2(p.haloExit[1] - cy, p.haloExit[0] - cx));
  const portOrder = ports.map((_, i) => i).sort((a, b) => angP[a] - angP[b]);
  const wishAng = wishes.map(angleOfTau);
  const wishOrder = wishes.map((_, i) => i).sort((a, b) => wishAng[a] - wishAng[b]);
  const angDiff = (a: number, b: number) => {
    const d = Math.abs(a - b) % (2 * Math.PI);
    return Math.min(d, 2 * Math.PI - d);
  };
  let bestK = 0;
  let bestCost = Infinity;
  for (let k = 0; k < n; k++) {
    let cost = 0;
    for (let i = 0; i < n; i++) cost += angDiff(angP[portOrder[i]], wishAng[wishOrder[(i + k) % n]]);
    if (cost < bestCost) {
      bestCost = cost;
      bestK = k;
    }
  }
  const assigned = new Array<number>(n);
  for (let i = 0; i < n; i++) assigned[portOrder[i]] = wishes[wishOrder[(i + bestK) % n]];
  // espaçamento ao longo do perímetro (na ordem angular das portas, a partir da maior folga)
  const seq = [...portOrder];
  let gapAt = 0;
  let gapMax = -1;
  for (let i = 0; i < n; i++) {
    const a = assigned[seq[i]];
    const b = assigned[seq[(i + 1) % n]];
    const g = (((b - a) % per) + per) % per;
    if (g > gapMax) {
      gapMax = g;
      gapAt = (i + 1) % n;
    }
  }
  const rot = [...seq.slice(gapAt), ...seq.slice(0, gapAt)];
  const out = new Map<string, { edge: Edge; along: number }>();
  let prev = -Infinity;
  let prevBus = "";
  for (const idx of rot) {
    const p = ports[idx];
    let t = assigned[idx];
    if (prev > -Infinity) {
      while (t < prev - per / 2) t += per;
      const need = p.bus === prevBus ? layout.sub : layout.pitch;
      if (t < prev + need) t = prev + need;
    }
    prev = t;
    prevBus = p.bus;
    out.set(p.id, fromTau(t));
  }
  return out;
}

function weightedEdge(choices: Array<{ edge: Edge; weight: number }>, rng: Rng): Edge {
  const total = choices.reduce((a, c) => a + c.weight, 0);
  let r = rng.next() * total;
  for (const c of choices) {
    r -= c.weight;
    if (r <= 0) return c.edge;
  }
  return choices[0].edge;
}


function proposeStub(t: CircuitTrace, layout: StageLayout, rng: Rng, validator: Validator, radius: number): CircuitStub | null {
  const P = layout.pitch;
  const v = t.vertices;
  // Segmentos candidatos: retos, longos; numa alimentadora, nunca o segmento final.
  const lastIdx = t.kind === "feeder" ? v.length - 2 : v.length - 1;
  const cands: number[] = [];
  for (let i = 1; i <= lastIdx; i++) {
    const len = Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]);
    if (len >= 5 * P) cands.push(i);
  }
  if (!cands.length) return null;
  for (let attempt = 0; attempt < 24; attempt++) {
    const i = rng.pick(cands);
    const a = v[i - 1];
    const b = v[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ux = (b[0] - a[0]) / len;
    const uy = (b[1] - a[1]) / len;
    const along = layout.sub * Math.round(rng.range(2, len / P - 2) * 2);
    if (along < 2 * P || along > len - 2 * P) continue;
    const ox = a[0] + ux * along;
    const oy = a[1] + uy * along;
    // Perpendicular para longe do centro da logo; componente ao longo do segmento: para trás.
    let px = -uy;
    let py = ux;
    if (px * (ox - layout.centerX) + py * (oy - layout.centerY) < 0) {
      px = -px;
      py = -py;
    }
    const isDiag = Math.abs(ux) > 1e-3 && Math.abs(uy) > 1e-3;
    let dx = -ux + px;
    let dy = -uy + py;
    const dl = Math.hypot(dx, dy);
    dx /= dl;
    dy /= dl;
    if (isDiag) {
      if (Math.abs(dx) > Math.abs(dy)) {
        dx = Math.sign(dx);
        dy = 0;
      } else {
        dy = Math.sign(dy);
        dx = 0;
      }
    }
    if (dx * (layout.centerX - ox) + dy * (layout.centerY - oy) > 0) continue;
    const sl = rng.range(1, 2) * P * (isDiag ? 1 : Math.SQRT2);
    const pad: Vec = [ox + dx * sl, oy + dy * sl];
    const verts: Vec[] = [[ox, oy], pad];
    if (!validator.bendPointOk(pad[0], pad[1])) continue;
    if (!stubClear(verts, t, layout, validator)) continue;
    return { vertices: verts, path: buildTracePath(verts, radius), pad };
  }
  return null;
}

function stubClear(verts: Vec[], parent: CircuitTrace, layout: StageLayout, validator: Validator): boolean {
  const a = verts[0];
  const b = verts[1];
  for (const s of validator.segs) {
    if (s.owner === parent.slot || s.owner === parent.id) continue;
    if (segmentDistance(a[0], a[1], b[0], b[1], s.ax, s.ay, s.bx, s.by) < layout.pitch - 1e-6) return false;
  }
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let k = 0; k <= 8; k++) {
    const x = a[0] + ((b[0] - a[0]) * k) / 8;
    const y = a[1] + ((b[1] - a[1]) * k) / 8;
    if (inBox(x, y, layout.haloBox)) return false;
    if (inBox(x, y, layout.indicatorBox, 4)) return false;
  }
  return len > 0;
}
