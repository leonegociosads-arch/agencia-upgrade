/**
 * Coreografia da intro (Seção 6) como timeline GSAP NOMEADA e PAUSADA: o motor nunca dá `play()` —
 * a cada quadro faz `timeline.time(t)` com o relógio da Hero (`performance.now()` desde o 1º quadro).
 * Assim remount, resize e retorno de rolagem só reposicionam a agulha (sem reiniciar, sem flash).
 *
 * Rótulos: dormant · transmit · converge · activate · operate. Sub-timelines: intro.traces,
 * intro.logo, intro.contour, intro.name. Pulsos NÃO são tweens: a timeline só agenda lançamentos
 * (calculados de trás para frente a partir da chegada desejada).
 */

import gsap from "gsap";
import { HERO_CORE_CONFIG, pick, type DeviceClass } from "../config/heroCoreConfig";
import type { CircuitSet, CircuitTrace, Edge } from "../circuits/generateCircuits";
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
  /** Onda de ativação numa alimentadora, com velocidade calculada para chegar no horário. */
  wave(trace: CircuitTrace, speedFactor: number): void;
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
  master.addLabel("dormant", 0).addLabel("transmit", 0.5).addLabel("converge", 1.5).addLabel("activate", TL.waveLaunch).addLabel("operate", TL.operationStart);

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

  // ---- pulsos da 1ª transmissão (lançamento de trás para frente) ----
  const portsWanted = pick(TL.firstPulses.ports, device);
  const thinSpeed = pick(C.pulse.thin.speed, device);
  portsWanted.forEach((portId, i) => {
    const trace = set.feeders.find((f) => f.port?.id === portId);
    if (!trace) return;
    const arrival = TL.firstPulses.arrivals[i];
    let factor = TL.firstPulses.speedFactor;
    const earliest = (drawStart.get(trace.id) ?? TL.feederDraw.start) + 0.05;
    let launch = arrival - trace.path.length / (thinSpeed * factor);
    if (launch < earliest) {
      // trilha longa: acelera para não passar à frente do desenho e chegar no horário
      factor = trace.path.length / ((arrival - earliest) * thinSpeed);
      launch = earliest;
    }
    master.call(() => hooks.firstPulse(trace, factor), [], launch);
  });

  // ---- onda de ativação: lançada em 2,40 s, chegando por lado ----
  const waveSpeed = pick(C.pulse.wave.speed, device);
  for (const f of set.feeders) {
    const side: Edge = f.side;
    const arrival = TL.waveArrivals[side];
    const minFactor = 1;
    const factor = Math.max(minFactor, f.path.length / ((arrival - TL.waveLaunch) * waveSpeed));
    const launch = arrival - f.path.length / (waveSpeed * factor);
    master.call(() => hooks.wave(f, factor), [], launch);
  }

  master.addLabel("end", TL.end);
  // garante a duração até o fim da intro
  master.set({}, {}, TL.end);
  return { timeline: master, params, draw };
}
