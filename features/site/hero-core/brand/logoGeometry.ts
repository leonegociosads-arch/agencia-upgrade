/**
 * Geometria DERIVADA da logo vetorial fiel (`upgradeLogoPaths.ts`), em ref px (Y para baixo):
 * - polígonos densos de cada região (para inclusão e para as Shapes 3D);
 * - as 15 portas da direção de arte (Seção 2.5), encaixadas no contorno real por raio na direção de
 *   aproximação (o último segmento da trilha toca o contorno exatamente no 1º contato);
 * - contornos de energia com comprimento acumulado e a região de cada amostra (branca/verde/petróleo).
 *
 * Tudo puro (sem DOM/Three): roda no servidor, no teste e no navegador. Calculado uma vez (memo).
 */

import {
  UPGRADE_ENERGY_CONTOURS,
  UPGRADE_LOGO_FRAME,
  UPGRADE_LOGO_REGIONS,
  type LogoRegionId,
} from "./upgradeLogoPaths";
import { pointInPolygon, sampleSvgPath, type Pt } from "./svgPath";

export type Approach = "fromLeft" | "fromRight" | "fromTop" | "fromBottom";
export type PortId =
  | "L-top"
  | "L-slope"
  | "L-edge34"
  | "L-edge52"
  | "L-curve"
  | "R-apex"
  | "R-slope"
  | "R-edge156"
  | "R-edge364"
  | "R-edge548"
  | "R-curve"
  | "N-left"
  | "N-right"
  | "N-bot1"
  | "N-bot2";

/** Tabela da Seção 2.5 (u, v normalizados na caixa do conjunto; aproximação padrão). */
export const PORT_TABLE: Record<PortId, { u: number; v: number; approach: Approach }> = {
  "L-top": { u: 0.136, v: 0.2, approach: "fromLeft" },
  "L-slope": { u: 0.263, v: 0.242, approach: "fromTop" },
  "L-edge34": { u: 0.131, v: 0.34, approach: "fromLeft" },
  "L-edge52": { u: 0.131, v: 0.523, approach: "fromLeft" },
  "L-curve": { u: 0.222, v: 0.731, approach: "fromLeft" },
  "R-apex": { u: 0.94, v: 0.001, approach: "fromRight" },
  "R-slope": { u: 0.786, v: 0.073, approach: "fromTop" },
  "R-edge156": { u: 0.943, v: 0.156, approach: "fromRight" },
  "R-edge364": { u: 0.943, v: 0.364, approach: "fromRight" },
  "R-edge548": { u: 0.943, v: 0.548, approach: "fromRight" },
  "R-curve": { u: 0.892, v: 0.688, approach: "fromRight" },
  "N-left": { u: 0, v: 0.949, approach: "fromLeft" },
  "N-right": { u: 1, v: 0.949, approach: "fromRight" },
  "N-bot1": { u: 0.181, v: 1, approach: "fromBottom" },
  "N-bot2": { u: 0.819, v: 1, approach: "fromBottom" },
};

export type EnergyKind = "white" | "green" | "petrol" | "name";

export interface RegionPolygon {
  readonly id: LogoRegionId;
  readonly outer: Pt[];
  readonly holes: Pt[][];
}

export interface ResolvedPort {
  readonly id: PortId;
  readonly approach: Approach;
  /** Ponto no contorno (ref px). */
  readonly x: number;
  readonly y: number;
  readonly regionId: LogoRegionId;
  readonly kind: EnergyKind;
  /** Contorno de energia e posição (ref px de arco) mais próximos. */
  readonly contourId: string;
  readonly contourS: number;
}

export interface EnergyContourData {
  readonly id: string;
  readonly closed: boolean;
  /** Pontos [x0,y0,x1,y1…] em ref px. */
  readonly points: Float64Array;
  /** Comprimento acumulado até cada ponto (ref px). */
  readonly cumulative: Float64Array;
  readonly length: number;
  /** Tipo de energia de cada amostra (petróleo nunca acende). */
  readonly kinds: EnergyKind[];
  readonly isName: boolean;
}

export interface LogoGeometry {
  readonly regions: RegionPolygon[];
  readonly ports: Record<PortId, ResolvedPort>;
  readonly contours: EnergyContourData[];
  /** Amostras (índices) do contorno do corpo que ficam na borda do corte verde. */
  readonly cutSamples: { body: number[]; upperTargetS: number };
  readonly bounds: typeof UPGRADE_LOGO_FRAME.logoBounds;
}

let memo: LogoGeometry | null = null;

