/**
 * Coreografia da intro (Seção 6) como timeline GSAP NOMEADA e PAUSADA: o motor nunca dá `play()` —
 * a cada quadro faz `timeline.time(t)` com o relógio da Hero (`performance.now()` desde o 1º quadro).
 * Assim remount, resize e retorno de rolagem só reposicionam a agulha (sem reiniciar, sem flash).
 *
 * Rótulos: dormant · transmit · converge · activate · operate. Sub-timelines: intro.traces,
 * intro.logo, intro.contour, intro.name. Pulsos NÃO são tweens: a timeline só agenda lançamentos
 * (calculados de trás para frente a partir da chegada desejada).
 *
 * P0.3 (26/11/2026): a onda simultânea da ativação virou CHEGADAS ESCALONADAS — pulsos finos de todos
 * os lados chegando em horários sorteados dentro de 2,55–3,25 s (≥ 50 ms entre chegadas). A ativação
 * da logo continua amarrada ao horário (a timeline, não a contagem de chegadas).
 */

import gsap from "gsap";
import { HERO_CORE_CONFIG, pick, type DeviceClass } from "../config/heroCoreConfig";
import type { CircuitSet, CircuitTrace } from "../circuits/generateCircuits";
import type { Rng } from "../circuits/prng";

const C = HERO_CORE_CONFIG;
const S = C.states;
const TL = C.timeline;

export interface IntroParams {
  exposure: number;
  key: number;
  rimGreen: number;
  rimCool: number;
  fill: number;
  hemi: number;
  env: number;
  kWhite: number;
  kGreen: number;
  kName: number;
  emissiveGreen: number;
  emissiveWhite: number;
  contourBase: number;
  glow: number;
  feederAlpha: number;
  secondaryAlpha: number;
  litTail: number;
  portActivation: number;
  indicator: number;
  rateFactor: number;
}

export function dormantParams(): IntroParams {
  const d = S.dormant;
  return {
    exposure: d.exposure,
    key: d.key,
    rimGreen: 0,
    rimCool: 0,
    fill: d.fill,
    hemi: d.hemi,
    env: d.env,
    kWhite: d.kWhite,
    kGreen: d.kGreen,
    kName: d.kName,
    emissiveGreen: 0,
    emissiveWhite: 0,
    contourBase: 0,
    glow: 0,
    feederAlpha: C.trace.alphaFeederDormant,
    secondaryAlpha: 0.6,
    litTail: 0,
    portActivation: 0,
    indicator: 0,
    rateFactor: 0,
  };
}

export function energizedParams(): IntroParams {
  const e = S.energized;
  return {
    exposure: e.exposure,
    key: e.key,
    rimGreen: e.rimGreen,
    rimCool: e.rimCool,
    fill: e.fill,
    hemi: e.hemi,
    env: e.env,
    kWhite: 1,
    kGreen: 1,
    kName: 1,
    emissiveGreen: e.emissiveGreen,
    emissiveWhite: e.emissiveWhite,
    contourBase: e.contourBase,
    glow: C.bloom.strength,
    feederAlpha: C.trace.alphaFeederActive,
    secondaryAlpha: 1,
    litTail: 1,
    portActivation: 1,
    indicator: 1,
    rateFactor: 1,
  };
}

export interface IntroHooks {
  /** Pulso da 1ª transmissão (fino, 1,4×) */
  firstPulse(trace: CircuitTrace, speedFactor: number): void;
  /** Pulso da ativação numa alimentadora, com velocidade calculada para chegar no horário. */
  activation(trace: CircuitTrace, speedFactor: number): void;
  /** Ambiente liga (secundários e 1º prolongado). */
  ambient(): void;
  /** Janela de pico (contorno pode chegar a 60 %). */
  peak(on: boolean): void;
  nameSweep(): void;
}

export interface IntroBuild {
  readonly timeline: gsap.core.Timeline;
  readonly params: IntroParams;
  /** progresso de desenho por id de trilha */
  readonly draw: Map<string, { p: number }>;
}

