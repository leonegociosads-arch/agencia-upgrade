/**
 * Energia NA LOGO (Seção 5): luz viajando pelos contornos reais, pontos quentes das portas, reação
 * de emissão por região e varredura do nome. Modelo puro e compartilhado: o WebGL (shader das faixas
 * de contorno) e o fallback 2D (canvas) leem exatamente os mesmos números.
 *
 * Unidades: arco em ref px (os contornos vêm de `upgradeLogoPaths`), tempo em segundos do relógio da
 * Hero. Velocidades/comprimentos em px de tela são convertidos com `pxPerRef`.
 */

import { HERO_CORE_CONFIG, pick, type DeviceClass } from "../config/heroCoreConfig";
import { getLogoGeometry, type EnergyContourData, type PortId, type ResolvedPort } from "../brand/logoGeometry";
import type { Rng } from "../circuits/prng";

const C = HERO_CORE_CONFIG;

export const MAX_CONTOUR_PULSES = 20;

export interface ContourPulse {
  active: boolean;
  contour: number;
  s0: number;
  dir: 1 | -1;
  start: number;
  /** ref px/s */
  speed: number;
  /** ref px */
  length: number;
  maxTravel: number;
  peak: number;
  /** 0 = branco, 1 = verde (cor da luz). */
  tone: number;
  /** Grupo de região (para o limite de 2 regiões viajando). */
  group: string;
}

export type RegionKey = "white" | "greenLower" | "greenUpper" | "name";

export interface PortHot {
  readonly id: PortId;
  port: ResolvedPort;
  /** Pico de chegada (0–1) já com o envelope de ataque/queda. */
  spike: number;
  spikeAt: number;
  /** Última chegada (s): só portas alimentadas há pouco "respiram". */
  lastArrival: number;
  period: number;
  phase: number;
  fed: boolean;
}

export class LogoEnergy {
  readonly contours: EnergyContourData[];
  readonly pulses: ContourPulse[] = [];
  readonly ports = new Map<PortId, PortHot>();
  private readonly bumps: Record<RegionKey, { value: number; at: number; last: number }> = {
    white: { value: 0, at: -99, last: -99 },
    greenLower: { value: 0, at: -99, last: -99 },
    greenUpper: { value: 0, at: -99, last: -99 },
    name: { value: 0, at: -99, last: -99 },
  };
  private readonly pendingJumps: Array<{ at: number; peak: number }> = [];
  private readonly bodyIndex: number;
  private readonly upperIndex: number;
  private readonly cutS: number[];
  private readonly jumped = new WeakSet<ContourPulse>();
  /** Varredura do nome: início (s) ou −∞. */
  nameSweepAt = -Infinity;
  private lastNameSweep = -Infinity;
  /** px por ref px (escala da logo na tela). */
  pxPerRef = 1;
  device: DeviceClass = "desktop";
  /** Pico permitido de fração acesa (0,22 em operação; 0,60 no pico da ativação). */
  peakWindow = false;
  reducedQuality = false;
  /** Próxima luz viajando longe pelo contorno (4–7 s, sorteado). */
  private nextTravelAt = 0;

  constructor(private readonly rng: Rng) {
    const geo = getLogoGeometry();
    this.contours = geo.contours;
    this.bodyIndex = this.contours.findIndex((c) => c.id === "symbol-body-outline");
    this.upperIndex = this.contours.findIndex((c) => c.id === "symbol-green-upper-outline");
    const body = this.contours[this.bodyIndex];
    this.cutS = geo.cutSamples.body.map((i) => body.cumulative[i]);
    for (let i = 0; i < MAX_CONTOUR_PULSES; i++) {
      this.pulses.push({ active: false, contour: 0, s0: 0, dir: 1, start: 0, speed: 1, length: 1, maxTravel: 1, peak: 0, tone: 1, group: "" });
    }
  }

  /** Sincroniza as portas com o conjunto atual (as que sumiram no resize saem; as demais mantêm o estado). */
  registerPorts(ports: ResolvedPort[]) {
    const ids = new Set(ports.map((p) => p.id));
    for (const id of [...this.ports.keys()]) if (!ids.has(id)) this.ports.delete(id);
    for (const port of ports) {
      const existing = this.ports.get(port.id);
      if (existing) {
        if (existing.port.x !== port.x || existing.port.y !== port.y) existing.port = port;
        continue;
      }
      this.ports.set(port.id, {
        id: port.id,
        port,
        spike: 0,
        spikeAt: -99,
        lastArrival: -99,
        period: this.rng.range(C.portIdle.periodMinS, C.portIdle.periodMaxS),
        phase: this.rng.range(0, Math.PI * 2),
        fed: true,
      });
    }
  }