export function getLogoGeometry(): LogoGeometry {
  if (memo) return memo;

  const regions: RegionPolygon[] = UPGRADE_LOGO_REGIONS.map((region) => {
    const outer = sampleSvgPath(region.outer, { maxStep: 2 })[0]?.points ?? [];
    const holes = region.holes.map((h) => sampleSvgPath(h, { maxStep: 2 })[0]?.points ?? []);
    return { id: region.id, outer, holes };
  });

  const regionAt = (x: number, y: number): LogoRegionId | null => {
    for (const r of regions) {
      if (!pointInPolygon(x, y, r.outer)) continue;
      if (r.holes.some((h) => pointInPolygon(x, y, h))) continue;
      return r.id;
    }
    return null;
  };

  const kindOf = (id: LogoRegionId | null): EnergyKind => {
    if (!id) return "petrol";
    if (id === "symbol-left-white") return "white";
    if (id === "symbol-wedge-petrol") return "petrol";
    if (id.startsWith("letter-")) return "name";
    return "green";
  };

  const contours: EnergyContourData[] = UPGRADE_ENERGY_CONTOURS.filter((c) => c.role === "outline").map((c) => {
    const pts = Float64Array.from(c.points);
    const n = pts.length / 2;
    const cumulative = new Float64Array(n);
    for (let i = 1; i < n; i++) {
      cumulative[i] = cumulative[i - 1] + Math.hypot(pts[i * 2] - pts[i * 2 - 2], pts[i * 2 + 1] - pts[i * 2 - 1]);
    }
    const closing = c.closed ? Math.hypot(pts[0] - pts[(n - 1) * 2], pts[1] - pts[(n - 1) * 2 + 1]) : 0;
    const length = cumulative[n - 1] + closing;
    const kinds: EnergyKind[] = [];
    for (let i = 0; i < n; i++) {
      const prev = (i - 1 + n) % n;
      const next = (i + 1) % n;
      const tx = pts[next * 2] - pts[prev * 2];
      const ty = pts[next * 2 + 1] - pts[prev * 2 + 1];
      const tl = Math.hypot(tx, ty) || 1;
      // Testa os dois lados da tangente; o que cair dentro de uma região é o interior.
      const nx = -ty / tl;
      const ny = tx / tl;
      const x = pts[i * 2];
      const y = pts[i * 2 + 1];
      const a = regionAt(x + nx * 2.5, y + ny * 2.5);
      const b = a ? a : regionAt(x - nx * 2.5, y - ny * 2.5);
      kinds.push(kindOf(b));
    }
    return { id: c.id, closed: c.closed, points: pts, cumulative, length, kinds, isName: c.id.startsWith("letter-") };
  });

  const b = UPGRADE_LOGO_FRAME.logoBounds;
  const allOuter = regions.map((r) => r.outer);

  const ports = {} as Record<PortId, ResolvedPort>;
  for (const id of Object.keys(PORT_TABLE) as PortId[]) {
    const spec = PORT_TABLE[id];
    const tx = b.minX + spec.u * b.width;
    const ty = b.minY + spec.v * b.height;
    let hit = castRay(spec.approach, spec.approach === "fromLeft" || spec.approach === "fromRight" ? ty : tx, allOuter);
    // Tolerância: o 1º contato precisa ficar perto do alvo da tabela (±2 % da altura do conjunto).
    if (!hit || Math.hypot(hit[0] - tx, hit[1] - ty) > 0.02 * b.height) hit = nearestContourPoint(tx, ty, contours);
    const regionId = nearestRegion(hit[0], hit[1], spec.approach, regionAt) ?? "symbol-left-white";
    const { contourId, s } = nearestOnContours(hit[0], hit[1], contours);
    ports[id] = { id, approach: spec.approach, x: hit[0], y: hit[1], regionId, kind: kindOf(regionId), contourId, contourS: s };
  }

  // Borda do corte na peça verde inferior: amostras do contorno do corpo entre os dois lados do corte.
  const body = contours.find((c) => c.id === "symbol-body-outline");
  const upper = contours.find((c) => c.id === "symbol-green-upper-outline");
  const cutBody: number[] = [];
  let upperTargetS = 0;
  if (body && upper) {
    // Reta do corte (borda superior da peça inferior): de (705, 533) a (896, 412) aprox.
    const ax = 705;
    const ay = 533;
    const bx = 896;
    const by = 412;
    const len = Math.hypot(bx - ax, by - ay);
    for (let i = 0; i < body.points.length / 2; i++) {
      const px = body.points[i * 2];
      const py = body.points[i * 2 + 1];
      const t = ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / (len * len);
      const dLine = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / len;
      if (t > 0.02 && t < 0.98 && dLine < 6) cutBody.push(i);
    }
    // Lado do corte na peça superior (ponto médio da borda inferior dela).
    upperTargetS = nearestOnContours(800, 450, [upper]).s;
  }

  memo = { regions, ports, contours, cutSamples: { body: cutBody, upperTargetS }, bounds: b };
  return memo;
}

const approachMemo = new Map<string, ResolvedPort>();

/**
 * A mesma porta com outra direção de aproximação (ex.: `R-apex` vem pela direita no desktop e por
 * cima no celular, Seção 2.7). Reencaixa no 1º contato do raio na nova direção.
 */
