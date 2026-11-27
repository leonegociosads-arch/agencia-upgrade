/**
 * Portas PROCEDURAIS (P0.1 da revisão de 26/11/2026): em vez de 15 portas fixas, cada faixa do
 * contorno real (`HERO_CORE_CONFIG.layout.portBands`) abre portas nas linhas da subgrade P/2 cujo
 * raio de aproximação toca a logo dentro da faixa. Tudo no espaço do PALCO (logo já projetada com a
 * pose 3D), então o último segmento de cada trilha encosta exatamente no 1º contato.
 *
 * Seleção: barramentos de até `bus` linhas vizinhas (P/2), ≥ 1 × P entre barramentos, espalhados ao
 * longo da faixa. Depois, raios de faixas diferentes que ficariam a menos de 1 × P entre si (quinas
 * da logo) são resolvidos descartando a porta da faixa de menor prioridade.
 */

import { HERO_CORE_CONFIG, type Approach } from "../config/heroCoreConfig";
import { energyKindOf, getLogoGeometry, type ResolvedPort } from "../brand/logoGeometry";
import { pointInPolygon, type Pt } from "../brand/svgPath";
import { inBox, type StageLayout } from "../layout/stageLayout";
import type { Rng } from "./prng";
import { segmentDistance, type StageObstacles } from "./geometry";
import type { Vec } from "./tracePath";

const C = HERO_CORE_CONFIG;

export interface PortPlan {
  readonly id: string;
  readonly band: string;
  /** Barramento (linhas vizinhas a P/2) — ou o próprio id, se a porta estiver sozinha. */
  readonly bus: string;
  readonly approach: Approach;
  /** Índice em `DIRS` da direção de chegada (rumo à logo). */
  readonly dir: number;
  /** Direção unitária de chegada. */
  readonly unit: Vec;
  /** 1º contato da trilha com a logo (px do palco). */
  readonly stage: Vec;
  /** Onde o raio de chegada sai do halo (px do palco). */
  readonly haloExit: Vec;
  /** Coordenada perpendicular (constante ao longo do raio), múltiplo de P/2. */
  readonly line: number;
  readonly port: ResolvedPort;
}

interface ApproachSpec {
  dir: number;
  unit: Vec;
  /** Coordenada constante ao longo do raio. */
  perp: (x: number, y: number) => number;
  /** Passo entre linhas vizinhas do mesmo barramento (em múltiplos de P/2 na coordenada `perp`). */
  busStep: number;
  /** Passo mínimo entre barramentos diferentes (≥ 1 × P de distância real). */
  gapStep: number;
}

const S2 = Math.SQRT1_2;

export const APPROACH: Record<Approach, ApproachSpec> = {
  fromLeft: { dir: 0, unit: [1, 0], perp: (_x, y) => y, busStep: 1, gapStep: 2 },
  fromRight: { dir: 4, unit: [-1, 0], perp: (_x, y) => y, busStep: 1, gapStep: 2 },
  fromTop: { dir: 2, unit: [0, 1], perp: (x) => x, busStep: 1, gapStep: 2 },
  fromBottom: { dir: 6, unit: [0, -1], perp: (x) => x, busStep: 1, gapStep: 2 },
  // Diagonais: linhas x + y (ou x − y) = k × P/2 ficam a P/2 × 0,71 de distância real → passo 2 no
  // barramento (0,71 × P) e 3 entre barramentos (1,06 × P).
  fromBottomLeft: { dir: 7, unit: [S2, -S2], perp: (x, y) => x + y, busStep: 2, gapStep: 3 },
  fromBottomRight: { dir: 5, unit: [-S2, -S2], perp: (x, y) => x - y, busStep: 2, gapStep: 3 },
};

/** Contornos de energia projetados no palco (para levar o 1º contato de volta ao contorno real). */
const projectedMemo = new WeakMap<StageLayout, Float32Array[]>();
function projectedContours(layout: StageLayout): Float32Array[] {
  const cached = projectedMemo.get(layout);
  if (cached) return cached;
  const out = getLogoGeometry().contours.map((c) => {
    const arr = new Float32Array(c.points.length);
    for (let i = 0; i < c.points.length; i += 2) {
      const [x, y] = layout.project(c.points[i], c.points[i + 1]);
      arr[i] = x;
      arr[i + 1] = y;
    }
    return arr;
  });
  projectedMemo.set(layout, out);
  return out;
}