  /** Velocidade, comprimento, alcance e pico (dependem da escala/aparelho/qualidade e do tipo). */
  private pulseSpec(contour: EnergyContourData, local: boolean) {
    const speed = pick(C.contour.speedPxS, this.device) / this.pxPerRef;
    const perimeterPx = contour.length * this.pxPerRef;
    const peak = this.reducedQuality ? C.contour.peakHdrReduced : pick(C.contour.peakHdr, this.device);
    if (local) {
      const [l0, l1] = C.contour.local.lengthPx;
      return { speed, length: this.rng.range(l0, l1) / this.pxPerRef, peak: peak * C.contour.local.peakScale, travel: C.contour.local.travelFraction };
    }
    const lengthPx = Math.min(pick(C.contour.pulseMaxPx, this.device), Math.max(pick(C.contour.pulseMinPx, this.device), C.contour.pulseFraction * perimeterPx));
    return { speed, length: lengthPx / this.pxPerRef, peak, travel: C.contour.travelFraction };
  }

  private travelingGroups(now: number): Set<string> {
    const groups = new Set<string>();
    for (const p of this.pulses) if (p.active && !p.group.endsWith(":local") && this.travel(p, now) < p.maxTravel) groups.add(p.group);
    return groups;
  }

  private travel(p: ContourPulse, now: number) {
    return Math.min(p.maxTravel, (now - p.start) * p.speed);
  }

  /**
   * Pulso de luz nascendo em `s0`, para os DOIS lados (Seção 5: "da porta para os dois lados").
   * `local` = lampejo curto em volta da porta (toda chegada); senão, luz viajando longe.
   */
  spawnBoth(contourIndex: number, s0: number, now: number, group: string, peakScale = 1, force = false, local = false): boolean {
    if (contourIndex < 0) return false;
    if (!local) {
      const groups = this.travelingGroups(now);
      if (!force && !this.peakWindow && !groups.has(group) && groups.size >= C.contour.maxRegionsTraveling) return false;
    }
    const contour = this.contours[contourIndex];
    const spec = this.pulseSpec(contour, local);
    // Limite contra neon uniforme vale SEMPRE (inclusive no pico: 60 %), contando o par que vai nascer.
    if (this.litFraction(now, 2 * spec.length) > (this.peakWindow ? C.contour.maxLitFraction.peak : C.contour.maxLitFraction.operation)) return false;
    const kind = sampleKindAt(contour, s0);
    let spawned = 0;
    for (const dir of [1, -1] as const) {
      const slot = this.pulses.find((p) => !p.active);
      if (!slot) break;
      slot.active = true;
      slot.contour = contourIndex;
      slot.s0 = s0;
      slot.dir = dir;
      slot.start = now;
      slot.speed = spec.speed;
      slot.length = spec.length;
      slot.maxTravel = spec.travel * contour.length;
      slot.peak = spec.peak * peakScale;
      slot.tone = kind === "white" ? 0 : 1;
      slot.group = local ? `${group}:local` : group;
      spawned++;
    }
    return spawned > 0;
  }

  /** Chegada de um pulso numa porta (Seção 5, "Reação à chegada"). */
  arrive(portId: PortId, now: number, opts: { peakScale?: number; force?: boolean; allowNameSweep?: boolean } = {}) {
    const hot = this.ports.get(portId);
    if (!hot) return;
    hot.spike = 1;
    hot.spikeAt = now;
    hot.lastArrival = now;
    const region = regionKeyOf(hot.port);
    this.bump(region, now);
    if (region === "name") {
      if (opts.allowNameSweep && now - this.lastNameSweep >= C.operation.nameSweepMinS && this.rng.chance(C.operation.nameSweepChance)) this.startNameSweep(now);
      return; // nome: sem luz viajando pelas letras
    }
    const ci = this.contours.findIndex((c) => c.id === hot.port.contourId);
    const group = `${ci}:${region}`;
    // P0.4: a luz longa viaja só de vez em quando (e no pico da ativação); toda chegada tem o lampejo local.
    const [e0, e1] = C.contour.travelEveryS;
    if (this.nextTravelAt === 0) this.nextTravelAt = now + this.rng.range(e0, e1) * this.rng.next();
    const travel = opts.force || this.peakWindow || now >= this.nextTravelAt;
    if (travel && this.spawnBoth(ci, hot.port.contourS, now, group, opts.peakScale ?? 1, opts.force ?? false)) {
      if (!this.peakWindow && !opts.force) this.nextTravelAt = now + this.rng.range(e0, e1);
      return;
    }
    this.spawnBoth(ci, hot.port.contourS, now, group, opts.peakScale ?? 1, false, true);
  }

