/**
 * Roteador octilinear das trilhas (P0.2 da revisão de 26/11/2026): A* na subgrade P/2 com movimentos
 * de 0°/45°/90°, como o autorroteador de uma placa de circuito.
 *
 * Custo = comprimento × peso do nó (ruído suave + zonas de silêncio) + dobra de 45° (1,5 × P) + dobra
 * de 90° (3 × P). Curvas de mais de 90° não existem. Entre duas dobras há pelo menos 2 passos (≥ 1 × P).
 * Folgas: ≥ 1 × P de trilhas de OUTRO barramento; ≥ 0,65 × P/2 do mesmo barramento (que, ao contrário,
 * ATRAI: correr a P/2 de uma linha do mesmo barramento sai mais barato). Duas diagonais nunca se
 * cruzam no meio de uma célula. Tudo determinístico (o ruído vem da semente do gerador).
 */

import type { Vec } from "./tracePath";

/** E, SE, S, SW, W, NW, N, NE (Y para baixo, como o palco). */
export const DIRS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

const DIR_LOOKUP = [5, 6, 7, 4, -1, 0, 3, 2, 1];

/** Índice em `DIRS` de um passo (dx, dy) com componentes −1/0/1. */
export function dirIndex(dx: number, dy: number): number {
  return DIR_LOOKUP[(Math.sign(dy) + 1) * 3 + (Math.sign(dx) + 1)];
}

/** Ângulo entre duas direções em passos de 45° (0–4). */
export function turnSteps(a: number, b: number): number {
  const d = Math.abs(a - b) % 8;
  return Math.min(d, 8 - d);
}

export interface RouterGrid {
  readonly sub: number;
  readonly ni: number;
  readonly nj: number;
  /** 1 = passável (fora do halo, do indicador e dos "componentes"). */
  readonly free: Uint8Array;
  /** 1 = pode haver dobra (ou pad) neste nó. */
  readonly bend: Uint8Array;
  /** Multiplicador de custo do nó (≥ 1). */
  readonly weight: Float32Array;
}

export function nodeX(g: RouterGrid, n: number): number {
  return (n % g.ni) * g.sub;
}

export function nodeY(g: RouterGrid, n: number): number {
  return Math.floor(n / g.ni) * g.sub;
}

export function nodeAt(g: RouterGrid, i: number, j: number): number {
  if (i < 0 || j < 0 || i >= g.ni || j >= g.nj) return -1;
  return j * g.ni + i;
}

/** Segmento já roteado (obstáculo). `bus` = barramento (ou id da trilha, se sozinha). */
export interface RouteSeg {
  readonly ax: number;
  readonly ay: number;
  readonly bx: number;
  readonly by: number;
  readonly bus: string;
}

export interface RouteGoal {
  /** Direção final exigida (a do último segmento até a porta); −1 = qualquer (pad de secundária). */
  readonly dir: number;
  /** Custo extra de terminar aqui (preferência de distância da última dobra). */
  readonly extra: number;
}

export interface RouteRequest {
  readonly start: number;
  readonly startDir: number;
  /** Passos já andados em linha reta antes do início (o lead-in conta como longo). */
  readonly startRun: number;
  readonly goals: ReadonlyMap<number, RouteGoal>;
  readonly bus: string;
  /**
   * Segmentos TEMPORÁRIOS só desta busca (ex.: 1ª perna de um desvio). As trilhas já aceitas ficam
   * carimbadas de forma incremental na grade (`RouterWork.commitSegs`) — não são recarimbadas a cada busca.
   */
  readonly segs: readonly RouteSeg[];
  /** Nós reservados (raios das portas, vias) → dono; bloqueados para quem não é `bus` nem `owner`. */
  readonly reserved?: ReadonlyMap<number, string>;
  readonly owner?: string;
  /** Nós com custo extra (linhas de portas ainda não roteadas) → dono; o dono não paga. */
  readonly penalty?: ReadonlyMap<number, string>;
  readonly penaltyCost?: number;
  readonly pitch: number;
  readonly bend45: number;
  readonly bend90: number;
  readonly busAttract: number;
  readonly sameBusMinGap: number;
  readonly maxExpansions: number;
}

export interface RouteResult {
  readonly nodes: number[];
  readonly endDir: number;
  readonly endRun: number;
  readonly cost: number;
}

const MIN_RUN = 2;
const RUNS = MIN_RUN + 1;