export function buildIntroTimeline(set: CircuitSet, device: DeviceClass, pitch: number, rng: Rng, hooks: IntroHooks): IntroBuild {
  const params = dormantParams();
  const draw = new Map<string, { p: number }>();
  for (const t of set.traces) draw.set(t.id, { p: 0 });

  const master = gsap.timeline({ paused: true, data: { name: "heroCore.intro" } });
  master.addLabel("dormant", 0).addLabel("transmit", 0.5).addLabel("converge", 1.5).addLabel("activate", TL.activate).addLabel("operate", TL.operationStart);

  // ---- intro.traces ----
  const traces = gsap.timeline({ data: { name: "intro.traces" } });
  const feeders = [...set.feeders].sort((a, b) => a.path.length - b.path.length);
  const drawSpeed = pick(TL.feederDraw.speed, device);
  const drawStart = new Map<string, number>();
  feeders.forEach((t, i) => {
    const target = draw.get(t.id)!;
    const tip = Math.min(1, (2 * pitch) / t.path.length);
    traces.to(target, { p: tip, duration: TL.traceTips[1] - TL.traceTips[0], ease: "power1.out" }, TL.traceTips[0]);
    const start = Math.max(TL.traceTips[1], TL.feederDraw.start + i * TL.feederDraw.staggerS);
    const dur = Math.min(TL.feederDraw.maxS, Math.max(TL.feederDraw.minS, t.path.length / drawSpeed));
    traces.to(target, { p: 1, duration: dur, ease: "power2.out" }, start);
    drawStart.set(t.id, start);
  });
  for (const t of set.secondaries) {
    const target = draw.get(t.id)!;
    const start = rng.range(TL.secondaryDraw[0], TL.secondaryDraw[0] + 0.6);
    const dur = Math.min(TL.secondaryDraw[1] - start, Math.max(0.45, t.path.length / (drawSpeed * 0.8)));
    traces.to(target, { p: 1, duration: dur, ease: "power2.inOut" }, start);
  }
  traces.fromTo(params, { secondaryAlpha: 0.6 }, { secondaryAlpha: 1, duration: TL.secondaryDraw[1] - TL.secondaryDraw[0], ease: "power2.inOut", immediateRender: false }, TL.secondaryDraw[0]);
  traces.to(params, { feederAlpha: C.trace.alphaFeederActive, litTail: 1, duration: TL.feederAlpha[1] - TL.feederAlpha[0], ease: "power2.out" }, TL.feederAlpha[0]);
  master.add(traces, 0);

  // ---- intro.logo (luzes, materiais, exposição) ----
  const logo = gsap.timeline({ data: { name: "intro.logo" } });
  const d = S.dormant;
  const fe = S.feeding;
  const en = S.energized;
  logo.to(params, { rimGreen: d.rimGreen, rimCool: d.rimCool, duration: TL.rimRise[1] - TL.rimRise[0], ease: "sine.inOut" }, TL.rimRise[0]);
  const feedSpan = TL.reflections[1] - TL.reflections[0];
  logo.to(params, { exposure: 0.7, key: fe.key, rimGreen: fe.rimGreen, rimCool: fe.rimCool, fill: fe.fill, hemi: fe.hemi, env: fe.env, glow: fe.bloom, duration: feedSpan, ease: "sine.inOut" }, TL.reflections[0]);
  logo.to(params, { kWhite: fe.kWhite, emissiveWhite: fe.emissiveWhite, duration: 2.5 - TL.firstPulses.arrivals[0], ease: "sine.inOut" }, TL.firstPulses.arrivals[0]);
  logo.to(params, { kGreen: fe.kGreen, emissiveGreen: fe.emissiveGreen, duration: 2.5 - TL.firstPulses.arrivals[1], ease: "sine.inOut" }, TL.firstPulses.arrivals[1]);
  logo.to(params, { kName: fe.kName, duration: 0.8, ease: "sine.inOut" }, TL.ambientStart);
  const actSpan = TL.exposureRamp[1] - TL.exposureRamp[0];
  logo.to(params, { exposure: en.exposure, key: en.key, rimGreen: en.rimGreen, rimCool: en.rimCool, fill: en.fill, hemi: en.hemi, env: en.env, duration: actSpan, ease: "power2.out" }, TL.exposureRamp[0]);
  logo.to(params, { kWhite: 1, emissiveWhite: en.emissiveWhite, duration: TL.whiteK[1] - TL.whiteK[0], ease: "expo.out" }, TL.whiteK[0]);
  logo.to(params, { kGreen: 1, emissiveGreen: en.emissiveGreen, duration: TL.greenK[1] - TL.greenK[0], ease: "expo.out" }, TL.greenK[0]);
  logo.to(params, { portActivation: 1, duration: TL.peakEnd - TL.whiteK[0], ease: "power2.out" }, TL.whiteK[0]);
  master.add(logo, 0);

  // ---- intro.contour (base do contorno + brilho do pico) ----
  const contour = gsap.timeline({ data: { name: "intro.contour" } });
  contour.to(params, { contourBase: fe.contourBase, duration: feedSpan, ease: "power1.out" }, TL.reflections[0]);
  contour.to(params, { glow: 0.6, duration: TL.peak - TL.exposureRamp[0], ease: "sine.out" }, TL.exposureRamp[0]);
  contour.to(params, { glow: C.bloom.strength, duration: TL.peakEnd - TL.peak, ease: "sine.out" }, TL.peak);
  contour.to(params, { contourBase: en.contourBase, duration: TL.contourSettle - TL.peak, ease: "sine.out" }, TL.peak);
  contour.call(() => hooks.peak(true), [], TL.feederAlpha[0]);
  contour.call(() => hooks.peak(false), [], TL.peakEnd);
  master.add(contour, 0);

  // ---- intro.name ----
  const name = gsap.timeline({ data: { name: "intro.name" } });
  name.to(params, { kName: 1, duration: TL.nameSweep[1] - TL.nameSweep[0], ease: "power2.out" }, TL.nameSweep[0]);
  name.call(() => hooks.nameSweep(), [], TL.nameSweep[0]);
  master.add(name, 0);

  // ---- energia: emissão + indicador ----
  master.call(() => hooks.ambient(), [], TL.ambientStart);
  master.set(params, { rateFactor: TL.emissionRampFrom }, TL.ambientStart);
  master.to(params, { rateFactor: 1, duration: TL.emissionRamp[1] - TL.emissionRamp[0], ease: "sine.inOut" }, TL.emissionRamp[0]);
  master.to(params, { indicator: 1, duration: C.indicator.fadeInMs / 1000, ease: "power1.out" }, TL.indicator);

  // ---- lançamento de trás para frente (chega no horário sem passar à frente do desenho) ----
  const thinSpeed = pick(C.pulse.thin.speed, device);
  const schedule = (trace: CircuitTrace, arrival: number, baseFactor: number, hook: (t: CircuitTrace, f: number) => void) => {
    let factor = baseFactor;
    const earliest = (drawStart.get(trace.id) ?? TL.feederDraw.start) + 0.05;
    let launch = arrival - trace.path.length / (thinSpeed * factor);
    if (launch < earliest) {
      factor = trace.path.length / Math.max(0.05, (arrival - earliest) * thinSpeed);
      launch = earliest;
    }
    master.call(() => hook(trace, factor), [], launch);
  };

  // ---- 1ª transmissão: três pulsos isolados, um de cada lado (esquerda, direita, topo) ----
  const used = new Set<string>();
  TL.firstPulses.sides.forEach((side, i) => {
    const pool = set.feeders.filter((f) => f.side === side && !used.has(f.id));
    const trace = pool.length ? rng.pick(pool) : set.feeders.find((f) => !used.has(f.id));
    if (!trace) return;
    used.add(trace.id);
    schedule(trace, TL.firstPulses.arrivals[i], TL.firstPulses.speedFactor, hooks.firstPulse);
  });

  // ---- ativação: chegadas escalonadas de todos os lados (sem onda, sem lote) ----
  const AA = TL.activationArrivals;
  const [cMin, cMax] = pick(AA.count, device);
  const count = Math.min(set.feeders.length, rng.int(cMin, cMax));
  // alterna os lados (embaralhados dentro de cada lado) para a chegada vir de todos os cantos
  const bySide = new Map<string, CircuitTrace[]>();
  for (const f of set.feeders) bySide.set(f.side, [...(bySide.get(f.side) ?? []), f]);
  for (const list of bySide.values()) list.sort(() => rng.next() - 0.5);
  const sides = [...bySide.keys()].sort(() => rng.next() - 0.5);
  const picks: CircuitTrace[] = [];
  for (let round = 0; picks.length < count && round < 64; round++)
    for (const side of sides) {
      const next = bySide.get(side)!.find((f) => !picks.includes(f) && !used.has(f.id));
      if (next && picks.length < count) picks.push(next);
    }
  // horários sorteados dentro da janela, com ≥ 50 ms entre chegadas
  const [w0, w1] = AA.window;
  const gap = AA.minGapMs / 1000;
  const times: number[] = [];
  for (let guard = 0; times.length < picks.length && guard < 400; guard++) {
    const t = rng.range(w0, w1);
    if (times.every((u) => Math.abs(u - t) >= gap)) times.push(t);
  }
  times.sort((a, b) => a - b);
  const order = picks.map((_, i) => i).sort(() => rng.next() - 0.5);
  times.forEach((t, i) => schedule(picks[order[i]], t, 1.6, hooks.activation));

  master.addLabel("end", TL.end);
  // garante a duração até o fim da intro
  master.set({}, {}, TL.end);
  return { timeline: master, params, draw };
}