  startNameSweep(now: number) {
    this.nameSweepAt = now;
    this.lastNameSweep = now;
    this.bump("name", now);
  }

  private bump(region: RegionKey, now: number) {
    const b = this.bumps[region];
    if (now - b.last < C.arrival.regionMinIntervalMs / 1000) return;
    const add = region === "white" ? C.arrival.regionBump.white : region === "name" ? C.arrival.regionBump.white : C.arrival.regionBump.green;
    b.value = Math.min(C.arrival.bumpCap, this.regionBump(region, now) + add);
    b.at = now;
    b.last = now;
  }

  /** Emissão extra atual da região (ataque 120 ms, queda 900 ms `sine.out`). */
  regionBump(region: RegionKey, now: number): number {
    const b = this.bumps[region];
    const dt = now - b.at;
    if (dt < 0) return 0;
    const atk = C.arrival.regionAttackMs / 1000;
    const dec = C.arrival.regionDecayMs / 1000;
    if (dt < atk) return b.value * Math.sin((dt / atk) * (Math.PI / 2));
    const k = Math.min(1, (dt - atk) / dec);
    return b.value * (1 - Math.sin((k * Math.PI) / 2));
  }

  /** Intensidade do ponto quente (base respirando + pico de chegada). `activation` 0–1. */
  hotIntensity(hot: PortHot, now: number, activation: number, breathing: boolean): number {
    // só respira a porta que recebeu pulso há pouco (as outras ficam quase apagadas, sem "estrelinha")
    const recent = now - hot.lastArrival < C.portIdle.recentS;
    const idle = C.portIdle.intensity + (breathing && recent ? C.portIdle.breathe * Math.sin((2 * Math.PI * now) / hot.period + hot.phase) : 0);
    const dt = now - hot.spikeAt;
    let spike = 0;
    const atk = C.arrival.hotAttackMs / 1000;
    const dec = C.arrival.hotDecayMs / 1000;
    if (dt >= 0 && dt < atk) spike = 1 - Math.pow(1 - dt / atk, 2);
    else if (dt >= atk) spike = Math.pow(2, (-10 * (dt - atk)) / dec); // expo.out
    return Math.max(idle * activation, spike * C.arrival.hotPeak);
  }

  update(now: number) {
    for (const p of this.pulses) {
      if (!p.active) continue;
      const traveled = (now - p.start) * p.speed;
      // Salto do corte (Seção 5, item 3): luz da peça verde inferior chegando à borda do corte.
      if (p.contour === this.bodyIndex && p.tone === 1 && !this.jumped.has(p)) {
        const head = p.s0 + p.dir * Math.min(traveled, p.maxTravel);
        if (this.cutS.some((cs) => passed(p.s0, head, cs, p.dir, this.contours[p.contour].length))) {
          this.jumped.add(p);
          this.pendingJumps.push({ at: now + C.contour.cutJumpDelayMs / 1000, peak: p.peak / pick(C.contour.peakHdr, this.device) });
        }
      }
      const end = p.maxTravel / p.speed + C.contour.fadeOutMs / 1000 + (4 * C.contour.decayTauMs) / 1000;
      if (now - p.start > end) p.active = false;
    }
    for (let i = this.pendingJumps.length - 1; i >= 0; i--) {
      const j = this.pendingJumps[i];
      if (now >= j.at) {
        this.pendingJumps.splice(i, 1);
        if (this.upperIndex >= 0) this.spawnBoth(this.upperIndex, getLogoGeometry().cutSamples.upperTargetS, now, `${this.upperIndex}:greenUpper`, j.peak, true);
      }
    }
  }

