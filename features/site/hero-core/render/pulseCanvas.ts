/**
 * Canvas 2D dos pulsos (Seção 3): corpo em pedaços ao longo das amostras da trilha (cores/alfas do
 * * tipo), rastro que dissipa e rastro residual que acompanha o pulso (some quando ele passa). Brilho da cabeça =
 * sprite pré-renderizado desenhado em modo aditivo (`lighter`) — nenhum `shadowBlur`.
 */

import { HERO_CORE_CONFIG, pick, type DeviceClass } from "../config/heroCoreConfig";
import type { Pulse, PulseSystem } from "../energy/pulseSystem";
import { pointAt, SAMPLE_STEP, type TracePath, type Vec } from "../circuits/tracePath";

const C = HERO_CORE_CONFIG;

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const HEAD = hex(C.pulse.colors.head);
const CORE = hex(C.pulse.colors.core);
const BODY = hex(C.pulse.colors.body);
const RESID = hex(C.trace.residualColor);

function rgba(c: RGB, a: number) {
  return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
}

/**
 * 1 antes da chegada; depois cai suave (smoothstep) até 0 quando `over` (quanto o pulso já passou do
 * fim da trilha) alcança `span`.
 */
export function drainFactor(over: number, span: number): number {
  if (over <= 0) return 1;
  if (span <= 0 || over >= span) return 0;
  const x = 1 - over / span;
  return x * x * (3 - 2 * x);
}

