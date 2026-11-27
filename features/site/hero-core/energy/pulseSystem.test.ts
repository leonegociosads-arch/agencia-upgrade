import { describe, expect, it } from "vitest";
import { computeStageLayout } from "../layout/stageLayout";
import { generateCircuits } from "../circuits/generateCircuits";
import { createRng } from "../circuits/prng";
import { HERO_CORE_CONFIG } from "../config/heroCoreConfig";
import { PulseSystem, poolCapacity, type ArrivalEvent } from "./pulseSystem";
import { LogoEnergy, pulseIntensity } from "./logoEnergy";

const layout = computeStageLayout({ stageW: 1440, stageH: 832, viewportW: 1440, viewportH: 900, pose: "3d" });
const set = generateCircuits(layout);
const LIM = HERO_CORE_CONFIG.pulse.limits.desktop;

/** Roda a emissão por `seconds` e devolve os instantes de cada emissão (com a borda de origem). */
function simulate(seconds: number, seed = 7, dt = 1 / 60) {
  const arrivals: ArrivalEvent[] = [];
  const arrivalTimes: number[] = [];
  let now = 0;
  const sys = new PulseSystem({ device: "desktop", maxConcurrent: LIM.max, ratePerS: LIM.rate, quality: "high" }, createRng(seed), (e) => {
    arrivals.push(e);
    arrivalTimes.push(now);
  });
  sys.setCircuits(set);
  sys.rateFactor = 1;
  sys.ambientEnabled = true;
  const emissions: Array<{ t: number; side: string; trace: string }> = [];
  let maxActive = 0;
  let maxInTransit = 0;
  let emptyFrames = 0;
  let frames = 0;
  for (let t = 0; t < seconds; t += dt) {
    now = t;
    const before = sys.emitted;
    sys.emit(t);
    if (sys.emitted > before) {
      let last: { side: string; trace: string } | null = null;
      sys.pool.forEachActive((p) => {
        if (p.s === 0 && p.trace) last = { side: p.trace.side, trace: p.trace.id };
      });
      if (last) emissions.push({ t, ...(last as { side: string; trace: string }) });
    }
    sys.update(dt);
    maxActive = Math.max(maxActive, sys.pool.activeCount);
    let inTransit = 0;
    sys.pool.forEachActive((p) => {
      if (!p.arrived) inTransit++;
    });
    maxInTransit = Math.max(maxInTransit, inTransit);
    if (t > 3) {
      frames++;
      if (sys.pool.activeCount === 0) emptyFrames++;
    }
  }
  return { sys, arrivals, arrivalTimes, emissions, maxActive, maxInTransit, emptyShare: emptyFrames / Math.max(1, frames) };
}

