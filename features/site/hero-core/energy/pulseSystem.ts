/**
 * Pulsos de energia sobre as trilhas (Seção 3): tipos, emissão, limites, cooldowns e chegadas às
 * portas. Lógica pura (sem DOM): o Canvas 2D só desenha o que está aqui.
 *
 * Revisão de 26/11/2026 (P0.3, pedido do dono: pulsos saindo ALEATÓRIOS de cada lado, sem ondas nem
 * lotes, alimentando a logo continuamente):
 * - cada alimentadora tem o SEU relógio: taxa = média × (0,7–1,3) sorteado por trilha; o próximo
 *   intervalo = média × (0,4 + 1,2 × sorteio) — sem período comum, sem sincronia entre trilhas;
 * - entre duas emissões quaisquer há pelo menos 90 ms (nada sai "em lote");
 * - sem ondas de operação nem rajadas de dados: o ponto de dados é só mais um tipo no sorteio.
 * Limites que continuam: pool fixo (cheio → não emite, nunca rouba pulso em trânsito), 35 % por
 * borda, 3 s por trilha, 700 ms entre chegadas na mesma porta. Velocidade constante com delta time.
 */

import { HERO_CORE_CONFIG, pick, type DeviceClass, type QualityLevel } from "../config/heroCoreConfig";
import type { CircuitSet, CircuitTrace, Edge } from "../circuits/generateCircuits";
import type { Rng } from "../circuits/prng";
import { ObjectPool } from "./pool";
import { SAMPLE_STEP } from "../circuits/tracePath";

const C = HERO_CORE_CONFIG;

export type PulseType = "thin" | "long" | "data" | "secondary";

export interface Pulse {
  type: PulseType;
  trace: CircuitTrace | null;
  /** Posição da cabeça (px de arco desde a borda). */
  s: number;
  speed: number;
  length: number;
  trail: number;
  holdLeft: number;
  nextHoldIndex: number;
  arrived: boolean;
  /** Fator visual extra (pulsos da 1ª transmissão e da ativação). */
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

interface FeederClock {
  /** Fator próprio da trilha (0,7–1,3 × a taxa média). */
  readonly k: number;
  /** Parte da taxa total desta trilha (equilíbrio entre as bordas × k), recalculada em `setCircuits`. */
  share: number;
  /** Próxima emissão (s do relógio da Hero); 0 = ainda não agendada. */
  next: number;
}

function makePulse(): Pulse {
  return { type: "thin", trace: null, s: 0, speed: 0, length: 0, trail: 0, holdLeft: 0, nextHoldIndex: 0, arrived: false, boost: 1 };
}

function resetPulse(p: Pulse) {
  p.trace = null;
  p.arrived = false;
  p.holdLeft = 0;
  p.nextHoldIndex = 0;
  p.boost = 1;
}

/**
 * Vagas do pool = feixes a caminho + folga para os que já chegaram e estão com o rastro se apagando
 * (~1,3 s): o limite de simultâneos vale para quem ainda vai chegar (`sideCount`).
 */
export function poolCapacity(maxConcurrent: number): number {
  return Math.ceil(maxConcurrent * 1.6);
}

export class PulseSystem {
  readonly pool: ObjectPool<Pulse>;
  private set: CircuitSet | null = null;
  private params: PulseParams;
  private readonly clocks = new Map<string, FeederClock>();
  private secondaryNext = 0;
  private lastEmitAt = -Infinity;
  private readonly traceCooldown = new Map<string, number>();
  private readonly portArrival = new Map<string, number>();
  private lastDataAt = -Infinity;
  /** Pontos de "via" (onde sai um ramal) por trilha: o ponto de dados para 90 ms neles. */
  private readonly holds = new Map<string, number[]>();
  /** Fator de rampa da emissão (0,4 → 1 no fim da intro). */
  rateFactor = 0;
  /** Secundários e prolongados só depois de t = 2,0 s. */
  ambientEnabled = false;
  emitted = 0;
  arrivals = 0;
  /** Emissões por borda de origem (diagnóstico de aleatoriedade). */
  readonly emittedBySide: Record<Edge, number> = { left: 0, right: 0, top: 0, bottom: 0 };

