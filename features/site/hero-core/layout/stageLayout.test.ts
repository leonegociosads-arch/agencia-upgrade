import { describe, expect, it } from "vitest";
import { UPGRADE_LOGO_FRAME } from "../brand/upgradeLogoPaths";
import { computeStageLayout, NAME_CAP_FRACTION } from "./stageLayout";

const layout = (vw: number, vh: number, stageH: number, pose: "3d" | "flat" = "3d") =>
  computeStageLayout({ stageW: vw, stageH, viewportW: vw, viewportH: vh, pose });

describe("stageLayout — Seção 1 da direção de arte", () => {
  it.each([
    // passo P da v3 (grade mais fina: conjunto/26 no desktop, /28 no celular — 27/11/2026)
    [1920, 1080, 1012, 465, 18],
    [1440, 900, 832, 384, 14],
    [1366, 768, 700, 322, 12],
    [1280, 720, 652, 300, 12],
    [390, 844, 768, 322, 12],
    [360, 800, 724, 298, 10],
  ])("%ix%i: conjunto ≈ tabela 1.2 e passo P (v3)", (vw, vh, stageH, expectedH, expectedP) => {
    const L = layout(vw, vh, stageH);
    expect(Math.abs(L.lockupH - expectedH)).toBeLessThanOrEqual(2);
    expect(L.pitch).toBe(expectedP);
    expect(L.centerX).toBe(vw / 2);
    expect(L.lockupBox.y0).toBeGreaterThanOrEqual(Math.max(0.1 * stageH, vw >= 900 ? 56 : 48) - 0.5);
  });

  it("paisagem baixa: nome nunca abaixo de 22 px e a logo inteira dentro do palco", () => {
    const L = layout(844, 390, 314);
    expect(L.lockupH * NAME_CAP_FRACTION).toBeGreaterThanOrEqual(22 - 1e-6);
    expect(L.lockupBox.y0).toBeGreaterThanOrEqual(0);
    expect(L.lockupBox.y1).toBeLessThanOrEqual(314);
    expect(L.indicatorVisible).toBe(false);
  });

  it("projeção: altura projetada do conjunto = lockupH; centro no centro óptico", () => {
    const L = layout(1440, 900, 832, "flat");
    const b = UPGRADE_LOGO_FRAME.logoBounds;
    const top = L.project(UPGRADE_LOGO_FRAME.logoCenter[0], b.minY);
    const bottom = L.project(UPGRADE_LOGO_FRAME.logoCenter[0], b.maxY);
    expect(bottom[1] - top[1]).toBeCloseTo(L.lockupH, 6);
    const c = L.project(...UPGRADE_LOGO_FRAME.logoCenter);
    expect(c[0]).toBeCloseTo(720, 6);
    expect(c[1]).toBeCloseTo(0.47 * 832, 6);
  });

  it("pose 3D desloca pouco (≤ 1,5 % da altura) em relação à plana — portas continuam na borda", () => {
    const flat = layout(1440, 900, 832, "flat");
    const pose = layout(1440, 900, 832, "3d");
    const b = UPGRADE_LOGO_FRAME.logoBounds;
    for (const [x, y] of [
      [b.minX, b.minY],
      [b.maxX, b.maxY],
      [b.maxX, b.minY],
    ] as const) {
      const a = flat.project(x, y);
      const p = pose.project(x, y);
      expect(Math.hypot(a[0] - p[0], a[1] - p[1])).toBeLessThan(0.015 * flat.lockupH);
    }
  });
});
