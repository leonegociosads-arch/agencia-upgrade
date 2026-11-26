/**
 * Parser/amostrador mínimo dos paths da logo reconstruída (só os comandos que `emit.py` gera:
 * M, L, C, A, Z — absolutos). Converte cada subpath numa polilinha densa em ref px, usada pela
 * geometria 3D (Shapes do Three.js), pelos testes de inclusão (ponto no polígono) e pelo fallback.
 */

export type Pt = [number, number];

export interface SampledSubPath {
  readonly points: Pt[];
  readonly closed: boolean;
}

export interface SampleOptions {
  /** Comprimento máximo de cada passo nas curvas, em ref px. */
  readonly maxStep?: number;
  /** Mínimo de segmentos por curva/arco. */
  readonly minSegments?: number;
}

export function sampleSvgPath(d: string, options: SampleOptions = {}): SampledSubPath[] {
  const maxStep = options.maxStep ?? 3;
  const minSegments = options.minSegments ?? 6;
  const tokens = d.match(/[MLCAZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? [];
  const subs: SampledSubPath[] = [];
  let current: Pt[] | null = null;
  let start: Pt = [0, 0];
  let pos: Pt = [0, 0];
  let i = 0;
  let cmd = "";
  const num = () => Number(tokens[i++]);

  while (i < tokens.length) {
    const tk = tokens[i];
    if (/^[MLCAZ]$/i.test(tk)) {
      cmd = tk.toUpperCase();
      i++;
    }
    switch (cmd) {
      case "M": {
        pos = [num(), num()];
        start = pos;
        current = [pos];
        subs.push({ points: current, closed: false });
        cmd = "L"; // pares extras depois de M viram L (regra do SVG)
        break;
      }
      case "L": {
        pos = [num(), num()];
        current?.push(pos);
        break;
      }
      case "C": {
        const c1: Pt = [num(), num()];
        const c2: Pt = [num(), num()];
        const end: Pt = [num(), num()];
        const approx = dist(pos, c1) + dist(c1, c2) + dist(c2, end);
        const n = Math.max(minSegments, Math.ceil(approx / maxStep));
        for (let k = 1; k <= n; k++) current?.push(cubic(pos, c1, c2, end, k / n));
        pos = end;
        break;
      }
      case "A": {
        const rx = num();
        const ry = num();
        const rot = num();
        const large = num();
        const sweep = num();
        const end: Pt = [num(), num()];
        for (const p of arcPoints(pos, end, rx, ry, rot, large !== 0, sweep !== 0, maxStep, minSegments)) current?.push(p);
        pos = end;
        break;
      }
      case "Z": {
        if (current) {
          const last = subs[subs.length - 1];
          // Remove ponto final duplicado do início.
          const pts = last.points;
          if (pts.length > 1 && dist(pts[pts.length - 1], start) < 1e-6) pts.pop();
          subs[subs.length - 1] = { points: pts, closed: true };
        }
        pos = start;
        current = null;
        cmd = "";
        break;
      }
      default:
        i++;
    }
  }
  return subs;
}

function dist(a: Pt, b: Pt): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
}

/** Arco elíptico SVG (endpoint → centro, W3C SVG 1.1 F.6.5). */
function arcPoints(p0: Pt, p1: Pt, rxIn: number, ryIn: number, rotDeg: number, large: boolean, sweep: boolean, maxStep: number, minSegments: number): Pt[] {
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx === 0 || ry === 0) return [p1];
  const phi = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (p0[0] - p1[0]) / 2;
  const dy = (p0[1] - p1[1]) / 2;
  const x1 = cos * dx + sin * dy;
  const y1 = -sin * dx + cos * dy;
  const lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lambda > 1) {
    const s = Math.sqrt(lambda);
    rx *= s;
    ry *= s;
  }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  let coef = Math.sqrt(Math.max(0, num / den));
  if (large === sweep) coef = -coef;
  const cx1 = (coef * rx * y1) / ry;
  const cy1 = (-coef * ry * x1) / rx;
  const cx = cos * cx1 - sin * cy1 + (p0[0] + p1[0]) / 2;
  const cy = sin * cx1 + cos * cy1 + (p0[1] + p1[1]) / 2;
  const angle = (ux: number, uy: number, vx: number, vy: number) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const theta1 = angle(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let dTheta = angle((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!sweep && dTheta > 0) dTheta -= 2 * Math.PI;
  if (sweep && dTheta < 0) dTheta += 2 * Math.PI;
  const arcLen = Math.abs(dTheta) * Math.max(rx, ry);
  const n = Math.max(minSegments, Math.ceil(arcLen / maxStep));
  const out: Pt[] = [];
  for (let k = 1; k <= n; k++) {
    const t = theta1 + (dTheta * k) / n;
    const ex = rx * Math.cos(t);
    const ey = ry * Math.sin(t);
    out.push(k === n ? p1 : [cos * ex - sin * ey + cx, sin * ex + cos * ey + cy]);
  }
  return out;
}

/** Área com sinal (Y para baixo: positiva = horário na tela). */
export function signedArea(points: readonly Pt[]): number {
  let a = 0;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    a += (points[j][0] - points[i][0]) * (points[j][1] + points[i][1]);
  }
  return a / 2;
}

export function pointInPolygon(x: number, y: number, poly: readonly Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
