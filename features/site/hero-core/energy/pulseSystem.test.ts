import { describe, expect, it } from "vitest";
import { computeStageLayout } from "../layout/stageLayout";
import { generateCircuits } from "../circuits/generateCircuits";
import { createRng } from "../circuits/prng";
import { HERO_CORE_CONFIG } from "../config/heroCoreConfig";
import { PulseSystem, type ArrivalEvent } from "./pulseSystem";
import { LogoEnergy, pulseIntensity } from "./logoEnergy";

const layout = computeStageLayout({ stageW: 1440, stageH: 832, viewportW: 1440, viewportH: 900, pose: "3d" });
const set = generateCircuits(layout);

describe("PulseSystem — operação contínua", () => {
  it("5 minutos simulados: nunca passa do máximo, não aloca mais objetos, taxa ≈ a configurada", () => {
    const arrivals: ArrivalEvent[] = [];
    const sys = new PulseSystem({ device: "desktop", maxConcurrent: 14, ratePerS: 1.8, quality: "high" }, createRng(7), (e) => arrivals.push(e));
    sys.setCircuits(set);
    sys.rateFactor = 1;
    sys.ambientEnabled = true;
    const dt = 1 / 60;
    let maxActive = 0;
    const perSideMax = Math.ceil(14 * HERO_CORE_CONFIG.pulse.maxEdgeShare);
    for (let t = 0; t < 300; t += dt) {
      sys.emit(t);
      sys.update(dt, t);
      maxActive = Math.max(maxActive, sys.pool.activeCount);
      const sides = new Map<string, number>();
      sys.pool.forEachActive((p) => sides.set(p.trace!.side, (sides.get(p.trace!.side) ?? 0) + 1));
      for (const n of sides.values()) expect(n).toBeLessThanOrEqual(perSideMax);
    }
    expect(maxActive).toBeLessThanOrEqual(14);
    expect(sys.pool.allocated).toBe(14);
    // Poisson com rejeições (cooldowns/limites): emite menos que a taxa nominal, mas na mesma ordem
    expect(sys.emitted / 300).toBeGreaterThan(0.8);
    expect(sys.emitted / 300).toBeLessThanOrEqual(1.8 * 1.15);
    expect(arrivals.length).toBeGreaterThan(50);
    expect(arrivals.every((a) => a.trace.kind === "feeder" && !!a.trace.port)).toBe(true);
  });

  it("respeita o intervalo mínimo de 700 ms entre chegadas na mesma porta", () => {
    const times = new Map<string, number[]>();
    let now = 0;
    const sys = new PulseSystem({ device: "desktop", maxConcurrent: 14, ratePerS: 2.2, quality: "high" }, createRng(3), (e) => {
      const id = e.trace.port!.id;
      times.set(id, [...(times.get(id) ?? []), now]);
    });
    sys.setCircuits(set);
    sys.rateFactor = 1;
    const dt = 1 / 120;
    for (now = 0; now < 120; now += dt) {
      sys.emit(now);
      sys.update(dt, now);
    }
    for (const list of times.values()) for (let i = 1; i < list.length; i++) expect(list[i] - list[i - 1]).toBeGreaterThanOrEqual(0.7 - 0.05);
  });

  it("qualidade reduzida: sem pulsos secundários", () => {
    const sys = new PulseSystem({ device: "desktop", maxConcurrent: 5, ratePerS: 0.6, quality: "reduced" }, createRng(1), () => {});
    sys.setCircuits(set);
    sys.rateFactor = 1;
    sys.ambientEnabled = true;
    let secondary = 0;
    for (let t = 0; t < 120; t += 1 / 30) {
      sys.emit(t);
      sys.update(1 / 30, t);
      sys.pool.forEachActive((p) => {
        if (p.type === "secondary") secondary++;
      });
    }
    expect(secondary).toBe(0);
  });
});

describe("LogoEnergy — contornos", () => {
  it("a cunha petróleo nunca acende e o pulso nasce para os dois lados", () => {
    const e = new LogoEnergy(createRng(2));
    e.pxPerRef = 383 / 817.574;
    e.registerPorts(set.feeders.map((f) => f.port!));
    e.arrive("L-edge52", 0);
    const active = e.pulses.filter((p) => p.active);
    expect(active.length).toBe(2);
    expect(new Set(active.map((p) => p.dir))).toEqual(new Set([1, -1]));
    const body = e.contours.findIndex((c) => c.id === "symbol-body-outline");
    expect(e.contours[body].kinds.includes("petrol")).toBe(true);
  });

  it("em operação, no máximo 2 regiões com luz viajando e fração acesa limitada", () => {
    const e = new LogoEnergy(createRng(5));
    e.pxPerRef = 383 / 817.574;
    e.registerPorts(set.feeders.map((f) => f.port!));
    const ports = ["L-edge52", "R-edge364", "R-apex", "L-curve", "R-curve"] as const;
    ports.forEach((p) => e.arrive(p, 0.01));
    const groups = new Set(e.pulses.filter((p) => p.active).map((p) => p.group));
    expect(groups.size).toBeLessThanOrEqual(2);
    expect(e.litFraction(0.2)).toBeLessThanOrEqual(HERO_CORE_CONFIG.contour.maxLitFraction.operation);
  });

  it("intensidade: zero à frente da cabeça, máxima no corpo, decai no rastro", () => {
    const p = { active: true, contour: 0, s0: 100, dir: 1 as const, start: 0, speed: 600, length: 60, maxTravel: 900, peak: 2, tone: 1, group: "g" };
    const at = (s: number) => pulseIntensity(p, s, 0.5, 2160, 0.38, 0.25);
    const head = 100 + 300;
    expect(at(head + 20)).toBe(0);
    expect(at(head - 1)).toBeGreaterThan(1.9);
    expect(at(head - 200)).toBeLessThan(at(head - 70));
  });
});
