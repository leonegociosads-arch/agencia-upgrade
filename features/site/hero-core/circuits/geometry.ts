/**
 * Geometria compartilhada dos circuitos: obstáculos da logo no palco e utilitários de segmentos
 * (distância, interseção, cruzamentos). Sem DOM: roda no servidor, no teste e no navegador.
 */

import { getLogoGeometry } from "../brand/logoGeometry";
import { UPGRADE_LOGO_FRAME } from "../brand/upgradeLogoPaths";
import { pointInPolygon, type Pt } from "../brand/svgPath";
import type { StageLayout } from "../layout/stageLayout";
import type { Vec } from "./tracePath";

export interface StageObstacles {
  /** Polígonos da logo projetados no palco (mesma ordem de `getLogoGeometry().regions`). */
  readonly logo: Pt[][];
  /** Vão do U, corte verde e respiro símbolo→nome (polígonos no palco). */
  readonly forbidden: Pt[][];
  /** Ponto dentro da logo (com pré-filtro por caixa). */
  inLogo(x: number, y: number): boolean;
  /** Ponto numa zona proibida (com pré-filtro por caixa). */
  inForbidden(x: number, y: number): boolean;
}

function bboxOf(poly: Pt[]): [number, number, number, number] {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of poly) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}

function tester(polys: Pt[][]): (x: number, y: number) => boolean {
  const boxes = polys.map(bboxOf);
  return (x, y) => {
    for (let i = 0; i < polys.length; i++) {
      const b = boxes[i];
      if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
      if (pointInPolygon(x, y, polys[i])) return true;
    }
    return false;
  };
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
  const result: StageObstacles = { logo, forbidden, inLogo: tester(logo), inForbidden: tester(forbidden) };
  obstacleMemo.set(layout, result);
  return result;
}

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

/** A polilinha cruza (ou encosta em) a si mesma em segmentos não vizinhos? */
export function selfCrosses(v: readonly Vec[], minGap = 0): boolean {
  for (let i = 1; i < v.length; i++)
    for (let j = i + 2; j < v.length; j++) {
      const d = segmentDistance(v[i - 1][0], v[i - 1][1], v[i][0], v[i][1], v[j - 1][0], v[j - 1][1], v[j][0], v[j][1]);
      if (d < Math.max(1e-6, minGap)) return true;
    }
  return false;
}

/**
 * Polilinha paralela (deslocada `d` px para a ESQUERDA do sentido de percurso; negativo = direita).
 * Cantos = interseção das retas deslocadas (barramento de placa: as linhas dobram juntas).
 */
export function offsetPolyline(v: readonly Vec[], d: number): Vec[] | null {
  const n = v.length;
  if (n < 2) return null;
  const lines: Array<{ p: Vec; u: Vec }> = [];
  for (let i = 1; i < n; i++) {
    const dx = v[i][0] - v[i - 1][0];
    const dy = v[i][1] - v[i - 1][1];
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) return null;
    const ux = dx / len;
    const uy = dy / len;
    // esquerda do percurso (Y para baixo): (uy, −ux)
    lines.push({ p: [v[i - 1][0] + uy * d, v[i - 1][1] - ux * d], u: [ux, uy] });
  }
  const out: Vec[] = [lines[0].p];
  for (let i = 1; i < lines.length; i++) {
    const a = lines[i - 1];
    const b = lines[i];
    const den = a.u[0] * b.u[1] - a.u[1] * b.u[0];
    if (Math.abs(den) < 1e-9) return null;
    const t = ((b.p[0] - a.p[0]) * b.u[1] - (b.p[1] - a.p[1]) * b.u[0]) / den;
    out.push([a.p[0] + a.u[0] * t, a.p[1] + a.u[1] * t]);
  }
  const last = lines[lines.length - 1];
  const lastLen = Math.hypot(v[n - 1][0] - v[n - 2][0], v[n - 1][1] - v[n - 2][1]);
  out.push([last.p[0] + last.u[0] * lastLen, last.p[1] + last.u[1] * lastLen]);
  return out;
}