function makeGlowSprite(color: RGB): HTMLCanvasElement {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, rgba(color, 1));
  grad.addColorStop(0.25, rgba(color, 0.45));
  grad.addColorStop(0.6, rgba(color, 0.1));
  grad.addColorStop(1, rgba(color, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

export class PulseCanvas {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly glowHead: HTMLCanvasElement;
  private readonly glowCore: HTMLCanvasElement;
  private dpr = 1;
  private w = 0;
  private h = 0;
  private device: DeviceClass = "desktop";
  private pitch = 24;
  /**
   * Fora do desktop os degradês do corpo/rastro são desenhados em pedaços 2× maiores (metade dos
   * `stroke()` por pulso — o custo dominante medido no celular); na tela pequena a diferença não se vê.
   */
  private chunkScale = 1;
  private readonly tmp: Vec = [0, 0];
  private readonly tmp2: Vec = [0, 0];
  /** Pulsos desenhados no último quadro (diagnóstico). */
  drawn = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("canvas 2d indisponível");
    this.ctx = ctx;
    this.glowHead = makeGlowSprite(HEAD);
    this.glowCore = makeGlowSprite(CORE);
  }

  resize(width: number, height: number, dpr: number, device: DeviceClass, pitch: number) {
    this.w = width;
    this.h = height;
    this.dpr = dpr;
    this.device = device;
    this.pitch = pitch;
    this.chunkScale = device === "desktop" ? 1 : 2;
    this.canvas.width = Math.max(1, Math.round(width * dpr));
    this.canvas.height = Math.max(1, Math.round(height * dpr));
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
  }

  clear() {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /** `energy` = respiração global (0,92–1,0) aplicada à intensidade dos pulsos. */
  draw(system: PulseSystem, now: number, energy: number) {
    const ctx = this.ctx;
    this.clear();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.lineCap = "butt";
    ctx.lineJoin = "round";
    this.drawn = 0;
    // 1) Pulsos
    const bw = pick(C.pulse.bodyWidthPx, this.device);
    system.pool.forEachActive((p) => {
      if (!p.trace) return;
      this.drawPulse(p, p.trace.path, energy, bw);
      this.drawn++;
    });
    // 2) Cabeças com brilho aditivo
    ctx.globalCompositeOperation = "lighter";
    system.pool.forEachActive((p) => {
      if (!p.trace) return;
      this.drawHead(p, p.trace.path, energy);
    });
    ctx.globalCompositeOperation = "source-over";
  }

  private drawPulse(p: Pulse, path: TracePath, energy: number, bw: number) {
    const L = path.length;
    // A cabeça NÃO fica presa no fim da trilha (dono, 27/11): o corpo continua andando e "escoa" para
    // dentro da logo — `gradientRun` corta o que passou do fim —, enquanto a intensidade cai aos poucos
    // até zerar quando o rastro inteiro entrou. Antes o corpo parava cheio na ponta e sumia de uma vez.
    const head = p.s;
    const residDur = C.trace.residualDurationMs / 1000;
    const trail = p.type === "secondary" ? p.trail : Math.max(p.trail, p.speed * residDur);
    const e = energy * Math.min(1.25, p.boost) * drainFactor(p.s - L, p.length + trail);
    if (e <= 0) return;
    if (p.type === "secondary") {
      const spec = C.pulse.secondary;
      this.gradientRun(path, head, p.length, (k) => rgba(BODY, spec.alpha * e * (1 - 0.5 * k)), bw, 6 * this.chunkScale);
      this.gradientRun(path, head - p.length, p.trail, (k) => rgba(BODY, spec.alpha * 0.6 * e * (1 - k)), bw, 10 * this.chunkScale);
      return;
    }
    const spec = p.type === "thin" ? C.pulse.thin : p.type === "long" ? C.pulse.long : C.pulse.data;
    // corpo: núcleo → corpo
    this.gradientRun(path, head, p.length, (k) => rgba(mix(CORE, BODY, k), spec.bodyAlpha * e * (1 - 0.35 * k)), bw, 4 * this.chunkScale);
    // rastro: max(rastro do tipo, residual α·(1 − Δt/duração)^curva) — some suave até zero no fim
    if (trail > 0) {
      this.gradientRun(
        path,
        head - p.length,
        trail,
        (k) => {
          const d = k * trail;
          const own = p.trail > 0 ? spec.trailAlpha * Math.max(0, 1 - d / p.trail) : 0;
          const x = Math.min(1, d / p.speed / residDur);
          const resid = C.trace.residualAlpha * Math.pow(1 - x, C.trace.residualCurve);
          return own >= resid ? rgba(BODY, own * e) : rgba(RESID, resid * e);
        },
        bw,
        // ~40 degraus no rastro inteiro (o rastro mais longo não multiplica os `stroke()`)
        Math.max(8, trail / 40) * this.chunkScale,
      );
    }
  }

  private drawHead(p: Pulse, path: TracePath, energy: number) {
    if (p.type === "secondary") return;
    const L = path.length;
    // Depois da chegada o brilho da cabeça se apaga aos poucos no ponto de contato (sem corte seco).
    const fadeDist = C.pulse.arrivalFadePitches * this.pitch;
    const fade = drainFactor(p.s - L, fadeDist);
    if (fade <= 0) return;
    const ctx = this.ctx;
    const pos = pointAt(path, Math.min(p.s, L), this.tmp);
    const spec = p.type === "thin" ? C.pulse.thin : p.type === "long" ? C.pulse.long : C.pulse.data;
    // Nos últimos 2 × P a cabeça encolhe para 70 % (a chegada é da logo, não do pulso).
    const approach = L - p.s < C.pulse.approachShrinkDistance * this.pitch ? C.pulse.approachShrink : 1;
    const size = pick(spec.glowPx, this.device) * approach;
    ctx.globalAlpha = Math.min(1, spec.glowAlpha * energy * Math.min(1.25, p.boost) * fade);
    ctx.drawImage(p.type === "long" ? this.glowCore : this.glowHead, pos[0] - size / 2, pos[1] - size / 2, size, size);
    ctx.globalAlpha = 1;
    // núcleo da cabeça
    const head = p.type === "data" ? hex(C.pulse.colors.peak) : HEAD;
    const ha = p.type === "long" ? C.pulse.long.headAlpha : 1;
    const back = pointAt(path, Math.max(0, Math.min(p.s, L) - (p.type === "data" ? 2 : 4)), this.tmp2);
    ctx.strokeStyle = rgba(head, ha * energy * fade);
    ctx.lineWidth = p.type === "data" ? 2 : pick(C.pulse.bodyWidthPx, this.device) + 0.25;
    ctx.beginPath();
    ctx.moveTo(back[0], back[1]);
    ctx.lineTo(pos[0], pos[1]);
    ctx.stroke();
  }

  /** Desenha [end − length, end] em pedaços; `color(k)` com k = 0 na ponta da frente → 1 no fim. */
  private gradientRun(path: TracePath, end: number, length: number, color: (k: number) => string, width: number, chunk: number) {
    if (length <= 0) return;
    const a = Math.max(0, end - length);
    const b = Math.min(path.length, end);
    if (b <= a) return;
    const n = Math.max(1, Math.ceil((b - a) / chunk));
    for (let i = 0; i < n; i++) {
      const s1 = b - ((b - a) * i) / n;
      const s0 = b - ((b - a) * (i + 1)) / n;
      const k = (end - (s0 + s1) / 2) / length;
      this.stroke(path, s0, s1, color(Math.min(1, Math.max(0, k))), width);
    }
  }

  private stroke(path: TracePath, s0: number, s1: number, style: string, width: number) {
    const ctx = this.ctx;
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    const p0 = pointAt(path, s0, this.tmp);
    ctx.moveTo(p0[0], p0[1]);
    for (let k = Math.ceil(s0 / SAMPLE_STEP); k * SAMPLE_STEP < s1; k++) ctx.lineTo(path.samples[k * 2], path.samples[k * 2 + 1]);
    const p1 = pointAt(path, s1, this.tmp);
    ctx.lineTo(p1[0], p1[1]);
    ctx.stroke();
  }

  get size() {
    return { w: this.w, h: this.h };
  }
}
