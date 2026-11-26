/**
 * Gerador procedural dos circuitos (Seção 2 da direção de arte) — FONTE ÚNICA da geometria: o SVG
 * desenha as trilhas, o Canvas 2D anda sobre as mesmas amostras e as portas são as da logo projetada.
 *
 * Estratégia "propõe e valida": cada trilha é proposta a partir de um molde da gramática (entrada
 * perpendicular à borda, jogs de 45°, dobra final fora do halo, último segmento reto até a porta) com
 * parâmetros sorteados por semente, e só entra se passar em TODAS as regras (ângulos, mínimo de
 * segmento, dobras, halo, zonas de exclusão, zonas de silêncio, folga, zero cruzamentos). Sem
 * `Math.random`: mesma semente + mesmo palco = mesmos circuitos (remount e resize não "sorteiam" de novo).
 */

import { HERO_CORE_CONFIG, pick } from "../config/heroCoreConfig";
import {
  getLogoGeometry,
  resolvePortForApproach,
  type Approach,
  type PortId,
  type ResolvedPort,
} from "../brand/logoGeometry";
import { UPGRADE_LOGO_FRAME } from "../brand/upgradeLogoPaths";
import { pointInPolygon, type Pt } from "../brand/svgPath";
import { inBox, inEllipse, type Box, type StageLayout } from "../layout/stageLayout";
import { createRng, type Rng } from "./prng";
import { buildTracePath, type TracePath, type Vec } from "./tracePath";

const C = HERO_CORE_CONFIG;

export type Edge = "left" | "right" | "top" | "bottom";
export type Family = Edge | "corner";
export type Corner = "TL" | "TR" | "BL" | "BR";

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
  readonly family: Family;
  /** Lado de chegada (portas) ou de origem (secundárias): agrupa ondas e o limite de 40 % por borda. */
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

interface FeederSpec {
  port: PortId;
  family: Family;
  approach: Approach;
  corner?: Corner;
  bus?: string;
}

