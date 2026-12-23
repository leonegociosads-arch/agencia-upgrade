import { describe, expect, it } from "vitest";
import { cardAt, nearestPositionOf, planSpin, releaseVelocity, rouletteEase } from "./rouletteSpin";

describe("planSpin", () => {
  it("gesto calmo passa exatamente uma carta, para os dois lados", () => {
    expect(planSpin({ start: 0, position: 0.3, velocity: 2, committed: true }).target).toBe(1);
    expect(planSpin({ start: 0, position: -0.3, velocity: -2, committed: true }).target).toBe(-1);
  });

  it("arrasto curto e lento volta para a carta atual", () => {
    expect(planSpin({ start: 2, position: 2.1, velocity: 0.2, committed: false }).target).toBe(2);
  });

  it("arrasto lento e longo para na carta mais próxima do dedo", () => {
    expect(planSpin({ start: 0, position: 2.2, velocity: 0, committed: true }).target).toBe(2);
  });

  it("quanto mais forte, mais cartas passam e mais tempo gira", () => {
    const medium = planSpin({ start: 0, position: 0.5, velocity: 9, committed: true });
    const strong = planSpin({ start: 0, position: 0.5, velocity: 19, committed: true });
    expect(medium.target).toBeGreaterThan(2);
    expect(strong.target).toBeGreaterThan(medium.target + 4);
    expect(strong.duration).toBeGreaterThan(medium.duration);
  });

  it("tem um teto: um gesto absurdo não gira sem fim", () => {
    const plan = planSpin({ start: 0, position: 0.5, velocity: 500, committed: true });
    expect(plan.target).toBeLessThanOrEqual(17);
    expect(plan.duration).toBeLessThanOrEqual(4.5);
  });

  it("vale o sentido em que o dedo soltou, sem voltar para trás", () => {
    const plan = planSpin({ start: 0, position: 0.6, velocity: -9, committed: true });
    expect(plan.target).toBeLessThan(0);
  });

  it("sempre para numa carta inteira", () => {
    for (let velocity = -30; velocity <= 30; velocity += 0.7) {
      expect(Number.isInteger(planSpin({ start: 0.4, position: 0.8, velocity, committed: true }).target)).toBe(true);
    }
  });
});

describe("releaseVelocity", () => {
  it("mede só os últimos instantes", () => {
    expect(releaseVelocity([{ x: 0, time: 0 }, { x: 100, time: 450 }, { x: 150, time: 500 }], 500)).toBe(1);
  });

  it("dedo parado antes de soltar não gira", () => {
    expect(releaseVelocity([{ x: 0, time: 0 }, { x: 200, time: 50 }], 400)).toBe(0);
  });
});

describe("apoio", () => {
  it("a desaceleração vai de 0 a 1 e perde ritmo", () => {
    expect(rouletteEase(0)).toBe(0);
    expect(rouletteEase(1)).toBeCloseTo(1);
    expect(rouletteEase(0.2)).toBeGreaterThan(rouletteEase(1) - rouletteEase(0.2));
  });

  it("dá a volta nos dois sentidos", () => {
    expect(cardAt(7, 5)).toBe(2);
    expect(cardAt(-1, 5)).toBe(4);
    expect(nearestPositionOf(4, 0, 5)).toBe(-1);
    expect(nearestPositionOf(1, 10, 5)).toBe(11);
  });
});
