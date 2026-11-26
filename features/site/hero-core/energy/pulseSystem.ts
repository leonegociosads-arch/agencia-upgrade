/**
 * Pulsos de energia sobre as trilhas (Seção 3): tipos, emissão de Poisson, limites, cooldowns e
 * chegadas às portas. Lógica pura (sem DOM): o Canvas 2D só desenha o que está aqui.
 *
 * - Pool fixo do tamanho do máximo simultâneo (cheio → não emite; nunca rouba pulso em trânsito).
 * - Velocidade constante (movimento linear) com delta time; nada de tween por pulso.
 * - Ondas de ativação vivem num pool próprio pequeno (são raras e não contam no limite de pulsos).
 */

import { HERO_CORE_CONFIG, pick, type DeviceClass, type QualityLevel } from "../config/heroCoreConfig";
import type { CircuitSet, CircuitTrace, Edge } from "../circuits/generateCircuits";
import type { Rng } from "../circuits/prng";
import { ObjectPool } from "./pool";
import { SAMPLE_STEP } from "../circuits/tracePath";

const C = HERO_CORE_CONFIG;

export type PulseType = "thin" | "long" | "data" | "secondary" | "wave";

export interface Pulse {
  type: PulseType;
  trace: CircuitTrace | null;
  /** Posição da cabeça (px de arco desde a borda). */
  s: number;
  speed: number;
  length: number;
  trail: number;
  /** Para ondas: momento (s do relógio da Hero) em que a frente partiu de s = 0. */
  launchedAt: number;
  holdLeft: number;
  nextHoldIndex: number;
  arrived: boolean;
  /** Fator visual extra (pulsos da 1ª transmissão, ondas do pico). */
  boost: number;
}

export interface ArrivalEvent {
  readonly trace: CircuitTrace;
  readonly type: PulseType;
  readonly boost: number;
}

export interface PulseParams {
  device: DeviceClass;
  maxConcurrent: number;
  ratePerS: number;
  quality: QualityLevel;
}

function makePulse(): Pulse {
  return { type: "thin", trace: null, s: 0, speed: 0, length: 0, trail: 0, launchedAt: 0, holdLeft: 0, nextHoldIndex: 0, arrived: false, boost: 1 };
}

function resetPulse(p: Pulse) {
  p.trace = null;
  p.arrived = false;
  p.holdLeft = 0;
  p.nextHoldIndex = 0;
  p.boost = 1;
}

export class PulseSystem {
  readonly pool: ObjectPool<Pulse>;
  readonly waves: ObjectPool<Pulse>;
  private set: CircuitSet | null = null;
  private params: PulseParams;
  private nextEmissionAt = 0;
  private readonly traceCooldown = new Map<string, number>();
  private readonly portArrival = new Map<string, number>();
  private lastDataAt = -Infinity;
  /** Pontos de "via" (onde sai um ramal) por trilha: o ponto de dados para 90 ms neles. */
  private readonly holds = new Map<string, number[]>();
  /** Fator de rampa da emissão (0,4 → 1 no fim da intro). */
  rateFactor = 0;
  /** Secundários só começam em t = 2,0 s. */
  ambientEnabled = false;
  emitted = 0;
  arrivals = 0;

  constructor(
    params: PulseParams,
    private readonly rng: Rng,
    private readonly onArrival: (e: ArrivalEvent) => void,
  ) {
    this.params = params;
    this.pool = new ObjectPool(params.maxConcurrent, makePulse, resetPulse);
    this.waves = new ObjectPool(24, makePulse, resetPulse);
  }

  setParams(params: PulseParams) {
    this.params = params;
    this.pool.setCapacity(params.maxConcurrent);
  }

  /** Troca o conjunto de trilhas (resize/renovação). Pulsos em trilhas que deixaram de existir saem. */
  setCircuits(set: CircuitSet) {
    this.set = set;
    const ids = new Set(set.traces.map((t) => t.id));
    const fix = (pool: ObjectPool<Pulse>) =>
      pool.forEachActive((p) => {
        if (!p.trace || !ids.has(p.trace.id)) pool.release(p);
        else p.trace = set.traces.find((t) => t.id === p.trace!.id) ?? null;
      });
    fix(this.pool);
    fix(this.waves);
    this.holds.clear();
    for (const t of set.traces) {
      if (!t.stub) continue;
      // posição de arco (px) do ponto de onde sai o ramal
      const [ox, oy] = t.stub.vertices[0];
      let best = 0;
      let bestD = Infinity;
      for (let k = 0; k < t.path.count; k++) {
        const d = Math.hypot(t.path.samples[k * 2] - ox, t.path.samples[k * 2 + 1] - oy);
        if (d < bestD) {
          bestD = d;
          best = k * SAMPLE_STEP;
        }
      }
      this.holds.set(t.id, [best]);
    }
  }

  /** Quantos pulsos ativos saem de cada lado (limite de 40 % por borda). */
  private sideCount(side: Edge): number {
    let n = 0;
    this.pool.forEachActive((p) => {
      if (p.trace?.side === side) n++;
    });
    return n;
  }