/** Memória do A* reaproveitada entre buscas na mesma grade. */
export class RouterWork {
  readonly g: Float32Array;
  readonly parent: Int32Array;
  readonly stamp: Uint32Array;
  readonly closed: Uint32Array;
  dOther: Float32Array;
  dSame: Float32Array;
  diag: Uint8Array;
  /** 1 = bloqueado para a busca atual (estático + folgas + reservas), calculado em `prepare`. */
  block: Uint8Array;
  /** Custo extra por nó (calculado em `prepare`). */
  pen: Float32Array;
  /** 1 = alcançável a partir dos objetivos (preenchimento de `reachable`). */
  reach: Uint8Array;
  private queue: Int32Array;
  /**
   * Folgas PERSISTENTES das trilhas aceitas (carimbo incremental — v3: com ~60 trilhas, recarimbar
   * tudo a cada busca custava ~1/3 do roteamento): distância à trilha mais próxima, o barramento dela
   * e a distância à mais próxima de OUTRO barramento (aproximação conservadora).
   */
  private pAll: Float32Array;
  private pSecond: Float32Array;
  private pBus: Int32Array;
  private pDiag: Uint8Array;
  private readonly busIds = new Map<string, number>();
  private gen = 0;
  private heapF = new Float64Array(4096);
  private heapS = new Int32Array(4096);
  private heapN = 0;

  constructor(readonly grid: RouterGrid) {
    const states = grid.ni * grid.nj * 8 * RUNS;
    this.g = new Float32Array(states);
    this.parent = new Int32Array(states);
    this.stamp = new Uint32Array(states);
    this.closed = new Uint32Array(states);
    const n = grid.ni * grid.nj;
    this.dOther = new Float32Array(n);
    this.dSame = new Float32Array(n);
    this.diag = new Uint8Array(n);
    this.block = new Uint8Array(n);
    this.pen = new Float32Array(n);
    this.reach = new Uint8Array(n);
    this.queue = new Int32Array(n);
    this.pAll = new Float32Array(n);
    this.pSecond = new Float32Array(n);
    this.pBus = new Int32Array(n);
    this.pDiag = new Uint8Array(n);
    this.resetCommitted();
  }

  /** Zera as trilhas aceitas (início de cada geração/variante). */
  resetCommitted() {
    this.pAll.fill(Infinity);
    this.pSecond.fill(Infinity);
    this.pBus.fill(-1);
    this.pDiag.fill(0);
    this.busIds.clear();
  }

  busIndex(bus: string): number {
    let id = this.busIds.get(bus);
    if (id === undefined) {
      id = this.busIds.size;
      this.busIds.set(bus, id);
    }
    return id;
  }

  /** Carimba segmentos aceitos nas folgas persistentes. `reach` = raio de influência (≈ 1,05 × P). */
  commitSegs(segs: readonly RouteSeg[], reach: number) {
    const g = this.grid;
    for (const s of segs) {
      const b = this.busIndex(s.bus);
      const i0 = Math.max(0, Math.floor((Math.min(s.ax, s.bx) - reach) / g.sub));
      const i1 = Math.min(g.ni - 1, Math.ceil((Math.max(s.ax, s.bx) + reach) / g.sub));
      const j0 = Math.max(0, Math.floor((Math.min(s.ay, s.by) - reach) / g.sub));
      const j1 = Math.min(g.nj - 1, Math.ceil((Math.max(s.ay, s.by) + reach) / g.sub));
      for (let j = j0; j <= j1; j++) {
        const y = j * g.sub;
        for (let i = i0; i <= i1; i++) {
          const d = pointSegDistance(i * g.sub, y, s.ax, s.ay, s.bx, s.by);
          if (d > reach) continue;
          const n = j * g.ni + i;
          if (this.pBus[n] === b) {
            if (d < this.pAll[n]) this.pAll[n] = d;
          } else if (d < this.pAll[n]) {
            // novo mais próximo de outro barramento: o antigo vira candidato a "segundo"
            this.pSecond[n] = Math.min(this.pSecond[n], this.pAll[n]);
            this.pAll[n] = d;
            this.pBus[n] = b;
          } else if (d < this.pSecond[n]) this.pSecond[n] = d;
        }
      }
      stampDiag(this.pDiag, g, s);
    }
  }

  /** Folgas desta busca a partir das persistentes (rápido: sem percorrer segmentos). */
  loadClearance(bus: string) {
    const q = this.busIds.get(bus) ?? -2;
    const n = this.pAll.length;
    for (let k = 0; k < n; k++) {
      if (this.pBus[k] === q) {
        this.dSame[k] = this.pAll[k];
        this.dOther[k] = this.pSecond[k];
      } else {
        this.dOther[k] = this.pAll[k];
        this.dSame[k] = Infinity;
      }
    }
    this.diag.set(this.pDiag);
  }