  constructor(
    params: PulseParams,
    private readonly rng: Rng,
    private readonly onArrival: (e: ArrivalEvent) => void,
  ) {
    this.params = params;
    this.pool = new ObjectPool(poolCapacity(params.maxConcurrent), makePulse, resetPulse);
  }

  setParams(params: PulseParams) {
    this.params = params;
    this.pool.setCapacity(poolCapacity(params.maxConcurrent));
  }

  /** Troca o conjunto de trilhas (resize/renovação). Pulsos em trilhas que deixaram de existir saem. */
  setCircuits(set: CircuitSet) {
    this.set = set;
    const ids = new Set(set.traces.map((t) => t.id));
    this.pool.forEachActive((p) => {
      if (!p.trace || !ids.has(p.trace.id)) this.pool.release(p);
      else p.trace = set.traces.find((t) => t.id === p.trace!.id) ?? null;
    });
    // Relógios: um por alimentadora (os que já existem continuam — sem "zerar" o ritmo no resize).
    const [k0, k1] = C.pulse.feederRateJitter;
    for (const f of set.feeders) if (!this.clocks.has(f.id)) this.clocks.set(f.id, { k: this.rng.range(k0, k1), share: 0, next: 0 });
    for (const id of [...this.clocks.keys()]) if (!set.feeders.some((f) => f.id === id)) this.clocks.delete(id);
    // Equilíbrio entre as bordas: o roteador pode pôr muitas alimentadoras numa borda (ex.: 15 à direita
    // e 2 à esquerda); a taxa de cada uma mistura a parte justa no total com uma divisão IGUAL por
    // borda — os pulsos vêm de todos os lados (pedido do dono), sem martelar sempre as mesmas trilhas.
    const perSide = new Map<Edge, number>();
    for (const f of set.feeders) perSide.set(f.side, (perSide.get(f.side) ?? 0) + 1);
    const n = set.feeders.length;
    const sides = perSide.size;
    const b = C.pulse.sideBalance;
    for (const f of set.feeders) {
      const clock = this.clocks.get(f.id)!;
      clock.share = ((1 - b) / n + b / (sides * perSide.get(f.side)!)) * clock.k;
    }
    this.holds.clear();
    for (const t of set.traces) {
      if (!t.stub) continue;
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

  /** Quantos pulsos ativos saem de cada lado (limite de 35 % por borda). */
  private sideCount(side: Edge): number {
    let n = 0;
    this.pool.forEachActive((p) => {
      // só os que ainda vão chegar: o rastro que está se apagando não ocupa a vaga de um feixe novo
      if (p.trace?.side === side && !p.arrived) n++;
    });
    return n;
  }

  /** Dispara um pulso. `initialS` > 0 = já em trânsito (lançamento calculado de trás para frente). */
  launch(trace: CircuitTrace, type: PulseType, now: number, opts: { speedFactor?: number; initialS?: number; boost?: number; force?: boolean } = {}): boolean {
    const d = this.params.device;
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
    p.boost = opts.boost ?? 1;
    p.nextHoldIndex = 0;
    this.traceCooldown.set(trace.id, now);
    if (trace.kind === "feeder" && trace.port) this.portArrival.set(trace.port.id, now + (trace.path.length - p.s) / speed);
    if (type === "data") this.lastDataAt = now;
    this.emitted++;
    this.emittedBySide[trace.side]++;
    return true;
  }

  /** A trilha está "quieta" (renovação só troca trilha sem pulso e sem emissão recente)? */
  isTraceBusy(traceId: string, now: number, quietS: number): boolean {
    let busy = false;
    this.pool.forEachActive((p) => {
      if (p.trace?.id === traceId) busy = true;
    });
    const cd = this.traceCooldown.get(traceId) ?? -Infinity;
    return busy || now - cd < quietS;
  }

  /** Intervalo até a próxima emissão de uma fonte com taxa `rate` (pulsos/s). */
  private interval(rate: number): number {
    const [a, b] = C.pulse.intervalJitter;
    return (1 / Math.max(rate, 1e-3)) * (a + b * this.rng.next());
  }

  /** Emissão em operação: cada alimentadora no seu relógio + espaçamento mínimo global (Seção 3.2). */
  emit(now: number) {
    const set = this.set;
    if (!set || this.rateFactor <= 0 || !set.feeders.length) return;
    const total = this.params.ratePerS * this.rateFactor;
    const allowSecondary = this.ambientEnabled && this.params.quality !== "reduced" && set.secondaries.length > 0;
    const feederTotal = total * (allowSecondary ? 1 - C.pulse.mix.secondary : 1);
    const spacing = C.pulse.minSpacingMs / 1000;

    // relógio que venceu primeiro (no máximo uma emissão por chamada: o espaçamento é > 1 quadro)
    let due: CircuitTrace | null = null;
    let dueClock: FeederClock | null = null;
    for (const f of set.feeders) {
      const clock = this.clocks.get(f.id);
      if (!clock) continue;
      // 1ª vez (ou volta de uma pausa longa): fase sorteada, para as trilhas nunca começarem juntas
      if (clock.next === 0 || now - clock.next > 2) clock.next = now + this.interval(feederTotal * clock.share) * this.rng.next();
      if (clock.next <= now && (!dueClock || clock.next < dueClock.next)) {
        due = f;
        dueClock = clock;
      }
    }
    if (allowSecondary) {
      const secRate = total * C.pulse.mix.secondary;
      if (this.secondaryNext === 0 || now - this.secondaryNext > 2) this.secondaryNext = now + this.interval(secRate) * this.rng.next();
    }
    if (now - this.lastEmitAt < spacing) {
      // alguém venceu dentro da janela de 90 ms: empurra para logo depois dela (com folga sorteada)
      if (dueClock) dueClock.next = this.lastEmitAt + spacing + this.rng.range(0, 0.06);
      return;
    }
    if (due && dueClock) {
      if (this.launch(due, this.pickType(now), now)) {
        this.lastEmitAt = now;
        dueClock.next = now + this.interval(feederTotal * dueClock.share);
      } else {
        // recusado por limite (borda cheia, cooldown, porta): tenta de novo em breve, sem rajada
        dueClock.next = now + this.rng.range(0.25, 0.75);
      }
      return;
    }
    if (allowSecondary && this.secondaryNext <= now) {
      const trace = this.rng.pick(set.secondaries);
      if (this.launch(trace, "secondary", now)) this.lastEmitAt = now;
      this.secondaryNext = now + this.interval(total * C.pulse.mix.secondary);
    }
  }

  /** Tipo do pulso de alimentadora (mix da Seção 3.1 sem o secundário, que tem relógio próprio). */
  private pickType(now: number) {
    const mix = C.pulse.mix;
    const sum = mix.thin + mix.long + mix.data;
    const r = this.rng.next() * sum;
    if (r < mix.data && now - this.lastDataAt >= C.pulse.dataMinIntervalS) return "data" as const;
    if (r < mix.data + mix.long && this.ambientEnabled) return "long" as const;
    return "thin" as const;
  }

  /** Avança tudo `dt` segundos. */
  update(dt: number) {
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
      // Some só quando o rastro inteiro (inclusive o residual que o canvas desenha) já escoou para
      // dentro do fim — o canvas leva a intensidade a zero nesse mesmo ponto (`drainFactor`).
      const trail = p.type === "secondary" ? p.trail : Math.max(p.trail, p.speed * (C.trace.residualDurationMs / 1000));
      if (p.s - p.length - trail > L) this.pool.release(p);
    });
  }

  clear() {
    this.pool.clear();
    for (const c of this.clocks.values()) c.next = 0;
    this.secondaryNext = 0;
  }
}