  /** Dispara um pulso. `initialS` > 0 = já em trânsito (lançamento calculado de trás para frente). */
  launch(trace: CircuitTrace, type: PulseType, now: number, opts: { speedFactor?: number; initialS?: number; boost?: number; force?: boolean } = {}): boolean {
    const d = this.params.device;
    if (type === "wave") {
      const w = this.waves.acquire();
      if (!w) return false;
      w.type = "wave";
      w.trace = trace;
      w.speed = pick(C.pulse.wave.speed, d) * (opts.speedFactor ?? 1);
      w.launchedAt = now - (opts.initialS ?? 0) / w.speed;
      w.s = opts.initialS ?? 0;
      w.length = C.pulse.wave.frontPx;
      w.trail = 0;
      w.boost = opts.boost ?? 1;
      return true;
    }
    if (!opts.force) {
      const max = this.params.maxConcurrent;
      if (this.sideCount(trace.side) >= Math.max(1, Math.ceil(max * C.pulse.maxEdgeShare))) return false;
      const cd = this.traceCooldown.get(trace.id) ?? -Infinity;
      if (now - cd < C.pulse.trailCooldownS) return false;
    }
    const spec = type === "thin" ? C.pulse.thin : type === "long" ? C.pulse.long : type === "data" ? C.pulse.data : C.pulse.secondary;
    const speed = pick(spec.speed, d) * (opts.speedFactor ?? 1);
    if (trace.kind === "feeder" && trace.port && !opts.force) {
      const eta = now + (trace.path.length - (opts.initialS ?? 0)) / speed;
      const last = this.portArrival.get(trace.port.id) ?? -Infinity;
      if (Math.abs(eta - last) * 1000 < C.pulse.portCooldownMs) return false;
    }
    const p = this.pool.acquire();
    if (!p) return false;
    p.type = type;
    p.trace = trace;
    p.speed = speed;
    p.length = pick(spec.length, d);
    p.trail = type === "long" && this.params.quality === "reduced" ? 0 : pick(spec.trail, d);
    p.s = opts.initialS ?? 0;
    p.launchedAt = now;
    p.boost = opts.boost ?? 1;
    p.nextHoldIndex = 0;
    this.traceCooldown.set(trace.id, now);
    if (trace.kind === "feeder" && trace.port) this.portArrival.set(trace.port.id, now + (trace.path.length - p.s) / speed);
    if (type === "data") this.lastDataAt = now;
    this.emitted++;
    return true;
  }

  /** Pode emitir nesta trilha agora (renovação usa para saber se a trilha está "quieta")? */
  isTraceBusy(traceId: string, now: number, quietS: number): boolean {
    let busy = false;
    this.pool.forEachActive((p) => {
      if (p.trace?.id === traceId) busy = true;
    });
    const cd = this.traceCooldown.get(traceId) ?? -Infinity;
    return busy || now - cd < quietS;
  }

  /** Emissão de Poisson em operação (Seção 3.2). */
  emit(now: number) {
    if (!this.set || this.rateFactor <= 0) return;
    const rate = this.params.ratePerS * this.rateFactor;
    if (this.nextEmissionAt === 0) this.nextEmissionAt = now + this.expo(rate);
    let guard = 0;
    while (now >= this.nextEmissionAt && guard++ < 4) {
      this.emitOne(now);
      this.nextEmissionAt += this.expo(rate);
    }
    if (now - this.nextEmissionAt > 2) this.nextEmissionAt = now + this.expo(rate);
  }

  private expo(rate: number) {
    return -Math.log(1 - this.rng.next()) / Math.max(rate, 1e-3);
  }

  private emitOne(now: number) {
    const set = this.set!;
    const mix = C.pulse.mix;
    const allowSecondary = this.ambientEnabled && this.params.quality !== "reduced" && set.secondaries.length > 0;
    let r = this.rng.next();
    let type: PulseType = "thin";
    if (r < mix.data && now - this.lastDataAt >= C.pulse.dataMinIntervalS) type = "data";
    else if ((r -= mix.data) < mix.secondary) type = allowSecondary ? "secondary" : "thin";
    else if ((r -= mix.secondary) < mix.long) type = this.ambientEnabled ? "long" : "thin";
    const pool = type === "secondary" ? set.secondaries : set.feeders;
    for (let attempt = 0; attempt < 4; attempt++) {
      const trace = this.rng.pick(pool);
      if (this.launch(trace, type, now)) return;
    }
  }

  /** Avança tudo `dt` segundos. */
  update(dt: number, now: number) {
    this.pool.forEachActive((p) => {
      const trace = p.trace;
      if (!trace) {
        this.pool.release(p);
        return;
      }
      if (p.holdLeft > 0) {
        p.holdLeft -= dt;
        return;
      }
      const prev = p.s;
      p.s += p.speed * dt;
      if (p.type === "data") {
        const holds = this.holds.get(trace.id);
        if (holds && p.nextHoldIndex < holds.length) {
          const at = holds[p.nextHoldIndex];
          if (prev < at && p.s >= at) {
            p.s = at;
            p.holdLeft = C.pulse.data.holdMs / 1000;
            p.nextHoldIndex++;
          }
        }
      }
      const L = trace.path.length;
      if (!p.arrived && p.s >= L) {
        p.arrived = true;
        if (trace.kind === "feeder") {
          this.arrivals++;
          this.onArrival({ trace, type: p.type, boost: p.boost });
        }
      }
      // Some quando o rastro inteiro passou do fim (secundárias apagam no pad).
      if (p.s - p.length - p.trail > L) this.pool.release(p);
    });
    const tau = C.pulse.wave.decayTauMs / 1000;
    this.waves.forEachActive((w) => {
      const trace = w.trace;
      if (!trace) {
        this.waves.release(w);
        return;
      }
      w.s = (now - w.launchedAt) * w.speed;
      const L = trace.path.length;
      if (!w.arrived && w.s >= L) {
        w.arrived = true;
        if (trace.kind === "feeder") this.onArrival({ trace, type: "wave", boost: w.boost });
      }
      if (now - w.launchedAt - L / w.speed > tau * 4) this.waves.release(w);
    });
  }

  clear() {
    this.pool.clear();
    this.waves.clear();
    this.nextEmissionAt = 0;
  }
}
