/**
 * Fallback sem WebGL (Seção 7.2): contorno energizado e pontos quentes em Canvas 2D sobre o SVG da
 * logo, com o MESMO modelo de energia (`LogoEnergy`) do shader. Brilho = sprite aditivo (no lugar do
 * bloom). Também serve à versão reduced motion sem WebGL (um quadro só).
 */

import { HERO_CORE_CONFIG, pick } from "../config/heroCoreConfig";
import type { LogoEnergy } from "../energy/logoEnergy";
import type { StageLayout } from "../layout/stageLayout";

const C = HERO_CORE_CONFIG;

export interface OverlayFrame {
  now: number;
  /** base do contorno (0 → 0,18) */
  contourBase: number;
  /** 0–1: pontos quentes visíveis (portas alimentadas) */
  portActivation: number;
  breathing: boolean;
  energy: number;
}

function glowSprite(r: number, g: number, b: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const x = c.getContext("2d")!;
  const grad = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${r},${g},${b},1)`);
  grad.addColorStop(0.2, `rgba(${r},${g},${b},0.5)`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},0.12)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = grad;
  x.fillRect(0, 0, 64, 64);
  return c;
}

export class LogoOverlay2D {
  private readonly ctx: CanvasRenderingContext2D;
  private layout: StageLayout | null = null;
  private dpr = 1;
  private ox = 0;
  private oy = 0;
  /** Contornos projetados em px do canvas (cache por layout). */
  private projected: Float32Array[] = [];
  private readonly spriteGreen = glowSprite(190, 255, 219);
  private readonly spriteWhite = glowSprite(233, 255, 242);

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly energy: LogoEnergy,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas 2d indisponível");
    this.ctx = ctx;
  }

  resize(layout: StageLayout, dpr: number) {
    this.layout = layout;
    this.dpr = dpr;
    const rig = layout.rig;
    this.ox = rig.canvasX;
    this.oy = rig.canvasY;
    this.canvas.width = Math.round(rig.canvasW * dpr);
    this.canvas.height = Math.round(rig.canvasH * dpr);
    this.canvas.style.width = `${rig.canvasW}px`;
    this.canvas.style.height = `${rig.canvasH}px`;
    this.canvas.style.left = `${rig.canvasX}px`;
    this.canvas.style.top = `${rig.canvasY}px`;
    this.projected = this.energy.contours.map((c) => {
      const out = new Float32Array(c.points.length);
      for (let i = 0; i < c.points.length; i += 2) {
        const [x, y] = layout.project(c.points[i], c.points[i + 1]);
        out[i] = x - this.ox;
        out[i + 1] = y - this.oy;
      }
      return out;
    });
  }

  clear() {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  draw(f: OverlayFrame) {
    const L = this.layout;
    if (!L) return;
    const ctx = this.ctx;
    this.clear();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    const width = pick(C.contour.widthPx, L.device);
    const contours = this.energy.contours;
    for (let ci = 0; ci < contours.length; ci++) {
      const c = contours[ci];
      if (c.isName) continue;
      const pts = this.projected[ci];
      const n = c.kinds.length;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        if (!c.closed && j === 0) break;
        const kind = c.kinds[i];
        if (kind === "petrol") continue;
        const lit = this.energy.intensityAt(ci, c.cumulative[i], f.now);
        const v = Math.min(2.2, f.contourBase + lit) * f.energy;
        if (v < 0.02) continue;
        const a = Math.min(1, v * 0.85);
        // Perna branca: luz quase branca; peças verdes: cabeça clara → verde.
        const color = kind === "white" ? `rgba(233,255,242,${(a * 0.8).toFixed(3)})` : lit > 0.5 ? `rgba(190,255,219,${a.toFixed(3)})` : `rgba(0,245,116,${(a * 0.9).toFixed(3)})`;
        ctx.strokeStyle = color;
        ctx.lineWidth = width + (lit > 0.3 ? Math.min(2, lit) : 0);
        ctx.beginPath();
        ctx.moveTo(pts[i * 2], pts[i * 2 + 1]);
        ctx.lineTo(pts[j * 2], pts[j * 2 + 1]);
        ctx.stroke();
      }
    }
    // Pontos quentes das portas
    const core = pick(C.arrival.hotCorePx, L.device);
    const glow = pick(C.arrival.hotGlowPx, L.device);
    for (const hot of this.energy.ports.values()) {
      const v = this.energy.hotIntensity(hot, f.now, f.portActivation, f.breathing);
      if (v < 0.02) continue;
      const [x, y] = L.project(hot.port.x, hot.port.y);
      const px = x - this.ox;
      const py = y - this.oy;
      const sprite = hot.port.kind === "white" || hot.port.kind === "name" ? this.spriteWhite : this.spriteGreen;
      ctx.globalAlpha = Math.min(1, v * 0.55);
      ctx.drawImage(sprite, px - glow / 2, py - glow / 2, glow, glow);
      const coreA = Math.min(1, v) * Math.max(0, Math.min(1, (v - 0.32) / 0.58));
      if (coreA > 0.01) {
        ctx.globalAlpha = coreA;
        ctx.drawImage(sprite, px - core / 2, py - core / 2, core, core);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}