export function resolvePortForApproach(id: PortId, approach: Approach): ResolvedPort {
  const geo = getLogoGeometry();
  const base = geo.ports[id];
  if (base.approach === approach) return base;
  const key = `${id}:${approach}`;
  const cached = approachMemo.get(key);
  if (cached) return cached;
  const polys = geo.regions.map((r) => r.outer);
  const horizontal = approach === "fromLeft" || approach === "fromRight";
  const hit = castRay(approach, horizontal ? base.y : base.x, polys) ?? [base.x, base.y];
  const { contourId, s } = nearestOnContours(hit[0], hit[1], geo.contours);
  const resolved: ResolvedPort = { ...base, approach, x: hit[0], y: hit[1], contourId, contourS: s };
  approachMemo.set(key, resolved);
  return resolved;
}

function castRay(approach: Approach, coord: number, polys: Pt[][]): Pt | null {
  let best: Pt | null = null;
  for (const poly of polys) {
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [x1, y1] = poly[j];
      const [x2, y2] = poly[i];
      if (approach === "fromLeft" || approach === "fromRight") {
        if ((y1 > coord) === (y2 > coord)) continue;
        const x = x1 + ((coord - y1) * (x2 - x1)) / (y2 - y1);
        if (!best || (approach === "fromLeft" ? x < best[0] : x > best[0])) best = [x, coord];
      } else {
        if ((x1 > coord) === (x2 > coord)) continue;
        const y = y1 + ((coord - x1) * (y2 - y1)) / (x2 - x1);
        if (!best || (approach === "fromTop" ? y < best[1] : y > best[1])) best = [coord, y];
      }
    }
  }
  return best;
}

function nearestContourPoint(x: number, y: number, contours: EnergyContourData[]): Pt {
  let best: Pt = [x, y];
  let bestD = Infinity;
  for (const c of contours) {
    for (let i = 0; i < c.points.length; i += 2) {
      const d = Math.hypot(c.points[i] - x, c.points[i + 1] - y);
      if (d < bestD) {
        bestD = d;
        best = [c.points[i], c.points[i + 1]];
      }
    }
  }
  return best;
}

export function nearestOnContours(x: number, y: number, contours: EnergyContourData[]): { contourId: string; s: number; index: number } {
  let best = { contourId: contours[0]?.id ?? "", s: 0, index: 0 };
  let bestD = Infinity;
  for (const c of contours) {
    for (let i = 0; i < c.points.length / 2; i++) {
      const d = Math.hypot(c.points[i * 2] - x, c.points[i * 2 + 1] - y);
      if (d < bestD) {
        bestD = d;
        best = { contourId: c.id, s: c.cumulative[i], index: i };
      }
    }
  }
  return best;
}

function nearestRegion(x: number, y: number, approach: Approach, regionAt: (x: number, y: number) => LogoRegionId | null): LogoRegionId | null {
  // Um passo para dentro, no sentido da aproximação.
  const step = 3;
  const [dx, dy] = approach === "fromLeft" ? [1, 0] : approach === "fromRight" ? [-1, 0] : approach === "fromTop" ? [0, 1] : [0, -1];
  for (let k = 1; k <= 4; k++) {
    const r = regionAt(x + dx * step * k, y + dy * step * k);
    if (r) return r;
  }
  return null;
}

/** Ponto no contorno a uma distância de arco `s` (ref px), com volta em contornos fechados. */
export function contourPointAt(c: EnergyContourData, s: number): Pt {
  const L = c.length;
  let t = c.closed ? ((s % L) + L) % L : Math.min(Math.max(s, 0), c.cumulative[c.cumulative.length - 1]);
  const n = c.cumulative.length;
  // busca binária
  let lo = 0;
  let hi = n - 1;
  if (t >= c.cumulative[n - 1]) {
    if (!c.closed) return [c.points[(n - 1) * 2], c.points[(n - 1) * 2 + 1]];
    const seg = L - c.cumulative[n - 1];
    const f = seg > 0 ? (t - c.cumulative[n - 1]) / seg : 0;
    return [c.points[(n - 1) * 2] + (c.points[0] - c.points[(n - 1) * 2]) * f, c.points[(n - 1) * 2 + 1] + (c.points[1] - c.points[(n - 1) * 2 + 1]) * f];
  }
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (c.cumulative[mid] <= t) lo = mid;
    else hi = mid;
  }
  const seg = c.cumulative[hi] - c.cumulative[lo];
  const f = seg > 0 ? (t - c.cumulative[lo]) / seg : 0;
  t = f;
  return [c.points[lo * 2] + (c.points[hi * 2] - c.points[lo * 2]) * t, c.points[lo * 2 + 1] + (c.points[hi * 2 + 1] - c.points[lo * 2 + 1]) * t];
}