describe("PulseSystem — emissão aleatória e contínua (P0.3)", () => {
  it("5 minutos: nunca passa do máximo, pool fixo, taxa ≈ a configurada, chegadas contínuas", () => {
    const { sys, arrivals, arrivalTimes, maxActive, maxInTransit, emptyShare } = simulate(300);
    // o máximo vale para feixes A CAMINHO; os que já chegaram ficam no pool só enquanto o rastro se apaga
    expect(maxInTransit).toBeLessThanOrEqual(LIM.max);
    expect(maxActive).toBeLessThanOrEqual(poolCapacity(LIM.max));
    expect(sys.pool.allocated).toBe(poolCapacity(LIM.max));
    const rate = sys.emitted / 300;
    expect(rate).toBeGreaterThan(LIM.rate * 0.6);
    expect(rate).toBeLessThanOrEqual(LIM.rate * 1.15);
    expect(arrivals.length).toBeGreaterThan(300 * LIM.rate * 0.4);
    expect(arrivals.every((a) => a.trace.kind === "feeder" && !!a.trace.port)).toBe(true);
    // a logo é alimentada continuamente: quase nunca um quadro sem pulso na tela (antes havia
    // trechos de ~1 s vazios) e nenhuma janela de 2,5 s sem chegada
    expect(emptyShare).toBeLessThan(0.01);
    const after = arrivalTimes.filter((t) => t > 3);
    for (let i = 1; i < after.length; i++) expect(after[i] - after[i - 1]).toBeLessThan(2.5);
  });

  it("sem lote: ≥ 90 ms entre duas emissões quaisquer", () => {
    const { emissions } = simulate(120, 11);
    for (let i = 1; i < emissions.length; i++) expect(emissions[i].t - emissions[i - 1].t).toBeGreaterThanOrEqual(HERO_CORE_CONFIG.pulse.minSpacingMs / 1000 - 1e-9);
  });

  it("aleatório e de todos os lados: intervalos irregulares, cada borda recebe, nenhuma domina", () => {
    const { sys, emissions } = simulate(180, 5);
    const gaps = emissions.slice(1).map((e, i) => e.t - emissions[i].t);
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    const sd = Math.sqrt(gaps.reduce((a, b) => a + (b - mean) ** 2, 0) / gaps.length);
    // processo periódico teria CV ≈ 0; o de Poisson, ≈ 1
    expect(sd / mean).toBeGreaterThan(0.45);
    const sides = Object.entries(sys.emittedBySide).filter(([, n]) => n > 0);
    expect(sides.length).toBeGreaterThanOrEqual(3);
    for (const [, n] of sides) expect(n / sys.emitted).toBeLessThan(0.5);
    // muitas trilhas diferentes (não um pequeno grupo repetindo)
    expect(new Set(emissions.map((e) => e.trace)).size).toBeGreaterThan(set.feeders.length * 0.8);
  });

  it("limites: ≤ 35 % por borda, 3 s por trilha, 700 ms entre chegadas na mesma porta", () => {
    const perSideMax = Math.ceil(LIM.max * HERO_CORE_CONFIG.pulse.maxEdgeShare);
    const sys = new PulseSystem({ device: "desktop", maxConcurrent: LIM.max, ratePerS: LIM.rate * 1.5, quality: "high" }, createRng(3), () => {});
    sys.setCircuits(set);
    sys.rateFactor = 1;
    sys.ambientEnabled = true;
    const lastLaunch = new Map<string, number>();
    const dt = 1 / 120;
    for (let t = 0; t < 120; t += dt) {
      sys.emit(t);
      sys.pool.forEachActive((p) => {
        if (p.s !== 0 || !p.trace) return;
        const prev = lastLaunch.get(p.trace.id);
        if (prev !== undefined && prev !== t) expect(t - prev).toBeGreaterThanOrEqual(HERO_CORE_CONFIG.pulse.trailCooldownS - 1e-6);
        lastLaunch.set(p.trace.id, t);
      });
      sys.update(dt);
      const sides = new Map<string, number>();
      sys.pool.forEachActive((p) => sides.set(p.trace!.side, (sides.get(p.trace!.side) ?? 0) + 1));
      for (const n of sides.values()) expect(n).toBeLessThanOrEqual(perSideMax);
    }
  });

  it("equilíbrio entre bordas mesmo com alimentadoras concentradas (1440, 15 à direita × 2 à esquerda)", () => {
    const lay = computeStageLayout({ stageW: 1440, stageH: 831, viewportW: 1440, viewportH: 900, pose: "3d" });
    const s2 = generateCircuits(lay);
    const sys = new PulseSystem({ device: "desktop", maxConcurrent: LIM.max, ratePerS: LIM.rate, quality: "high" }, createRng(21), () => {});
    sys.setCircuits(s2);
    sys.rateFactor = 1;
    sys.ambientEnabled = true;
    const before = { ...sys.emittedBySide };
    for (let t = 0; t < 300; t += 1 / 60) {
      sys.emit(t);
      sys.update(1 / 60);
    }
    const counts = Object.entries(sys.emittedBySide).map(([k, v]) => v - before[k as keyof typeof before]);
    const total = counts.reduce((a, b) => a + b, 0);
    for (const c of counts) {
      expect(c / total).toBeGreaterThan(0.12);
      expect(c / total).toBeLessThan(0.42);
    }
  });

  it("qualidade reduzida: sem pulsos secundários", () => {
    const sys = new PulseSystem({ device: "desktop", maxConcurrent: 8, ratePerS: 1.2, quality: "reduced" }, createRng(1), () => {});
    sys.setCircuits(set);
    sys.rateFactor = 1;
    sys.ambientEnabled = true;
    let secondary = 0;
    for (let t = 0; t < 120; t += 1 / 30) {
      sys.emit(t);
      sys.update(1 / 30);
      sys.pool.forEachActive((p) => {
        if (p.type === "secondary") secondary++;
      });
    }
    expect(secondary).toBe(0);
  });
});