/** 1º contato de um raio (linha `perp = c`, andando em `unit`) com os polígonos da logo no palco. */
function castRay(spec: ApproachSpec, c: number, polys: readonly Pt[][]): Vec | null {
  let best: Vec | null = null;
  let bestT = Infinity;
  for (const poly of polys) {
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const f1 = spec.perp(poly[j][0], poly[j][1]) - c;
      const f2 = spec.perp(poly[i][0], poly[i][1]) - c;
      if (f1 === f2 || (f1 > 0) === (f2 > 0)) continue;
      const t = f1 / (f1 - f2);
      const x = poly[j][0] + t * (poly[i][0] - poly[j][0]);
      const y = poly[j][1] + t * (poly[i][1] - poly[j][1]);
      const along = x * spec.unit[0] + y * spec.unit[1];
      if (along < bestT) {
        bestT = along;
        best = [x, y];
      }
    }
  }
  return best;
}

/** Onde o raio, saindo da porta para FORA (−unit), cruza a borda do halo. */
function haloExitOf(layout: StageLayout, p: Vec, unit: Vec): Vec {
  const h = layout.haloBox;
  const ox = -unit[0];
  const oy = -unit[1];
  let t = Infinity;
  if (ox > 1e-6) t = Math.min(t, (h.x1 - p[0]) / ox);
  if (ox < -1e-6) t = Math.min(t, (h.x0 - p[0]) / ox);
  if (oy > 1e-6) t = Math.min(t, (h.y1 - p[1]) / oy);
  if (oy < -1e-6) t = Math.min(t, (h.y0 - p[1]) / oy);
  if (!Number.isFinite(t) || t < 0) t = 0;
  return [p[0] + ox * t, p[1] + oy * t];
}

function nearestContourRef(layout: StageLayout, p: Vec) {
  const geo = getLogoGeometry();
  const proj = projectedContours(layout);
  let bestD = Infinity;
  let ci = 0;
  let idx = 0;
  proj.forEach((arr, c) => {
    for (let k = 0; k < arr.length; k += 2) {
      const d = (arr[k] - p[0]) ** 2 + (arr[k + 1] - p[1]) ** 2;
      if (d < bestD) {
        bestD = d;
        ci = c;
        idx = k / 2;
      }
    }
  });
  const contour = geo.contours[ci];
  return { contour, index: idx, x: contour.points[idx * 2], y: contour.points[idx * 2 + 1] };
}

interface Candidate {
  k: number;
  c: number;
  stage: Vec;
  exit: Vec;
  ref: { x: number; y: number; contourId: string; s: number };
  regionId: ResolvedPort["regionId"];
}