  /**
   * Preenchimento a partir dos objetivos (8 vizinhos, mesmas regras de passagem): diz, sem A*, se um
   * início consegue chegar ao raio da porta. Um início fora da região alcançável nem é tentado.
   */
  floodFrom(seeds: Iterable<number>): Uint8Array {
    const g = this.grid;
    const reach = this.reach;
    reach.fill(0);
    let head = 0;
    let tail = 0;
    for (const s of seeds) {
      if (s < 0 || this.block[s] || reach[s]) continue;
      reach[s] = 1;
      this.queue[tail++] = s;
    }
    while (head < tail) {
      const n = this.queue[head++];
      const i = n % g.ni;
      const j = (n - i) / g.ni;
      for (let d = 0; d < 8; d++) {
        const [dx, dy] = DIRS[d];
        const n2 = nodeAt(g, i + dx, j + dy);
        if (n2 < 0 || reach[n2] || this.block[n2]) continue;
        if (dx !== 0 && dy !== 0) {
          if (!g.free[nodeAt(g, i + dx, j)] || !g.free[nodeAt(g, i, j + dy)]) continue;
          if (this.diag[Math.min(j, j + dy) * g.ni + Math.min(i, i + dx)]) continue;
        }
        reach[n2] = 1;
        this.queue[tail++] = n2;
      }
    }
    return reach;
  }

  nextGen(): number {
    this.gen++;
    if (this.gen > 4e9) {
      this.stamp.fill(0);
      this.closed.fill(0);
      this.gen = 1;
    }
    this.heapN = 0;
    return this.gen;
  }

  push(f: number, s: number) {
    if (this.heapN >= this.heapF.length) {
      const nf = new Float64Array(this.heapF.length * 2);
      nf.set(this.heapF);
      const ns = new Int32Array(this.heapS.length * 2);
      ns.set(this.heapS);
      this.heapF = nf;
      this.heapS = ns;
    }
    let i = this.heapN++;
    const F = this.heapF;
    const S = this.heapS;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (F[p] <= f) break;
      F[i] = F[p];
      S[i] = S[p];
      i = p;
    }
    F[i] = f;
    S[i] = s;
  }

  get size() {
    return this.heapN;
  }

  peekF(): number {
    return this.heapF[0];
  }

  pop(): number {
    const F = this.heapF;
    const S = this.heapS;
    const top = S[0];
    const n = --this.heapN;
    if (n > 0) {
      const f = F[n];
      const s = S[n];
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        if (l >= n) break;
        const r = l + 1;
        const c = r < n && F[r] < F[l] ? r : l;
        if (F[c] >= f) break;
        F[i] = F[c];
        S[i] = S[c];
        i = c;
      }
      F[i] = f;
      S[i] = s;
    }
    return top;
  }
}