  /**
   * Intensidade (acima da base) num ponto de arco `s` do contorno `ci` — mesma fórmula do shader.
   * `kind` petróleo nunca acende.
   */
  intensityAt(ci: number, s: number, now: number): number {
    let total = 0;
    const tau = C.contour.decayTauMs / 1000;
    const fadeMs = C.contour.fadeOutMs / 1000;
    for (const p of this.pulses) {
      if (!p.active || p.contour !== ci) continue;
      total = Math.max(total, pulseIntensity(p, s, now, this.contours[ci].length, tau, fadeMs));
    }
    return total;
  }

  /**
   * Fração do comprimento total de contorno do símbolo acesa acima da base: soma dos CORPOS dos
   * pulsos ativos (o rastro exponencial fica abaixo do "aceso"). `extra` = corpo que se quer somar.
   */
  litFraction(now: number, extra = 0): number {
    let total = 0;
    for (const c of this.contours) if (!c.isName) total += c.length;
    let lit = extra;
    for (const p of this.pulses) {
      if (!p.active) continue;
      const tEnd = p.maxTravel / p.speed + C.contour.fadeOutMs / 1000;
      if (now - p.start > tEnd) continue;
      lit += p.length;
    }
    return total > 0 ? lit / total : 0;
  }

  /** Progresso da varredura de cada letra (0–1, `power2.out`, 60 ms entre letras); null fora dela. */
  nameSweepProgress(now: number, out: Float32Array): boolean {
    const dt = now - this.nameSweepAt;
    const dur = C.contour.nameSweep.durationMs / 1000;
    const delay = C.contour.nameSweep.letterDelayMs / 1000;
    if (!(dt >= 0) || dt > dur + delay * out.length + 0.2) {
      out.fill(-1);
      return false;
    }
    for (let i = 0; i < out.length; i++) {
      const k = Math.min(1, Math.max(0, (dt - i * delay) / dur));
      out[i] = dt - i * delay < 0 ? -1 : 1 - (1 - k) * (1 - k);
    }
    return true;
  }

  reset() {
    for (const p of this.pulses) p.active = false;
    this.pendingJumps.length = 0;
    this.nextTravelAt = 0;
  }
}

const FRONT_SOFT = C.contour.frontSoftness;

export function pulseIntensity(p: ContourPulse, s: number, now: number, perimeter: number, tau: number, fadeS: number): number {
  const age = now - p.start;
  if (age < 0) return 0;
  const traveled = Math.min(p.maxTravel, age * p.speed);
  const head = p.s0 + p.dir * traveled;
  // distância "atrás da cabeça" no sentido do movimento, com volta no contorno fechado
  let d = p.dir * (head - s);
  d = ((d % perimeter) + perimeter) % perimeter;
  if (d > traveled + 0.5) return 0;
  let fade = 1;
  const tEnd = p.maxTravel / p.speed;
  if (age > tEnd) fade = Math.max(0, 1 - (age - tEnd) / fadeS);
  // P2.3: frente que SOBE suave (sem borda dura de "neon"), corpo, depois rastro exponencial (τ).
  // A mesma fórmula está no shader das faixas de contorno (`logoScene.ts`).
  let v: number;
  if (d <= p.length) {
    const f = Math.min(1, d / Math.max(1e-6, FRONT_SOFT * p.length));
    v = (1 - 0.35 * (d / p.length)) * f * f * (3 - 2 * f);
  } else v = 0.65 * Math.exp(-((d - p.length) / p.speed) / tau);
  return v * p.peak * fade;
}

function passed(s0: number, head: number, target: number, dir: number, perimeter: number): boolean {
  const a = (((target - s0) * dir) % perimeter + perimeter) % perimeter;
  const traveled = Math.abs(head - s0);
  return a <= traveled;
}

export function sampleKindAt(c: EnergyContourData, s: number) {
  const n = c.cumulative.length;
  const L = c.length;
  const t = ((s % L) + L) % L;
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (c.cumulative[mid] <= t) lo = mid;
    else hi = mid;
  }
  return c.kinds[lo];
}

export function regionKeyOf(port: ResolvedPort): RegionKey {
  if (port.regionId === "symbol-left-white" || port.regionId === "symbol-wedge-petrol") return "white";
  if (port.regionId === "symbol-right-green-lower") return "greenLower";
  if (port.regionId === "symbol-right-green-upper") return "greenUpper";
  return "name";
}
