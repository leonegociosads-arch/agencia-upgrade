/**
 * Caminho renderizável de uma trilha: polilinha H/V/45° com quinas arredondadas (raio 0,25 × P,
 * Seção 2.2) → `d` do SVG + amostragem pré-calculada a cada `SAMPLE_STEP` px (o Canvas 2D nunca
 * chama `getPointAtLength`: posição na trilha = interpolação nessa tabela).
 */

export type Vec = [number, number];

export const SAMPLE_STEP = 2;

export interface TracePath {
  readonly d: string;
  readonly length: number;
  /** [x0,y0,x1,y1,…] a cada SAMPLE_STEP px (o último ponto é o fim exato). */
  readonly samples: Float32Array;
  readonly count: number;
}

interface Piece {
  kind: "line" | "quad";
  a: Vec;
  c?: Vec;
  b: Vec;
  len: number;
}

export function buildTracePath(vertices: readonly Vec[], radius: number): TracePath {
  const pieces: Piece[] = [];
  let cursor: Vec = vertices[0];
  for (let i = 1; i < vertices.length; i++) {
    const v = vertices[i];
    if (i < vertices.length - 1) {
      const prev = vertices[i - 1];
      const next = vertices[i + 1];
      const lp = Math.hypot(v[0] - prev[0], v[1] - prev[1]);
      const ln = Math.hypot(next[0] - v[0], next[1] - v[1]);
      const r = Math.min(radius, lp / 2, ln / 2);
      const entry: Vec = [v[0] - ((v[0] - prev[0]) / lp) * r, v[1] - ((v[1] - prev[1]) / lp) * r];
      const exit: Vec = [v[0] + ((next[0] - v[0]) / ln) * r, v[1] + ((next[1] - v[1]) / ln) * r];
      pushLine(pieces, cursor, entry);
      if (r > 0.01) pieces.push({ kind: "quad", a: entry, c: v, b: exit, len: quadLength(entry, v, exit) });
      cursor = exit;
    } else {
      pushLine(pieces, cursor, v);
      cursor = v;
    }
  }

  let d = `M${fmt(vertices[0][0])} ${fmt(vertices[0][1])}`;
  let length = 0;
  for (const p of pieces) {
    d += p.kind === "line" ? ` L${fmt(p.b[0])} ${fmt(p.b[1])}` : ` Q${fmt(p.c![0])} ${fmt(p.c![1])} ${fmt(p.b[0])} ${fmt(p.b[1])}`;
    length += p.len;
  }

  const count = Math.max(2, Math.ceil(length / SAMPLE_STEP) + 1);
  const samples = new Float32Array(count * 2);
  let pieceIndex = 0;
  let pieceStart = 0;
  for (let k = 0; k < count; k++) {
    const s = Math.min(length, k * SAMPLE_STEP);
    while (pieceIndex < pieces.length - 1 && s > pieceStart + pieces[pieceIndex].len) {
      pieceStart += pieces[pieceIndex].len;
      pieceIndex++;
    }
    const p = pieces[pieceIndex];
    const t = p ? Math.min(1, Math.max(0, p.len > 0 ? (s - pieceStart) / p.len : 0)) : 0;
    const pt = p ? evalPiece(p, t) : vertices[0];
    samples[k * 2] = pt[0];
    samples[k * 2 + 1] = pt[1];
  }
  const last = vertices[vertices.length - 1];
  samples[(count - 1) * 2] = last[0];
  samples[(count - 1) * 2 + 1] = last[1];
  return { d, length, samples, count };
}

function pushLine(pieces: Piece[], a: Vec, b: Vec) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len > 1e-6) pieces.push({ kind: "line", a, b, len });
}

function quadLength(a: Vec, c: Vec, b: Vec): number {
  let len = 0;
  let prev = a;
  for (let i = 1; i <= 8; i++) {
    const p = quad(a, c, b, i / 8);
    len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    prev = p;
  }
  return len;
}

function quad(a: Vec, c: Vec, b: Vec, t: number): Vec {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}

function evalPiece(p: Piece, t: number): Vec {
  if (p.kind === "line") return [p.a[0] + (p.b[0] - p.a[0]) * t, p.a[1] + (p.b[1] - p.a[1]) * t];
  return quad(p.a, p.c!, p.b, t);
}

function fmt(n: number): string {
  return (Math.round(n * 100) / 100).toString();
}

/** Ponto na trilha a `s` px do início (interpolação na tabela). */
export function pointAt(path: TracePath, s: number, out: Vec = [0, 0]): Vec {
  const f = Math.min(Math.max(s, 0), path.length) / SAMPLE_STEP;
  const i = Math.min(path.count - 2, Math.floor(f));
  const t = Math.min(1, f - i);
  const a = path.samples;
  out[0] = a[i * 2] + (a[i * 2 + 2] - a[i * 2]) * t;
  out[1] = a[i * 2 + 1] + (a[i * 2 + 3] - a[i * 2 + 1]) * t;
  return out;
}

/** `d` de um trecho [s0, s1] da trilha (a partir das amostras). */
export function subPathD(path: TracePath, s0: number, s1: number): string {
  const a = Math.max(0, s0);
  const b = Math.min(path.length, s1);
  if (b <= a) return "";
  const p0 = pointAt(path, a);
  let d = `M${fmt(p0[0])} ${fmt(p0[1])}`;
  for (let k = Math.ceil(a / SAMPLE_STEP); k * SAMPLE_STEP < b; k++) {
    d += ` L${fmt(path.samples[k * 2])} ${fmt(path.samples[k * 2 + 1])}`;
  }
  const p1 = pointAt(path, b);
  d += ` L${fmt(p1[0])} ${fmt(p1[1])}`;
  return d;
}