/** Distância de um ponto a um segmento. */
export function pointSegDistance(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

function stampDiag(diag: Uint8Array, g: RouterGrid, s: RouteSeg) {
  const dx = s.bx - s.ax;
  const dy = s.by - s.ay;
  if (Math.abs(dx) <= 1e-3 || Math.abs(dy) <= 1e-3) return;
  const steps = Math.max(1, Math.round(Math.abs(dx) / g.sub));
  const bit = dx * dy > 0 ? 1 : 2;
  for (let k = 0; k < steps; k++) {
    const ci = Math.floor((s.ax + (dx * (k + 0.5)) / steps) / g.sub);
    const cj = Math.floor((s.ay + (dy * (k + 0.5)) / steps) / g.sub);
    if (ci >= 0 && cj >= 0 && ci < g.ni && cj < g.nj) diag[cj * g.ni + ci] |= bit;
  }
}

/** Folgas desta busca: as persistentes + os segmentos temporários do pedido. */
function stampClearance(w: RouterWork, req: Pick<RouteRequest, "segs" | "bus" | "pitch">) {
  const g = w.grid;
  const reach = req.pitch * 1.05;
  w.loadClearance(req.bus);
  for (const s of req.segs) {
    const same = s.bus === req.bus;
    const arr = same ? w.dSame : w.dOther;
    const i0 = Math.max(0, Math.floor((Math.min(s.ax, s.bx) - reach) / g.sub));
    const i1 = Math.min(g.ni - 1, Math.ceil((Math.max(s.ax, s.bx) + reach) / g.sub));
    const j0 = Math.max(0, Math.floor((Math.min(s.ay, s.by) - reach) / g.sub));
    const j1 = Math.min(g.nj - 1, Math.ceil((Math.max(s.ay, s.by) + reach) / g.sub));
    for (let j = j0; j <= j1; j++) {
      const y = j * g.sub;
      for (let i = i0; i <= i1; i++) {
        const d = pointSegDistance(i * g.sub, y, s.ax, s.ay, s.bx, s.by);
        const n = j * g.ni + i;
        if (d < arr[n]) arr[n] = d;
      }
    }
    // Diagonais: marca a célula e o sentido de cada passo (outra diagonal não pode cruzar ali).
    const dx = s.bx - s.ax;
    const dy = s.by - s.ay;
    if (Math.abs(dx) > 1e-3 && Math.abs(dy) > 1e-3) {
      const steps = Math.max(1, Math.round(Math.abs(dx) / g.sub));
      const bit = dx * dy > 0 ? 1 : 2;
      for (let k = 0; k < steps; k++) {
        const mx = s.ax + (dx * (k + 0.5)) / steps;
        const my = s.ay + (dy * (k + 0.5)) / steps;
        const ci = Math.floor(mx / g.sub);
        const cj = Math.floor(my / g.sub);
        if (ci >= 0 && cj >= 0 && ci < g.ni && cj < g.nj) w.diag[cj * g.ni + ci] |= bit;
      }
    }
  }
}

/** Nó passável na busca preparada por último (`prepare`). */
export function passable(w: RouterWork, n: number): boolean {
  return n >= 0 && w.block[n] === 0;
}

/**
 * Prepara a busca: carimba folgas e calcula o mapa de bloqueio — exposto para o gerador testar nós
 * (início, raio da porta, pads) com as MESMAS regras antes de rotear.
 */
export function prepare(w: RouterWork, req: Pick<RouteRequest, "segs" | "bus" | "reserved" | "owner" | "pitch" | "sameBusMinGap" | "penalty" | "penaltyCost">) {
  stampClearance(w, req);
  const g = w.grid;
  const minOther = req.pitch * 0.999;
  const minSame = req.sameBusMinGap * g.sub;
  for (let n = 0; n < w.block.length; n++) {
    w.block[n] = !g.free[n] || w.dOther[n] < minOther || w.dSame[n] < minSame ? 1 : 0;
  }
  if (req.reserved) for (const [n, who] of req.reserved) if (who !== req.bus && who !== req.owner) w.block[n] = 1;
  w.pen.fill(0);
  if (req.penalty && req.penaltyCost) for (const [n, who] of req.penalty) if (who !== req.owner) w.pen[n] = req.penaltyCost;
}

/** A* do início até um dos objetivos. Chamar `prepare` antes (mesmo `req`). */
export function route(w: RouterWork, req: RouteRequest): RouteResult | null {
  const g = w.grid;
  const sub = g.sub;
  const ni = g.ni;
  if (!passable(w, req.start)) return null;
  const gen = w.nextGen();
  // Heurística O(1): distância octilinear até a caixa dos objetivos, ponderada (A* "guloso" controlado).
  let gx0 = Infinity;
  let gy0 = Infinity;
  let gx1 = -Infinity;
  let gy1 = -Infinity;
  for (const n of req.goals.keys()) {
    const x = nodeX(g, n);
    const y = nodeY(g, n);
    if (x < gx0) gx0 = x;
    if (x > gx1) gx1 = x;
    if (y < gy0) gy0 = y;
    if (y > gy1) gy1 = y;
  }
  if (gx0 === Infinity) return null;
  const diagLen = sub * Math.SQRT2;
  const H_WEIGHT = 2.2;
  const h = (n: number) => {
    const x = (n % ni) * sub;
    const y = ((n - (n % ni)) / ni) * sub;
    const dx = x < gx0 ? gx0 - x : x > gx1 ? x - gx1 : 0;
    const dy = y < gy0 ? gy0 - y : y > gy1 ? y - gy1 : 0;
    return (Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy)) * H_WEIGHT;
  };
  const enc = (n: number, d: number, r: number) => (n * 8 + d) * RUNS + r;
  const s0 = enc(req.start, req.startDir, Math.min(MIN_RUN, req.startRun));
  w.g[s0] = 0;
  w.stamp[s0] = gen;
  w.parent[s0] = -1;
  w.push(h(req.start), s0);
  let bestTotal = Infinity;
  let bestState = -1;
  let expansions = 0;
  const attractLo1 = 0.9 * sub;
  const attractHi1 = 1.12 * sub;
  const attractLo2 = 0.62 * sub;
  const attractHi2 = 0.8 * sub;

  while (w.size) {
    if (w.peekF() >= bestTotal) break;
    const s = w.pop();
    if (w.closed[s] === gen) continue;
    w.closed[s] = gen;
    if (++expansions > req.maxExpansions) break;
    const run = s % RUNS;
    const nd = (s - run) / RUNS;
    const dir = nd % 8;
    const node = (nd - dir) / 8;
    const gs = w.g[s];

    // Objetivo?
    const goal = req.goals.get(node);
    if (goal) {
      if (goal.dir < 0) {
        // pad/desvio: o último trecho também respeita o mínimo (≥ 2 passos), salvo no próprio início
        const total = run >= MIN_RUN || s === s0 ? gs + goal.extra : Infinity;
        if (total < bestTotal) {
          bestTotal = total;
          bestState = s;
        }
      } else {
        const t = turnSteps(dir, goal.dir);
        if (t === 0 || (t <= 2 && run >= MIN_RUN && g.bend[node])) {
          const total = gs + (t === 1 ? req.bend45 : t === 2 ? req.bend90 : 0) + goal.extra;
          if (total < bestTotal) {
            bestTotal = total;
            bestState = s;
          }
        }
      }
    }

    const i = node % ni;
    const j = (node - i) / ni;
    for (let turn = -2; turn <= 2; turn++) {
      if (turn !== 0 && (run < MIN_RUN || !g.bend[node])) continue;
      const d2 = (dir + turn + 8) % 8;
      const [dx, dy] = DIRS[d2];
      const n2 = nodeAt(g, i + dx, j + dy);
      if (n2 < 0 || w.block[n2]) continue;
      const diagonal = dx !== 0 && dy !== 0;
      if (diagonal) {
        // não corta quina de obstáculo estático (halo, indicador, componente)
        if (!g.free[nodeAt(g, i + dx, j)] || !g.free[nodeAt(g, i, j + dy)]) continue;
        const cell = Math.min(j, j + dy) * ni + Math.min(i, i + dx);
        if (w.diag[cell]) continue; // cruzaria (ou colaria em) outra diagonal na mesma célula
      }
      let step = diagonal ? diagLen : sub;
      step *= g.weight[n2];
      const ds = w.dSame[n2];
      if ((ds >= attractLo1 && ds <= attractHi1) || (ds >= attractLo2 && ds <= attractHi2)) step *= req.busAttract;
      step += w.pen[n2];
      const tAbs = Math.abs(turn);
      const cost = gs + step + (tAbs === 1 ? req.bend45 : tAbs === 2 ? req.bend90 : 0);
      const r2 = turn === 0 ? Math.min(MIN_RUN, run + 1) : 1;
      const s2 = enc(n2, d2, r2);
      if (w.closed[s2] === gen) continue;
      if (w.stamp[s2] === gen && w.g[s2] <= cost) continue;
      w.stamp[s2] = gen;
      w.g[s2] = cost;
      w.parent[s2] = s;
      w.push(cost + h(n2), s2);
    }
  }
  if (bestState < 0) return null;
  const nodes: number[] = [];
  let cur = bestState;
  const endRun = cur % RUNS;
  const endDir = ((cur - endRun) / RUNS) % 8;
  while (cur >= 0) {
    const r = cur % RUNS;
    const n = ((cur - r) / RUNS - (((cur - r) / RUNS) % 8)) / 8;
    nodes.push(n);
    cur = w.parent[cur];
  }
  nodes.reverse();
  return { nodes, endDir, endRun, cost: bestTotal };
}

/** Comprime nós da grade em vértices (só onde a direção muda). `firstDir` = direção antes do 1º nó. */
export function nodesToVertices(g: RouterGrid, nodes: readonly number[], firstDir: number): { vertices: Vec[]; lastDir: number } {
  const out: Vec[] = [];
  let prevDir = firstDir;
  for (let k = 1; k < nodes.length; k++) {
    const a = nodes[k - 1];
    const b = nodes[k];
    const d = dirIndex(nodeX(g, b) - nodeX(g, a), nodeY(g, b) - nodeY(g, a));
    if (d !== prevDir) out.push([nodeX(g, a), nodeY(g, a)]);
    prevDir = d;
  }
  return { vertices: out, lastDir: prevDir };
}