/** Atribuição das alimentadoras por classe (Seção 2.7). */
function feederSpecs(layout: StageLayout): FeederSpec[] {
  switch (layout.device) {
    case "desktop":
      return [
        { port: "L-top", family: "left", approach: "fromLeft" },
        { port: "L-edge34", family: "left", approach: "fromLeft", bus: "L" },
        { port: "L-edge52", family: "left", approach: "fromLeft", bus: "L" },
        { port: "L-curve", family: "left", approach: "fromLeft", bus: "L" },
        { port: "R-edge156", family: "right", approach: "fromRight", bus: "R" },
        { port: "R-edge364", family: "right", approach: "fromRight", bus: "R" },
        { port: "R-edge548", family: "right", approach: "fromRight", bus: "R" },
        { port: "R-curve", family: "right", approach: "fromRight" },
        { port: "L-slope", family: "top", approach: "fromTop" },
        { port: "R-slope", family: "top", approach: "fromTop" },
        { port: "N-bot1", family: "bottom", approach: "fromBottom" },
        { port: "N-bot2", family: "bottom", approach: "fromBottom" },
        { port: "R-apex", family: "corner", approach: "fromRight", corner: "TR" },
        { port: "N-left", family: "corner", approach: "fromLeft", corner: "BL" },
        { port: "N-right", family: "corner", approach: "fromRight", corner: "BR" },
      ];
    case "landscape":
      return [
        { port: "L-top", family: "left", approach: "fromLeft" },
        { port: "L-edge34", family: "left", approach: "fromLeft", bus: "L" },
        { port: "L-edge52", family: "left", approach: "fromLeft", bus: "L" },
        { port: "L-curve", family: "left", approach: "fromLeft", bus: "L" },
        { port: "R-apex", family: "right", approach: "fromRight" },
        { port: "R-edge156", family: "right", approach: "fromRight", bus: "R" },
        { port: "R-edge364", family: "right", approach: "fromRight", bus: "R" },
        { port: "R-curve", family: "right", approach: "fromRight" },
      ];
    default: {
      const base: FeederSpec[] = [
        { port: "L-slope", family: "top", approach: "fromTop" },
        { port: "R-slope", family: "top", approach: "fromTop" },
        { port: "R-apex", family: "top", approach: "fromTop" },
        { port: "L-edge34", family: "left", approach: "fromLeft" },
        { port: "L-curve", family: "left", approach: "fromLeft" },
        { port: "R-edge364", family: "right", approach: "fromRight" },
        { port: "R-curve", family: "right", approach: "fromRight" },
        { port: "N-bot1", family: "bottom", approach: "fromBottom" },
        { port: "N-bot2", family: "bottom", approach: "fromBottom" },
      ];
      if (layout.device === "tablet") {
        base.push({ port: "N-left", family: "corner", approach: "fromLeft", corner: "BL" });
        base.push({ port: "N-right", family: "corner", approach: "fromRight", corner: "BR" });
      }
      return base;
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Contexto de validação
// ---------------------------------------------------------------------------------------------

interface Seg {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  owner: string;
  bus?: string;
}

export interface StageObstacles {
  /** Polígonos da logo projetados no palco. */
  readonly logo: Pt[][];
  /** Vão do U, corte verde e respiro símbolo→nome (polígonos no palco). */
  readonly forbidden: Pt[][];
}

const obstacleMemo = new WeakMap<StageLayout, StageObstacles>();

export function getStageObstacles(layout: StageLayout): StageObstacles {
  const cached = obstacleMemo.get(layout);
  if (cached) return cached;
  const geo = getLogoGeometry();
  const logo = geo.regions.map((r) => r.outer.map(([x, y]) => layout.project(x, y)));
  const b = UPGRADE_LOGO_FRAME.logoBounds;
  const s = UPGRADE_LOGO_FRAME.symbolBounds;
  const n = UPGRADE_LOGO_FRAME.nameBounds;
  const uv = (u: number, v: number) => layout.project(b.minX + u * b.width, b.minY + v * b.height);
  const ref = (x: number, y: number) => layout.project(x, y);
  const forbidden: Pt[][] = [
    // Vão interno do U (u 0,39–0,62 · v 0–0,62).
    [uv(0.39, 0), uv(0.62, 0), uv(0.62, 0.62), uv(0.39, 0.62)],
    // Corte diagonal verde (entre as duas peças).
    [ref(704, 476), ref(893, 355), ref(897, 412), ref(704, 534)],
    // Respiro símbolo → nome.
    [ref(b.minX, s.maxY + 2), ref(b.maxX, s.maxY + 2), ref(b.maxX, n.minY - 2), ref(b.minX, n.minY - 2)],
  ];
  const result = { logo, forbidden };
  obstacleMemo.set(layout, result);
  return result;
}

class Validator {
  readonly segs: Seg[] = [];
  constructor(
    readonly layout: StageLayout,
    readonly obstacles: StageObstacles,
    readonly maxBends: number,
  ) {}

  private P() {
    return this.layout.pitch;
  }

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

  check(vertices: Vec[], opts: { owner: string; bus?: string; feeder: boolean; ignoreOwner?: string }): boolean {
    const L = this.layout;
    const P = this.P();
    const n = vertices.length;
    if (n < 2) return false;
    if (n - 2 > this.maxBends) return false;
    // Ângulos, comprimentos
    for (let i = 1; i < n; i++) {
      const dx = vertices[i][0] - vertices[i - 1][0];
      const dy = vertices[i][1] - vertices[i - 1][1];
      const len = Math.hypot(dx, dy);
      if (len < 1e-3) return false;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      const okAngle = ax < 1e-3 || ay < 1e-3 || Math.abs(ax - ay) < 1e-3;
      if (!okAngle) return false;
      const isFirst = i === 1;
      const isLast = i === n - 1;
      if (n > 2) {
        if (isFirst && len < C.trace.minLeadIn * P - 1e-6) return false;
        if (!isFirst && !isLast && len < C.trace.minSegmentAfterBend * P - 1e-6) return false;
        if (isLast && len < C.trace.minSegmentAfterBend * P - 1e-6) return false;
      } else if (len < C.trace.minSegment * P) return false;
    }
    // Dobras
    for (let i = 1; i < n - 1; i++) if (!this.bendPointOk(vertices[i][0], vertices[i][1])) return false;
    // Pontos de partida: dentro do palco
    const [sx, sy] = vertices[0];
    if (sx < -0.5 || sx > L.width + 0.5 || sy < -0.5 || sy > L.height + 0.5) return false;

    // Segmentos vs halo, logo, zonas proibidas, indicador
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
        const distToEnd = len * (1 - t);
        if (inBox(x, y, L.indicatorBox, 4)) return false;
        if (!finalFeederSeg) {
          if (inBox(x, y, L.haloBox)) return false;
        } else if (distToEnd > 3) {
          if (this.obstacles.logo.some((poly) => pointInPolygon(x, y, poly))) return false;
          if (this.obstacles.forbidden.some((poly) => pointInPolygon(x, y, poly))) return false;
        }
      }
    }
    // Folga e cruzamentos
    for (let i = 1; i < n; i++) {
      const a = vertices[i - 1];
      const b = vertices[i];
      for (const s of this.segs) {
        if (s.owner === opts.owner || s.owner === opts.ignoreOwner) continue;
        const sameBus = !!opts.bus && s.bus === opts.bus;
        const need = sameBus ? L.sub * 0.9 : C.layout.clearance * P;
        if (segmentDistance(a[0], a[1], b[0], b[1], s.ax, s.ay, s.bx, s.by) < need - 1e-6) return false;
      }
    }
    return true;
  }

  add(vertices: Vec[], owner: string, bus?: string) {
    for (let i = 1; i < vertices.length; i++) {
      this.segs.push({ ax: vertices[i - 1][0], ay: vertices[i - 1][1], bx: vertices[i][0], by: vertices[i][1], owner, bus });
    }
  }

  remove(owner: string) {
    for (let i = this.segs.length - 1; i >= 0; i--) if (this.segs[i].owner === owner || this.segs[i].owner === `${owner}:stub`) this.segs.splice(i, 1);
  }
}

// ---------------------------------------------------------------------------------------------
// Moldes de rota (coordenadas locais: m = eixo da aproximação, p = perpendicular)
// ---------------------------------------------------------------------------------------------

interface Axis {
  horizontal: boolean;
  /** +1 se a trilha anda no sentido crescente do eixo principal rumo à logo. */
  dir: 1 | -1;
  edge: number;
}

function axisFor(approach: Approach, layout: StageLayout): Axis {
  switch (approach) {
    case "fromLeft":
      return { horizontal: true, dir: 1, edge: 0 };
    case "fromRight":
      return { horizontal: true, dir: -1, edge: layout.width };
    case "fromTop":
      return { horizontal: false, dir: 1, edge: 0 };
    default:
      return { horizontal: false, dir: -1, edge: layout.height };
  }
}

const toXY = (ax: Axis, m: number, p: number): Vec => (ax.horizontal ? [m, p] : [p, m]);

function snap(v: number, step: number, mode: "floor" | "ceil" | "round" = "round"): number {
  return Math[mode](v / step) * step;
}

/** Limite do halo na entrada da aproximação (coordenada do eixo principal). */
function haloEdge(ax: Axis, halo: Box): number {
  if (ax.horizontal) return ax.dir === 1 ? halo.x0 : halo.x1;
  return ax.dir === 1 ? halo.y0 : halo.y1;
}

/** Sobreposição da ponta sob a borda da logo (encaixe — a borda/bisel cobre a ponta). */
const TIP_OVERLAP = 1.5;

function feederVertices(
  ax: Axis,
  portM: number,
  portP: number,
  startP: number,
  lastBendM: number,
  variant: "jog" | "step",
  stepAt: number,
  layout: StageLayout,
): Vec[] {
  const end = toXY(ax, portM + ax.dir * TIP_OVERLAP, portP);
  const delta = portP - startP;
  if (Math.abs(delta) < 1e-6) return [toXY(ax, ax.edge, portP), end];
  const jogStartM = lastBendM - ax.dir * Math.abs(delta);
  if (variant === "jog") {
    return [toXY(ax, ax.edge, startP), toXY(ax, jogStartM, startP), toXY(ax, lastBendM, portP), end];
  }
  // "step": entra reto, sobe/desce em 90°, segue em 45° até a última dobra (3 dobras, só desktop).
  const sign = Math.sign(delta);
  const stepLen = Math.abs(delta) * stepAt;
  const midP = startP + sign * stepLen;
  const diag = Math.abs(portP - midP);
  const turnM = lastBendM - ax.dir * diag;
  void layout;
  return [toXY(ax, ax.edge, startP), toXY(ax, turnM, startP), toXY(ax, turnM, midP), toXY(ax, lastBendM, portP), end];
}

// ---------------------------------------------------------------------------------------------
// Gerador
// ---------------------------------------------------------------------------------------------

export function generateCircuits(layout: StageLayout, options: GenerateOptions = {}): CircuitSet {
  const seed = options.seed ?? C.seed;
  const P = layout.pitch;
  const sub = layout.sub;
  const device = layout.device;
  const maxBends = pick(C.trace.maxBends, device);
  const obstacles = getStageObstacles(layout);
  const validator = new Validator(layout, obstacles, maxBends);
  const rng = createRng(`${seed}|${device}|${layout.counts.left}${layout.counts.top}`);
  const radius = C.trace.bendRadius * P;
  const traces: CircuitTrace[] = [];
  const specs = feederSpecs(layout);

  const project = (port: ResolvedPort): Vec => layout.project(port.x, port.y);

  // ---- Alimentadoras: barramentos primeiro ----
  const busGroups = new Map<string, FeederSpec[]>();
  for (const s of specs) if (s.bus) busGroups.set(s.bus, [...(busGroups.get(s.bus) ?? []), s]);

  const pushFeeder = (spec: FeederSpec, vertices: Vec[], port: ResolvedPort, portStage: Vec) => {
    const ax = axisFor(spec.approach, layout);
    const id = `feeder-${spec.port}`;
    validator.add(vertices, id, spec.bus);
    traces.push({
      id,
      slot: id,
      kind: "feeder",
      family: spec.family,
      side: approachSide(spec.approach),
      vertices,
      path: buildTracePath(vertices, radius),
      bends: vertices.length - 2,
      busId: spec.bus,
      port,
      portStage,
      approachDir: ax.horizontal ? [ax.dir, 0] : [0, ax.dir],
    });
  };

  for (const [busId, members] of busGroups) {
    const approach = members[0].approach;
    const ax = axisFor(approach, layout);
    const resolved = members.map((m) => {
      const port = resolvePortForApproach(m.port, approach);
      const ps = project(port);
      return { spec: m, port, ps, m: ax.horizontal ? ps[0] : ps[1], p: ax.horizontal ? ps[1] : ps[0] };
    });
    resolved.sort((a, b) => a.p - b.p);
    let placed = false;
    for (let attempt = 0; attempt < 120 && !placed; attempt++) {
      // A linha 0 fica perto da 1ª porta; as outras seguem a P/2 (Seção 2.8).
      const base = snap(resolved[0].p + rng.int(-4, 2) * sub, sub);
      const lines = resolved.map((r, i) => {
        const startP = base + i * sub * (attempt > 80 ? 2 : 1);
        const extra = rng.range(C.layout.lastBendExtra.min, C.layout.lastBendExtra.max) * P;
        const halo = haloEdge(ax, layout.haloBox);
        const lastBendM = ax.dir === 1 ? snap(halo - extra - sub * 0.5, sub, "floor") : snap(halo + extra + sub * 0.5, sub, "ceil");
        return feederVertices(ax, r.m, r.p, startP, lastBendM, "jog", 0, layout);
      });
      // Barramento: corre junto por ≥ 6 × P desde a borda.
      const runOk = lines.every((v) => v.length === 2 || Math.abs((ax.horizontal ? v[1][0] : v[1][1]) - ax.edge) >= C.layout.busMinRun * P);
      if (!runOk) continue;
      const ok = lines.every((v, i) => validator.check(v, { owner: `feeder-${resolved[i].spec.port}`, bus: busId, feeder: true }));
      if (!ok) continue;
      // Validar entre si (cada uma já checou contra as anteriores do conjunto? não: adiciona e confere).
      const tmp: string[] = [];
      let mutualOk = true;
      lines.forEach((v, i) => {
        const owner = `feeder-${resolved[i].spec.port}`;
        if (!validator.check(v, { owner, bus: busId, feeder: true })) mutualOk = false;
        validator.add(v, owner, busId);
        tmp.push(owner);
      });
      // Cruzamentos dentro do barramento (mesmo bus tem folga menor, mas não pode cruzar).
      if (mutualOk) {
        for (let i = 0; i < lines.length && mutualOk; i++)
          for (let j = i + 1; j < lines.length && mutualOk; j++) if (polylinesCross(lines[i], lines[j])) mutualOk = false;
      }
      tmp.forEach((o) => validator.remove(o));
      if (!mutualOk) continue;
      lines.forEach((v, i) => pushFeeder(resolved[i].spec, v, resolved[i].port, resolved[i].ps));
      placed = true;
    }
    if (!placed) {
      // Sem barramento possível: cada uma vira trilha simples (cai no laço abaixo).
      for (const m of members) (m as { bus?: string }).bus = undefined;
    }
  }

  // ---- Alimentadoras simples (lados, topo, base) ----
  for (const spec of specs) {
    if (traces.some((t) => t.id === `feeder-${spec.port}`)) continue;
    if (spec.family === "corner") continue;
    const ax = axisFor(spec.approach, layout);
    const port = resolvePortForApproach(spec.port, spec.approach);
    const ps = project(port);
    const portM = ax.horizontal ? ps[0] : ps[1];
    const portP = ax.horizontal ? ps[1] : ps[0];
    const owner = `feeder-${spec.port}`;
    let chosen: Vec[] | null = null;
    for (let attempt = 0; attempt < 160 && !chosen; attempt++) {
      const span = attempt < 100 ? 8 : 14;
      const k = rng.int(-span, span);
      const startP = k === 0 && rng.chance(0.6) ? portP : snap(portP + k * sub, sub);
      const extra = rng.range(C.layout.lastBendExtra.min, C.layout.lastBendExtra.max) * P;
      const halo = haloEdge(ax, layout.haloBox);
      const lastBendM = ax.dir === 1 ? snap(halo - extra - sub * 0.5, sub, "floor") : snap(halo + extra + sub * 0.5, sub, "ceil");
      const variant = maxBends >= 3 && rng.chance(0.35) ? "step" : "jog";
      const v = feederVertices(ax, portM, portP, startP, lastBendM, variant, rng.range(0.3, 0.6), layout);
      if (validator.check(v, { owner, feeder: true })) chosen = v;
    }
    if (!chosen) {
      const straight = feederVertices(ax, portM, portP, portP, 0, "jog", 0, layout);
      chosen = straight;
    }
    pushFeeder(spec, chosen, port, ps);
  }

  // ---- Alimentadoras de canto ----
  for (const spec of specs) {
    if (spec.family !== "corner" || !spec.corner) continue;
    const ax = axisFor(spec.approach, layout);
    const port = resolvePortForApproach(spec.port, spec.approach);
    const ps = project(port);
    const owner = `feeder-${spec.port}`;
    let chosen: Vec[] | null = null;
    for (let attempt = 0; attempt < 160 && !chosen; attempt++) {
      const extraMax = attempt < 80 ? C.layout.lastBendExtra.max : C.layout.lastBendExtra.max + 6;
      const v = cornerFeeder(ax, ps, spec.corner, rng.range(C.layout.lastBendExtra.min, extraMax) * P, layout, rng, maxBends);
      if (v && validator.check(v, { owner, feeder: true })) chosen = v;
    }
    if (!chosen) continue;
    pushFeeder(spec, chosen, port, ps);
  }

  // ---- Secundárias ----
  const feederCount = (fam: Family) => traces.filter((t) => t.family === fam).length;
  const secondaryPlan: { family: Family; edge: Edge; corner?: Corner; slot: string }[] = [];
  const fams: Edge[] = ["left", "right", "top", "bottom"];
  for (const fam of fams) {
    const n = Math.max(0, layout.counts[fam] - feederCount(fam));
    for (let i = 0; i < n; i++) secondaryPlan.push({ family: fam, edge: fam, slot: `sec-${fam}-${i}` });
  }
  const cornerSecondaries = Math.max(0, layout.counts.corners - feederCount("corner"));
  const freeCorners: Corner[] = (["TL", "TR", "BL", "BR"] as Corner[]).filter((c) => !specs.some((s) => s.corner === c));
  for (let i = 0; i < cornerSecondaries; i++) {
    const corner = freeCorners[i % Math.max(1, freeCorners.length)] ?? "TL";
    secondaryPlan.push({ family: "corner", edge: corner[0] === "T" ? "top" : "bottom", corner, slot: `sec-corner-${corner}-${i}` });
  }

  for (const plan of secondaryPlan) {
    const gen = options.renewals?.get(plan.slot) ?? 0;
    const local = gen === 0 ? rng : createRng(`${seed}|${plan.slot}|${gen}`);
    const v = proposeSecondary(plan, layout, local, validator, maxBends);
    if (!v) continue;
    validator.add(v, plan.slot);
    traces.push({
      id: gen === 0 ? plan.slot : `${plan.slot}~${gen}`,
      slot: plan.slot,
      kind: "secondary",
      family: plan.family,
      side: plan.edge,
      vertices: v,
      path: buildTracePath(v, radius),
      bends: v.length - 2,
      pad: v[v.length - 1],
    });
  }

  // ---- Ramais (stubs) ----
  const stubRatio = pick(C.layout.stubRatio, device);
  const stubRng = createRng(`${seed}|stubs|${device}`);
  for (let i = 0; i < traces.length; i++) {
    const t = traces[i];
    if (!stubRng.chance(stubRatio)) continue;
    const stub = proposeStub(t, layout, stubRng, validator, radius);
    if (stub) {
      validator.add(stub.vertices, `${t.slot}:stub`);
      traces[i] = { ...t, stub };
    }
  }

  // ---- Qualidade reduzida: 70 % (saem secundárias primeiro) ----
  let finalTraces = traces;
  const fraction = options.traceFraction ?? 1;
  if (fraction < 1) {
    const keep = Math.round(traces.length * fraction);
    const feeders = traces.filter((t) => t.kind === "feeder");
    const secondaries = traces.filter((t) => t.kind === "secondary");
    finalTraces = [...feeders, ...secondaries.slice(0, Math.max(0, keep - feeders.length))];
  }

  return {
    traces: finalTraces,
    feeders: finalTraces.filter((t) => t.kind === "feeder"),
    secondaries: finalTraces.filter((t) => t.kind === "secondary"),
    seed,
  };
}

/**
 * Renovação (Seção 6.1): nova trilha secundária no mesmo slot, com semente derivada. Valida contra
 * todas as outras trilhas do conjunto (a antiga sai). Retorna null se não couber nada válido.
 */
export function renewSecondary(set: CircuitSet, layout: StageLayout, slot: string, generation: number, seed = C.seed): CircuitTrace | null {
  const old = set.traces.find((t) => t.slot === slot);
  if (!old || old.kind !== "secondary") return null;
  const maxBends = pick(C.trace.maxBends, layout.device);
  const validator = new Validator(layout, getStageObstacles(layout), maxBends);
  for (const t of set.traces) {
    if (t.slot === slot) continue;
    validator.add(t.vertices, t.slot, t.busId);
    if (t.stub) validator.add(t.stub.vertices, `${t.slot}:stub`);
  }
  const rng = createRng(`${seed}|${slot}|${generation}`);
  const plan = { family: old.family, edge: old.side, corner: old.family === "corner" ? (slot.split("-")[2] as Corner) : undefined, slot };
  const v = proposeSecondary(plan, layout, rng, validator, maxBends);
  if (!v) return null;
  return {
    id: `${slot}~${generation}`,
    slot,
    kind: "secondary",
    family: old.family,
    side: old.side,
    vertices: v,
    path: buildTracePath(v, C.trace.bendRadius * layout.pitch),
    bends: v.length - 2,
    pad: v[v.length - 1],
  };
}

function approachSide(a: Approach): Edge {
  return a === "fromLeft" ? "left" : a === "fromRight" ? "right" : a === "fromTop" ? "top" : "bottom";
}

function cornerFeeder(ax: Axis, ps: Vec, corner: Corner, extra: number, layout: StageLayout, rng: Rng, maxBends: number): Vec[] | null {
  const sub = layout.sub;
  const halo = haloEdge(ax, layout.haloBox);
  const lastBendM = ax.dir === 1 ? snap(halo - extra - sub * 0.5, sub, "floor") : snap(halo + extra + sub * 0.5, sub, "ceil");
  const portM = ax.horizontal ? ps[0] : ps[1];
  const portP = ax.horizontal ? ps[1] : ps[0];
  const end = toXY(ax, portM + ax.dir * TIP_OVERLAP, portP);
  const bend = toXY(ax, lastBendM, portP);
  // Diagonal saindo da dobra para longe da logo (−dir no eixo principal) e rumo à borda do canto.
  const outM = -ax.dir;
  const towardTopOrLeft = ax.horizontal ? corner[0] === "T" : corner[1] === "L";
  const outP = towardTopOrLeft ? -1 : 1;
  const dirXY: Vec = ax.horizontal ? [outM, outP] : [outP, outM];
  // Distância até sair do palco
  const tx = dirXY[0] > 0 ? (layout.width - bend[0]) / dirXY[0] : -bend[0] / dirXY[0];
  const ty = dirXY[1] > 0 ? (layout.height - bend[1]) / dirXY[1] : -bend[1] / dirXY[1];
  const t = Math.min(tx, ty);
  if (!(t > 0)) return null;
  const start: Vec = [bend[0] + dirXY[0] * t, bend[1] + dirXY[1] * t];
  // Variante com entrada perpendicular à borda antes da diagonal (2 dobras).
  if (maxBends >= 2 && rng.chance(0.5)) {
    const lead = layout.pitch * rng.range(3, 6);
    const onTopBottom = Math.abs(start[1]) < 0.5 || Math.abs(start[1] - layout.height) < 0.5;
    if (onTopBottom) {
      const sign = start[1] < 1 ? 1 : -1;
      const k: Vec = [start[0] - dirXY[0] * lead, start[1] - dirXY[1] * lead];
      const edgeStart: Vec = [k[0], start[1]];
      void sign;
      // Entrada vertical da borda até k, depois diagonal até a dobra.
      return [edgeStart, k, bend, end];
    }
  }
  return [start, bend, end];
}

function proposeSecondary(
  plan: { family: Family; edge: Edge; corner?: Corner; slot: string },
  layout: StageLayout,
  rng: Rng,
  validator: Validator,
  maxBends: number,
): Vec[] | null {
  const P = layout.pitch;
  const sub = layout.sub;
  const W = layout.width;
  const H = layout.height;
  const halo = layout.haloBox;
  for (let attempt = 0; attempt < 120; attempt++) {
    let v: Vec[] | null = null;
    const dEnd = rng.range(C.layout.secondaryEndBeyondHalo.min, C.layout.secondaryEndBeyondHalo.max) * P;
    if (plan.family === "corner" && plan.corner) {
      const fromTop = plan.corner[0] === "T";
      const fromLeft = plan.corner[1] === "L";
      const sx = snap(fromLeft ? rng.range(0.04, 0.3) * W : rng.range(0.7, 0.96) * W, sub);
      const sy = fromTop ? 0 : H;
      const dx = fromLeft ? 1 : -1;
      const dy = fromTop ? 1 : -1;
      // Diagonal até parar a dEnd do halo (distância de Chebyshev aproximada).
      const tx = fromLeft ? halo.x0 - dEnd - sx : sx - (halo.x1 + dEnd);
      const ty = fromTop ? halo.y0 - dEnd - sy : sy - (halo.y1 + dEnd);
      const tMax = Math.max(tx, ty);
      const t = snap(Math.min(tMax, rng.range(0.5, 1) * tMax), sub);
      if (t < 3 * P) continue;
      const lead = rng.chance(0.5) && maxBends >= 1 ? snap(rng.range(2, 4) * P, sub) : 0;
      if (lead > 0) {
        const k: Vec = [sx, sy + dy * lead];
        v = [[sx, sy], k, [k[0] + dx * t, k[1] + dy * t]];
      } else v = [[sx, sy], [sx + dx * t, sy + dy * t]];
    } else {
      const horizontal = plan.edge === "left" || plan.edge === "right";
      const dir = plan.edge === "left" || plan.edge === "top" ? 1 : -1;
      const edge = plan.edge === "left" || plan.edge === "top" ? 0 : horizontal ? W : H;
      const spanP = horizontal ? H : W;
      const bandLo = horizontal ? Math.max(layout.headerBand + P, 2 * P) : 2 * P;
      const bandHi = horizontal ? spanP - layout.bottomBand - P : spanP - 2 * P;
      const startP = snap(rng.range(bandLo, bandHi), sub);
      const haloLo = horizontal ? halo.y0 : halo.x0;
      const haloHi = horizontal ? halo.y1 : halo.x1;
      const haloNear = dir === 1 ? (horizontal ? halo.x0 : halo.y0) : horizontal ? halo.x1 : halo.y1;
      const perpGap = startP < haloLo ? haloLo - startP : startP > haloHi ? startP - haloHi : 0;
      let endM: number;
      if (perpGap < 8 * P) endM = haloNear - dir * dEnd;
      else {
        // Longe do halo na perpendicular: comprimento livre (periferia), sem atravessar o palco.
        const lenFrac = rng.range(0.12, 0.42);
        endM = edge + dir * lenFrac * (horizontal ? W : H);
      }
      endM = snap(endM, sub);
      const total = Math.abs(endM - edge);
      if (total < 3 * P) continue;
      const ax: Axis = { horizontal, dir: dir as 1 | -1, edge };
      if (maxBends >= 2 && rng.chance(0.55) && total > 7 * P) {
        const delta = snap(rng.range(1, 4) * P, sub) * (rng.chance(0.5) ? 1 : -1);
        const jogStart = snap(edge + dir * rng.range(3, Math.max(3.1, total / P - 4)) * P, sub);
        const jogEnd = jogStart + dir * Math.abs(delta);
        if ((endM - jogEnd) * dir < 1.5 * P) continue;
        v = [toXY(ax, edge, startP), toXY(ax, jogStart, startP), toXY(ax, jogEnd, startP + delta), toXY(ax, endM, startP + delta)];
      } else v = [toXY(ax, edge, startP), toXY(ax, endM, startP)];
    }
    if (!v) continue;
    const end = v[v.length - 1];
    if (!validator.bendPointOk(end[0], end[1])) continue;
    if (!validator.check(v, { owner: plan.slot, feeder: false })) continue;
    return v;
  }
  return null;
}

function proposeStub(t: CircuitTrace, layout: StageLayout, rng: Rng, validator: Validator, radius: number): CircuitStub | null {
  const P = layout.pitch;
  const v = t.vertices;
  // Segmentos candidatos: retos, longos; numa alimentadora, nunca o segmento final.
  const lastIdx = t.kind === "feeder" ? v.length - 2 : v.length - 1;
  const cands: number[] = [];
  for (let i = 1; i < lastIdx + (t.kind === "feeder" ? 0 : 0); i++) {
    const len = Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]);
    if (len >= 5 * P) cands.push(i);
  }
  if (t.kind === "secondary") {
    const i = v.length - 1;
    const len = Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]);
    if (len >= 5 * P && !cands.includes(i)) cands.push(i);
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
    // 45° em relação ao segmento: para trás + para fora.
    let dx = -ux + px;
    let dy = -uy + py;
    const dl = Math.hypot(dx, dy);
    dx /= dl;
    dy /= dl;
    if (isDiag) {
      // Em diagonal, o ramal sai na horizontal/vertical mais "para fora".
      if (Math.abs(dx) > Math.abs(dy)) {
        dx = Math.sign(dx);
        dy = 0;
      } else {
        dy = Math.sign(dy);
        dx = 0;
      }
    }
    // Não pode apontar para a logo.
    if (dx * (layout.centerX - ox) + dy * (layout.centerY - oy) > 0) continue;
    const sl = rng.range(1, 2) * P * (isDiag ? 1 : Math.SQRT2);
    const pad: Vec = [ox + dx * sl, oy + dy * sl];
    const verts: Vec[] = [[ox, oy], pad];
    if (!validator.bendPointOk(pad[0], pad[1])) continue;
    // Checagem de folga ignorando a trilha-mãe (o ramal nasce nela).
    const saveMin = C.trace.minSegment;
    void saveMin;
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

