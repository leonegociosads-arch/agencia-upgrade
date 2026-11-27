/**
 * Geometria DERIVADA da logo vetorial fiel (`upgradeLogoPaths.ts`), em ref px (Y para baixo):
 * - polígonos densos de cada região (para inclusão e para as Shapes 3D);
 * - (as portas não são mais fixas: o gerador as abre por faixa do contorno — `circuits/ports.ts`);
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
import type { Approach } from "../config/heroCoreConfig";

/** Identificador de porta: `<faixa>-<índice da linha da grade>` (ex.: "Lw-31"). */
export type PortId = string;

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
  readonly contours: EnergyContourData[];
  /** Amostras (índices) do contorno do corpo que ficam na borda do corte verde. */
  readonly cutSamples: { body: number[]; upperTargetS: number };
  readonly bounds: typeof UPGRADE_LOGO_FRAME.logoBounds;
}

let memo: LogoGeometry | null = null;

/** Tipo de energia de uma região (petróleo nunca acende). */
export function energyKindOf(id: LogoRegionId | null): EnergyKind {
  if (!id) return "petrol";
  if (id === "symbol-left-white") return "white";
  if (id === "symbol-wedge-petrol") return "petrol";
  if (id.startsWith("letter-")) return "name";
  return "green";
}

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

  const kindOf = energyKindOf;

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

  memo = { regions, contours, cutSamples: { body: cutBody, upperTargetS }, bounds: b };
  return memo;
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