/** Portas do palco, por faixa, já com barramentos. Determinístico (mesma semente, mesmo palco). */
export function* planPorts(layout: StageLayout, obstacles: StageObstacles, rng: Rng): Generator<void, PortPlan[], void> {
  const sub = layout.sub;
  const P = layout.pitch;
  const geo = getLogoGeometry();
  const regionIds = geo.regions.map((r) => r.id);
  const plans: PortPlan[] = [];

  for (const band of C.layout.portBands) {
    yield;
    const caps = layout.portCaps.get(band.id);
    if (!caps || caps.cap <= 0) continue;
    const spec = APPROACH[band.approach];
    const [bx0, by0, bx1, by1] = band.box;
    const corners = [layout.project(bx0, by0), layout.project(bx1, by0), layout.project(bx0, by1), layout.project(bx1, by1)];
    const perps = corners.map(([x, y]) => spec.perp(x, y));
    const k0 = Math.ceil(Math.min(...perps) / sub);
    const k1 = Math.floor(Math.max(...perps) / sub);
    const cands = new Map<number, Candidate>();
    for (let k = k0; k <= k1; k++) {
      const c = k * sub;
      const hit = castRay(spec, c, obstacles.logo);
      if (!hit) continue;
      const near = nearestContourRef(layout, hit);
      if (near.x < bx0 - 4 || near.x > bx1 + 4 || near.y < by0 - 4 || near.y > by1 + 4) continue;
      // região: um passo para dentro da logo, no sentido da chegada
      let regionIndex = -1;
      for (let step = 2; step <= 8 && regionIndex < 0; step += 2) {
        const qx = hit[0] + spec.unit[0] * step;
        const qy = hit[1] + spec.unit[1] * step;
        regionIndex = obstacles.logo.findIndex((poly) => pointInPolygon(qx, qy, poly));
      }
      if (regionIndex < 0) continue;
      const regionId = regionIds[regionIndex];
      if (energyKindOf(regionId) === "petrol") continue;
      const exit = haloExitOf(layout, hit, spec.unit);
      if (!rayClear(layout, obstacles, hit, exit)) continue;
      // Chegando por baixo bem acima do indicador de rolagem: não há como abrir em leque até a borda.
      if (spec.unit[1] < 0 && spec.unit[0] === 0 && layout.indicatorVisible) {
        const ib = layout.indicatorBox;
        if (hit[0] > ib.x0 - 1.5 * P && hit[0] < ib.x1 + 1.5 * P) continue;
      }
      cands.set(k, { k, c, stage: hit, exit, ref: { x: near.x, y: near.y, contourId: near.contour.id, s: near.contour.cumulative[near.index] }, regionId });
    }
    if (!cands.size) continue;

    // Barramentos: tamanhos equilibrados (ex.: 7 com barramento de 3 → 3 + 2 + 2), ordem sorteada.
    const groups = Math.ceil(caps.cap / Math.max(1, caps.bus));
    const base = Math.floor(caps.cap / groups);
    const extra = caps.cap % groups;
    const sizes = Array.from({ length: groups }, (_, i) => base + (i < extra ? 1 : 0)).filter((n) => n > 0);
    shuffle(sizes, rng);
    const taken: number[] = [];
    let busNo = 0;
    for (const wanted of sizes) {
      for (let size = wanted; size >= 1; size--) {
        // posições viáveis (linhas consecutivas válidas, longe dos barramentos já escolhidos)
        const options: Array<{ start: number; score: number }> = [];
        for (const start of cands.keys()) {
          let ok = true;
          for (let m = 0; m < size && ok; m++) if (!cands.has(start + m * spec.busStep)) ok = false;
          if (!ok) continue;
          const end = start + (size - 1) * spec.busStep;
          if (taken.some((t) => t > start - spec.gapStep && t < end + spec.gapStep)) continue;
          const spread = taken.length ? Math.min(...taken.map((t) => Math.min(Math.abs(t - start), Math.abs(t - end)))) : 0;
          options.push({ start, score: spread + rng.range(0, 3) });
        }
        if (!options.length) continue;
        options.sort((a, b) => b.score - a.score);
        const pickIdx = taken.length ? 0 : Math.floor(rng.next() * options.length);
        const start = options[pickIdx].start;
        const busId = size > 1 ? `${band.id}:b${busNo++}` : "";
        for (let m = 0; m < size; m++) {
          const cand = cands.get(start + m * spec.busStep)!;
          taken.push(cand.k);
          const id = `${band.id}-${cand.k}`;
          plans.push({
            id,
            band: band.id,
            bus: busId || id,
            approach: band.approach,
            dir: spec.dir,
            unit: spec.unit,
            stage: cand.stage,
            haloExit: cand.exit,
            line: cand.c,
            port: {
              id,
              approach: band.approach,
              x: cand.ref.x,
              y: cand.ref.y,
              regionId: cand.regionId,
              kind: energyKindOf(cand.regionId),
              contourId: cand.ref.contourId,
              contourS: cand.ref.s,
            },
          });
        }
        break;
      }
    }
  }

  // Raios de faixas diferentes perto demais (quinas): fica a porta da faixa de maior prioridade.
  const keep: PortPlan[] = [];
  for (const p of plans) {
    const a0 = p.stage;
    const a1: Vec = [p.haloExit[0] - p.unit[0] * sub, p.haloExit[1] - p.unit[1] * sub];
    const clash = keep.some((q) => {
      if (q.bus === p.bus) return false;
      const b1: Vec = [q.haloExit[0] - q.unit[0] * sub, q.haloExit[1] - q.unit[1] * sub];
      return segmentDistance(a0[0], a0[1], a1[0], a1[1], q.stage[0], q.stage[1], b1[0], b1[1]) < P * 0.98;
    });
    if (!clash) keep.push(p);
  }
  return keep;
}

/** O raio da porta até o halo não pode atravessar outra parte da logo nem zonas proibidas. */
function rayClear(layout: StageLayout, obstacles: StageObstacles, hit: Vec, exit: Vec): boolean {
  const len = Math.hypot(exit[0] - hit[0], exit[1] - hit[1]);
  const steps = Math.max(1, Math.ceil(len / 2));
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const x = hit[0] + (exit[0] - hit[0]) * t;
    const y = hit[1] + (exit[1] - hit[1]) * t;
    if (len * t <= 3) continue;
    if (obstacles.inLogo(x, y) || obstacles.inForbidden(x, y)) return false;
    if (inBox(x, y, layout.indicatorBox, 4)) return false;
  }
  return true;
}

function shuffle<T>(arr: T[], rng: Rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}