// ---------------------------------------------------------------------------------------------
// Geometria de segmentos
// ---------------------------------------------------------------------------------------------

function orient(ax: number, ay: number, bx: number, by: number, cx: number, cy: number) {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

export function segmentsIntersect(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
  const o1 = orient(ax, ay, bx, by, cx, cy);
  const o2 = orient(ax, ay, bx, by, dx, dy);
  const o3 = orient(cx, cy, dx, dy, ax, ay);
  const o4 = orient(cx, cy, dx, dy, bx, by);
  return o1 * o2 < 0 && o3 * o4 < 0;
}

function pointSegDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

export function segmentDistance(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): number {
  if (segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy)) return 0;
  return Math.min(
    pointSegDist(ax, ay, cx, cy, dx, dy),
    pointSegDist(bx, by, cx, cy, dx, dy),
    pointSegDist(cx, cy, ax, ay, bx, by),
    pointSegDist(dx, dy, ax, ay, bx, by),
  );
}

export function polylinesCross(a: readonly Vec[], b: readonly Vec[]): boolean {
  for (let i = 1; i < a.length; i++)
    for (let j = 1; j < b.length; j++)
      if (segmentsIntersect(a[i - 1][0], a[i - 1][1], a[i][0], a[i][1], b[j - 1][0], b[j - 1][1], b[j][0], b[j][1])) return true;
  return false;
}