describe("LogoEnergy — contornos (P0.4)", () => {
  const ports = set.feeders.map((f) => f.port!);
  const greenPort = ports.find((p) => p.kind === "green")!;
  const whitePort = ports.find((p) => p.kind === "white")!;

  it("a cunha petróleo nunca acende e a luz nasce para os dois lados", () => {
    const e = new LogoEnergy(createRng(2));
    e.pxPerRef = 383 / 817.574;
    e.registerPorts(ports);
    e.arrive(whitePort.id, 0);
    const active = e.pulses.filter((p) => p.active);
    expect(active.length).toBe(2);
    expect(new Set(active.map((p) => p.dir))).toEqual(new Set([1, -1]));
    const body = e.contours.findIndex((c) => c.id === "symbol-body-outline");
    expect(e.contours[body].kinds.includes("petrol")).toBe(true);
  });

  it("toda chegada reage (ponto quente + lampejo local); a luz longa só a cada 4–7 s", () => {
    const e = new LogoEnergy(createRng(9));
    e.pxPerRef = 383 / 817.574;
    e.registerPorts(ports);
    const contour = (id: string) => e.contours.find((c) => c.id === id)!;
    let traveling = 0;
    let local = 0;
    // 3 chegadas/s durante 20 s, alternando portas
    for (let k = 0; k < 60; k++) {
      const t = k / 3;
      const port = k % 2 ? greenPort : whitePort;
      e.update(t);
      const before = e.pulses.filter((p) => p.active).map((p) => p.start);
      e.arrive(port.id, t);
      const born = e.pulses.filter((p) => p.active && p.start === t && !before.includes(p.start));
      expect(born.length).toBeGreaterThan(0); // nunca recusa a reação
      if (born.some((p) => p.maxTravel > 0.2 * contour(port.contourId).length)) traveling++;
      else local++;
      expect(e.ports.get(port.id)!.spike).toBe(1);
    }
    expect(local).toBeGreaterThan(traveling * 3);
    expect(traveling).toBeGreaterThanOrEqual(2);
    expect(traveling).toBeLessThanOrEqual(Math.ceil(20 / HERO_CORE_CONFIG.contour.travelEveryS[0]) + 1);
  });

  it("fração acesa limitada (≤ 30 % em operação) mesmo com muitas chegadas", () => {
    const e = new LogoEnergy(createRng(5));
    e.pxPerRef = 383 / 817.574;
    e.registerPorts(ports);
    for (const p of ports) e.arrive(p.id, 0.01);
    expect(e.litFraction(0.2)).toBeLessThanOrEqual(HERO_CORE_CONFIG.contour.maxLitFraction.operation + 0.02);
  });

  it("perfil: zero à frente, frente que SOBE suave (sem borda dura), corpo forte, rastro decaindo", () => {
    const p = { active: true, contour: 0, s0: 100, dir: 1 as const, start: 0, speed: 600, length: 60, maxTravel: 900, peak: 2, tone: 1, group: "g" };
    const at = (s: number) => pulseIntensity(p, s, 0.5, 2160, 0.38, 0.25);
    const head = 100 + 300;
    expect(at(head + 20)).toBe(0);
    expect(at(head - 1)).toBeLessThan(0.5); // frente suave
    expect(at(head - 30)).toBeGreaterThan(1.2); // corpo
    expect(at(head - 200)).toBeLessThan(at(head - 70));
  });
});
