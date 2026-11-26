/**
 * Motor da Hero UPGRADE CORE: integra circuitos (SVG), pulsos (Canvas 2D), logo 3D (WebGL, import
 * dinâmico) ou fallback vetorial, sob UM relógio (`gsap.ticker`) e UMA coreografia (timeline GSAP).
 *
 * Fora do React: o componente só cria/destrói o motor; nada re-renderiza por quadro.
 * Estado persistente vive em `heroCoreStore` (memória de módulo). O motor é descartável: um remount
 * cria outro motor que lê o mesmo relógio e continua do ponto certo.
 */

import gsap from "gsap";
import { HERO_CORE_CONFIG, initialQuality, pick, resolvePulseLimits, type QualityLevel } from "../config/heroCoreConfig";
import { computeStageLayout, type StageLayout } from "../layout/stageLayout";
import { generateCircuits, renewSecondary, type CircuitSet, type CircuitTrace, type Edge } from "../circuits/generateCircuits";
import { createRng, type Rng } from "../circuits/prng";
import { heroCoreStore } from "../state/heroCoreStore";
import { PulseSystem, type ArrivalEvent } from "../energy/pulseSystem";
import { LogoEnergy, regionKeyOf } from "../energy/logoEnergy";
import { TraceLayer } from "../render/traceLayer";
import { PulseCanvas } from "../render/pulseCanvas";
import { LogoOverlay2D } from "../render/logoOverlay2D";
import { buildIntroTimeline, energizedParams, dormantParams, type IntroBuild, type IntroParams } from "./introTimeline";
import { hasWebGL } from "@/features/design-system/webgl/webglSupport";
import type { LogoScene, LogoSceneFrame } from "../webgl/logoScene";

const C = HERO_CORE_CONFIG;

export interface HeroCoreElements {
  stage: HTMLElement;
  traces: SVGSVGElement;
  pulses: HTMLCanvasElement;
  overlay: HTMLCanvasElement;
  webglHost: HTMLElement;
  logoBox: HTMLElement;
  indicator: HTMLElement;
}

export interface HeroCoreEngineOptions {
  reducedMotion: boolean;
  /** Força o fallback sem WebGL. */
  forceFallback?: boolean;
  /** A animação CSS (JS atrasado) já energizou a logo: não repetir a intro a partir do escuro. */
  alreadyEnergized?: boolean;
}

/** Diagnóstico exposto em `window.__heroCore` (só leitura; usado nos testes de navegador). */
export interface HeroCoreDebug {
  phase: string;
  mode: string;
  quality: string | null;
  t: number | null;
  activePulses: number;
  poolAllocated: number;
  activeWaves: number;
  contourPulses: number;
  emitted: number;
  arrivals: number;
  frames: number;
  running: boolean;
  traces: number;
  renewals: number;
  fps: number;
}

type Mode = "webgl" | "fallback" | "pending";

export class HeroCoreEngine {
  private layout: StageLayout | null = null;
  private set: CircuitSet | null = null;
  private readonly rng: Rng = createRng(`runtime-${Math.floor(performance.now())}`);
  private readonly traceLayer: TraceLayer;
  private readonly pulseCanvas: PulseCanvas;
  private readonly overlay: LogoOverlay2D;
  private readonly energy: LogoEnergy;
  private pulses: PulseSystem | null = null;
  private intro: IntroBuild | null = null;
  private introDone = false;
  private params: IntroParams = dormantParams();
  private scene: LogoScene | null = null;
  private mode: Mode = "pending";
  private quality: QualityLevel;
  private destroyed = false;
  private running = false;
  private lastNow = 0;
  private lastT = 0;
  private frames = 0;
  private stageVisible = false;
  private docVisible = typeof document === "undefined" ? true : document.visibilityState !== "hidden";
  private readyAt = 0;
  private webglFirstFrame = false;
  private readonly cleanups: Array<() => void> = [];
  private nextWaveAt = 0;
  private nextBurstAt = 0;
  private nextRenewAt = 0;
  private lastWaveSide: Edge | null = null;
  private readonly renewLog: number[] = [];
  private renewal: { slot: string; oldId: string; phase: "out" | "in"; start: number; next?: CircuitTrace } | null = null;
  private readonly retracts = new Map<string, number>();
  private readonly drawOverride = new Map<string, number>();
  // qualidade adaptativa
  private winStart = 0;
  private winFrames = 0;
  private winTime = 0;
  private slowWindows = 0;
  private fps = 0;
  private scrolledAway = false;

  constructor(
    private readonly el: HeroCoreElements,
    private readonly opts: HeroCoreEngineOptions,
  ) {
    heroCoreStore.mounts++;
    heroCoreStore.markInitializing();
    this.traceLayer = new TraceLayer(el.traces);
    this.pulseCanvas = new PulseCanvas(el.pulses);
    this.energy = new LogoEnergy(this.rng);
    this.overlay = new LogoOverlay2D(el.overlay, this.energy);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const device = computeStageLayout({ stageW: vw, stageH: Math.max(300, vh - 68), viewportW: vw, viewportH: vh, pose: "flat" }).device;
    heroCoreStore.initQuality(initialQuality(device));
    if (device !== "desktop") heroCoreStore.capQuality("balanced");
    this.quality = heroCoreStore.getSnapshot().quality ?? initialQuality(device);
  }

  // ---------------------------------------------------------------------------------------------
  // Ciclo de vida
  // ---------------------------------------------------------------------------------------------

  start() {
    const wantWebGL = !this.opts.forceFallback && !heroCoreStore.webglFailed && hasWebGL();
    this.mode = wantWebGL ? "pending" : "fallback";
    this.relayout();
    this.observe();
    this.el.stage.dataset.engine = "on";
    if (wantWebGL) this.loadWebGL();
    else this.useFallback();
    this.readyAt = performance.now();
    if (this.opts.alreadyEnergized && !heroCoreStore.started) {
      heroCoreStore.startEnergized(performance.now());
      this.rebuildTimeline();
    }
    if (this.opts.reducedMotion) {
      heroCoreStore.startEnergized(performance.now());
      this.renderStatic();
    } else {
      this.setRunning();
    }
    (window as unknown as { __heroCore?: () => HeroCoreDebug }).__heroCore = () => this.debug();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stopTicker();
    this.cleanups.forEach((fn) => fn());
    this.cleanups.length = 0;
    this.intro?.timeline.kill();
    this.intro = null;
    this.pulses?.clear();
    this.energy.reset();
    this.scene?.dispose();
    this.scene = null;
    this.traceLayer.clear();
    this.pulseCanvas.clear();
    this.overlay.clear();
    delete this.el.stage.dataset.engine;
    const w = window as unknown as { __heroCore?: unknown };
    if (w.__heroCore) delete w.__heroCore;
  }

  // ---------------------------------------------------------------------------------------------
  // WebGL / fallback
  // ---------------------------------------------------------------------------------------------

  private async loadWebGL() {
    try {
      const mod = await import("../webgl/logoScene");
      if (this.destroyed || !this.layout) return;
      const scene = mod.createLogoScene(this.el.webglHost, this.layout, this.energy, this.quality, this.dpr());
      scene.onContextLost = () => this.failWebGL();
      this.scene = scene;
      this.mode = "webgl";
      heroCoreStore.setRenderMode("webgl");
      this.el.stage.dataset.mode = "webgl";
      // Os circuitos já foram gerados com a pose 3D (modo "pending" usa a mesma pose): nada muda.
      if (this.opts.reducedMotion) this.renderStatic();
    } catch {
      this.failWebGL();
    }
  }

  private failWebGL() {
    if (this.destroyed) return;
    heroCoreStore.webglFailed = true;
    this.scene?.dispose();
    this.scene = null;
    this.useFallback();
    this.relayout(true);
    if (this.opts.reducedMotion) this.renderStatic();
  }

  private useFallback() {
    this.mode = "fallback";
    heroCoreStore.setRenderMode("fallback");
    this.el.stage.dataset.mode = "fallback";
    this.webglFirstFrame = false;
    delete this.el.stage.dataset.webglReady;
  }

  // ---------------------------------------------------------------------------------------------
  // Layout / circuitos
  // ---------------------------------------------------------------------------------------------

  private dpr() {
    const device = this.layout?.device ?? "desktop";
    const caps = device === "desktop" ? C.quality.dprCap.desktop : C.quality.dprCap.mobile;
    return Math.min(window.devicePixelRatio || 1, caps[this.quality]);
  }

  /** Recalcula tudo para o tamanho atual sem reiniciar a ativação (Seção 1 / persistência). */
  private relayout(force = false) {
    const stage = this.el.stage;
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    if (!W || !H) return;
    // "pending" já usa a pose 3D: quando o WebGL chega, a geometria dos circuitos é a mesma.
    const pose = this.mode === "fallback" ? "flat" : "3d";
    if (!force && this.layout && this.layout.width === W && this.layout.height === H && this.layout.pose === pose) return;
    const layout = computeStageLayout({ stageW: W, stageH: H, viewportW: window.innerWidth, viewportH: window.innerHeight, pose });
    this.layout = layout;
    this.energy.pxPerRef = layout.lockupH / 817.574;
    this.energy.device = layout.device;
    this.energy.reducedQuality = this.quality === "reduced";
    const set = generateCircuits(layout, {
      traceFraction: this.quality === "reduced" ? C.quality.reducedTraceFraction : 1,
      renewals: heroCoreStore.renewals,
    });
    this.set = set;
    this.energy.registerPorts(set.feeders.map((f) => f.port!).filter(Boolean));
    this.traceLayer.build(set, layout);
    const dpr = this.dpr();
    this.pulseCanvas.resize(W, H, dpr, layout.device, layout.pitch);
    this.overlay.resize(layout, dpr);
    this.scene?.resize(layout, dpr);
    const limits = resolvePulseLimits(layout.device, layout.viewportW, this.quality);
    const pulseParams = { device: layout.device, maxConcurrent: limits.max, ratePerS: limits.rate, quality: this.quality };
    if (!this.pulses) {
      this.pulses = new PulseSystem(pulseParams, this.rng, (e) => this.onArrival(e));
    } else this.pulses.setParams(pulseParams);
    this.pulses.setCircuits(set);
    // Caixa da logo (fallback SVG) e variáveis do palco
    const box = layout.lockupBox;
    const s = this.el.logoBox.style;
    s.left = `${box.x0}px`;
    s.top = `${box.y0}px`;
    s.width = `${box.x1 - box.x0}px`;
    s.height = `${box.y1 - box.y0}px`;
    // Mesma pose da câmera 3D no vetor (CSS perspective = distância focal em px): na troca SVG → WebGL
    // as silhuetas coincidem e o fade não "dobra" a logo.
    const rig = layout.rig;
    s.transform =
      layout.pose === "3d" ? `perspective(${rig.focalPx.toFixed(1)}px) rotateX(${(-rig.rotationX * 180) / Math.PI}deg) rotateY(${(rig.rotationY * 180) / Math.PI}deg)` : "";
    stage.dataset.device = layout.device;
    this.el.indicator.hidden = !layout.indicatorVisible;
    // Timeline: reconstrói (comprimentos mudaram) e reposiciona a agulha em silêncio
    this.rebuildTimeline();
    if (!this.running) this.renderOnce();
  }

  private rebuildTimeline() {
    if (!this.set || !this.layout) return;
    this.intro?.timeline.kill();
    this.intro = null;
    const t = heroCoreStore.introTime(performance.now());
    if (this.opts.reducedMotion || (t !== null && t >= C.timeline.end)) {
      this.introDone = true;
      this.params = energizedParams();
      return;
    }
    this.introDone = false;
    const layout = this.layout;
    this.intro = buildIntroTimeline(this.set, layout.device, layout.pitch, createRng(`intro|${C.seed}`), {
      firstPulse: (trace, factor) => this.pulses?.launch(trace, "thin", this.lastT, { speedFactor: factor, force: true, boost: 1.15 }),
      wave: (trace, factor) => this.pulses?.launch(trace, "wave", this.lastT, { speedFactor: factor, boost: 1 }),
      ambient: () => {
        if (!this.pulses || !this.set) return;
        this.pulses.ambientEnabled = true;
        const f = this.set.feeders[Math.floor(this.rng.next() * this.set.feeders.length)];
        this.pulses.launch(f, "long", this.lastT, { force: true });
      },
      peak: (on) => {
        this.energy.peakWindow = on;
      },
      nameSweep: () => this.energy.startNameSweep(this.lastT),
    });
    this.params = this.intro.params;
    if (t !== null) this.intro.timeline.time(Math.min(t, C.timeline.end), true);
  }

  // ---------------------------------------------------------------------------------------------
  // Observadores
  // ---------------------------------------------------------------------------------------------

  private observe() {
    const ro = new ResizeObserver(() => this.relayout());
    ro.observe(this.el.stage);
    this.cleanups.push(() => ro.disconnect());

    const io = new IntersectionObserver(
      ([entry]) => {
        this.stageVisible = entry.isIntersecting;
        heroCoreStore.stageVisible = entry.isIntersecting;
        this.setRunning();
      },
      { rootMargin: "64px" },
    );
    io.observe(this.el.stage);
    this.cleanups.push(() => io.disconnect());

    const onVis = () => {
      const hidden = document.visibilityState === "hidden";
      this.docVisible = !hidden;
      heroCoreStore.setDocumentHidden(hidden, performance.now());
      this.setRunning();
    };
    document.addEventListener("visibilitychange", onVis);
    this.cleanups.push(() => document.removeEventListener("visibilitychange", onVis));

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        if (!this.scrolledAway && y > C.indicator.hideAfterScrollPx) this.scrolledAway = true;
        else if (this.scrolledAway && y < C.indicator.showBelowScrollPx) this.scrolledAway = false;
        this.el.indicator.dataset.away = this.scrolledAway ? "true" : "false";
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    this.cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    });
  }

  private setRunning() {
    if (this.destroyed || this.opts.reducedMotion) return;
    const shouldRun = this.stageVisible && this.docVisible;
    if (shouldRun && !this.running) {
      this.running = true;
      this.lastNow = 0;
      this.winStart = 0;
      gsap.ticker.add(this.tick);
    } else if (!shouldRun && this.running) this.stopTicker();
  }

  private stopTicker() {
    if (!this.running) return;
    this.running = false;
    gsap.ticker.remove(this.tick);
  }

  // ---------------------------------------------------------------------------------------------
  // Quadro
  // ---------------------------------------------------------------------------------------------

  private tick = () => {
    if (this.destroyed) return;
    const nowMs = performance.now();
    // A intro só começa quando o palco está visível e a logo pronta (WebGL ou fallback decidido).
    if (!heroCoreStore.started) {
      const waited = nowMs - this.readyAt;
      const ready = this.mode !== "pending" && (this.mode === "fallback" || this.webglFirstFrame || waited > C.quality.webglWaitMs);
      if (ready || waited > C.quality.webglWaitMs) heroCoreStore.startIntro(nowMs);
      else {
        this.renderFrame(0, 0);
        return;
      }
    }
    const t = heroCoreStore.introTime(nowMs) ?? 0;
    let dt = this.lastNow ? (nowMs - this.lastNow) / 1000 : 0;
    const gap = dt > 0.5;
    if (gap) {
      // voltou depois de pausa: pulsos em trânsito não "teleportam" — saem; a energia continua
      this.pulses?.clear();
      dt = 0;
    }
    dt = Math.min(dt, 0.1);
    this.lastNow = nowMs;
    heroCoreStore.advance(nowMs);
    this.advanceIntro(t, gap);
    this.lastT = t;
    this.operate(t, dt);
    this.renderFrame(t, dt);
    this.monitorQuality(nowMs, dt);
  };

  private advanceIntro(t: number, silent: boolean) {
    if (this.introDone || !this.intro) return;
    const tl = this.intro.timeline;
    const jump = silent || t - tl.time() > 0.25;
    tl.time(Math.min(t, C.timeline.end), jump);
    if (t >= C.timeline.end) {
      this.introDone = true;
      this.energy.peakWindow = false;
      if (this.pulses) this.pulses.ambientEnabled = true;
      this.params = energizedParams();
      tl.kill();
      this.intro = null;
    }
  }

  private operate(t: number, dt: number) {
    const pulses = this.pulses;
    const set = this.set;
    if (!pulses || !set) return;
    pulses.rateFactor = this.params.rateFactor;
    if (this.introDone) pulses.ambientEnabled = true;
    if (t >= C.timeline.ambientStart) pulses.emit(t);
    pulses.update(dt, t);
    this.energy.update(t);
    if (t < C.timeline.end) return;
    const op = C.operation;
    if (!this.nextWaveAt) this.nextWaveAt = t + this.rng.range(op.waveEveryS[0], op.waveEveryS[1]);
    if (!this.nextBurstAt) this.nextBurstAt = t + this.rng.range(op.dataBurstEveryS[0], op.dataBurstEveryS[1]);
    if (!this.nextRenewAt) this.nextRenewAt = t + this.rng.range(op.renewEveryS[0], op.renewEveryS[1]);
    if (t >= this.nextWaveAt) {
      this.nextWaveAt = t + this.rng.range(op.waveEveryS[0], op.waveEveryS[1]);
      const sides = (["left", "right", "top", "bottom"] as Edge[]).filter((s) => s !== this.lastWaveSide && set.feeders.some((f) => f.side === s));
      const side = sides[Math.floor(this.rng.next() * sides.length)];
      if (side) {
        this.lastWaveSide = side;
        // uma família (barramento, se houver) daquele lado
        const fam = set.feeders.filter((f) => f.side === side);
        const bus = fam.find((f) => f.busId)?.busId;
        for (const f of bus ? fam.filter((x) => x.busId === bus) : fam) pulses.launch(f, "wave", t);
      }
    }
    if (t >= this.nextBurstAt) {
      this.nextBurstAt = t + this.rng.range(op.dataBurstEveryS[0], op.dataBurstEveryS[1]);
      const n = this.rng.next() < 0.5 ? 1 : 2;
      const used = new Set<Edge>();
      for (let i = 0; i < n; i++) {
        const options = set.feeders.filter((f) => !used.has(f.side));
        const f = options[Math.floor(this.rng.next() * options.length)];
        if (f && pulses.launch(f, "data", t)) used.add(f.side);
      }
    }
    this.renew(t);
  }

  /** Renovação gradual de UMA trilha secundária inativa por vez (Seção 6.1). */
  private renew(t: number) {
    const set = this.set;
    const layout = this.layout;
    const pulses = this.pulses;
    if (!set || !layout || !pulses || this.quality === "reduced") return;
    const op = C.operation;
    if (this.renewal) {
      const r = this.renewal;
      const el = t - r.start;
      if (r.phase === "out") {
        const k = Math.min(1, el / (op.renewOutMs / 1000));
        this.retracts.set(r.oldId, k * k); // power1.in ≈ quadrático suave
        if (k >= 1) {
          this.retracts.delete(r.oldId);
          if (r.next) {
            const idx = set.traces.findIndex((x) => x.id === r.oldId);
            const traces = [...set.traces];
            traces[idx] = r.next;
            this.set = { ...set, traces, secondaries: traces.filter((x) => x.kind === "secondary") };
            this.traceLayer.replace(r.oldId, r.next);
            pulses.setCircuits(this.set);
            this.drawOverride.set(r.next.id, 0);
          }
          this.renewal = { ...r, phase: "in", start: t };
        }
      } else if (r.next) {
        const k = Math.min(1, el / (op.renewInMs / 1000));
        this.drawOverride.set(r.next.id, 1 - (1 - k) * (1 - k));
        if (k >= 1) {
          this.drawOverride.delete(r.next.id);
          this.renewal = null;
        }
      } else this.renewal = null;
      return;
    }
    if (t < this.nextRenewAt) return;
    this.nextRenewAt = t + this.rng.range(op.renewEveryS[0], op.renewEveryS[1]);
    // limite: ≤ 15 % das secundárias por minuto
    while (this.renewLog.length && t - this.renewLog[0] > 60) this.renewLog.shift();
    if (this.renewLog.length + 1 > Math.max(1, Math.floor(set.secondaries.length * op.renewMaxPerMinuteFraction))) return;
    const candidates = set.secondaries.filter((s) => !pulses.isTraceBusy(s.id, t, op.renewQuietMs / 1000 + 1.6));
    const old = candidates[Math.floor(this.rng.next() * candidates.length)];
    if (!old) return;
    const gen = (heroCoreStore.renewals.get(old.slot) ?? 0) + 1;
    const next = renewSecondary(set, layout, old.slot, gen);
    if (!next) return;
    heroCoreStore.renewals.set(old.slot, gen);
    this.renewLog.push(t);
    this.renewal = { slot: old.slot, oldId: old.id, phase: "out", start: t, next };
  }

  private onArrival(e: ArrivalEvent) {
    const port = e.trace.port;
    if (!port) return;
    heroCoreStore.transmissions++;
    const t = this.lastT;
    const isWave = e.type === "wave";
    const peak = this.energy.peakWindow;
    this.energy.arrive(port.id, t, {
      peakScale: peak && isWave ? 2.0 / pick(C.contour.peakHdr, this.layout?.device ?? "desktop") : isWave ? 0.8 : e.boost,
      force: peak && isWave,
      allowNameSweep: this.introDone && regionKeyOf(port) === "name",
    });
  }

  // ---------------------------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------------------------

  private renderOnce() {
    const t = heroCoreStore.introTime(performance.now());
    if (this.opts.reducedMotion) this.renderStatic();
    else this.renderFrame(t ?? 0, 0);
  }

  private renderStatic() {
    this.params = energizedParams();
    this.introDone = true;
    this.renderFrame(C.timeline.end, 0, true);
  }

  private renderFrame(t: number, dt: number, still = false) {
    void dt;
    const set = this.set;
    const layout = this.layout;
    if (!set || !layout) return;
    this.frames++;
    const p = this.params;
    const breath = this.introDone && !still ? heroCoreStore.breath(t) : 1;
    // Trilhas (SVG)
    const draws = this.intro?.draw;
    this.traceLayer.apply(
      {
        draw: (trace) => this.drawOverride.get(trace.id) ?? (this.introDone ? 1 : (draws?.get(trace.id)?.p ?? 0)),
        feederAlpha: p.feederAlpha,
        secondaryAlpha: p.secondaryAlpha,
        litTail: p.litTail,
      },
      this.retracts,
    );
    // Pulsos (Canvas 2D)
    if (this.pulses && !still) this.pulseCanvas.draw(this.pulses, t, breath);
    else this.pulseCanvas.clear();
    // Indicador
    const ind = this.el.indicator;
    const indOpacity = String(Math.round(p.indicator * 100) / 100);
    if (ind.style.opacity !== indOpacity) ind.style.opacity = indOpacity;
    // Logo
    const keyDrift = this.introDone && !still ? C.light.keyDrift.amplitude * Math.sin((2 * Math.PI * t) / C.light.keyDrift.periodS) : 0;
    if (this.mode === "webgl" && this.scene) {
      const frame: LogoSceneFrame = { now: t, ...p, energy: breath, portActivation: p.portActivation, breathing: this.introDone && !still, keyDrift };
      this.scene.render(frame);
      if (!this.webglFirstFrame) {
        this.webglFirstFrame = true;
        this.el.stage.dataset.webglReady = "true";
      }
      this.overlay.clear();
    } else {
      this.applyFallbackLogo(p);
      this.overlay.draw({ now: t, contourBase: p.contourBase, portActivation: p.portActivation, breathing: this.introDone && !still, energy: breath });
    }
  }

  private lastFallbackKey = "";
  private applyFallbackLogo(p: IntroParams) {
    const key = `${p.kWhite.toFixed(3)}|${p.kGreen.toFixed(3)}|${p.kName.toFixed(3)}|${p.rimGreen.toFixed(2)}`;
    if (key === this.lastFallbackKey) return;
    this.lastFallbackKey = key;
    const s = this.el.logoBox.style;
    s.setProperty("--hc-k-white", p.kWhite.toFixed(3));
    s.setProperty("--hc-k-green", p.kGreen.toFixed(3));
    s.setProperty("--hc-k-name", p.kName.toFixed(3));
    // Rim visível no apagado; some conforme a face acende.
    s.setProperty("--hc-rim", (0.28 * Math.min(1, p.rimGreen / C.states.dormant.rimGreen) * (1 - p.kWhite)).toFixed(3));
  }

  private monitorQuality(nowMs: number, dt: number) {
    if (dt <= 0) return;
    if (!this.winStart) {
      this.winStart = nowMs;
      this.winFrames = 0;
      this.winTime = 0;
      return;
    }
    this.winFrames++;
    this.winTime += dt;
    if (nowMs - this.winStart < C.quality.windowMs) return;
    const avgMs = (this.winTime / Math.max(1, this.winFrames)) * 1000;
    this.fps = this.winFrames / ((nowMs - this.winStart) / 1000);
    this.winStart = nowMs;
    this.winFrames = 0;
    this.winTime = 0;
    if (avgMs > C.quality.downgradeFrameMs) this.slowWindows++;
    else this.slowWindows = 0;
    if (this.slowWindows >= C.quality.windowsToDowngrade && this.quality !== "reduced") {
      this.slowWindows = 0;
      const next = heroCoreStore.downgradeQuality();
      if (next && next !== this.quality) {
        this.quality = next;
        this.scene?.setQuality(next, this.dpr());
        this.relayout(true);
      }
    }
  }

  debug(): HeroCoreDebug {
    let contour = 0;
    for (const p of this.energy.pulses) if (p.active) contour++;
    return {
      phase: heroCoreStore.phase,
      mode: this.mode,
      quality: this.quality,
      t: heroCoreStore.introTime(performance.now()),
      activePulses: this.pulses?.pool.activeCount ?? 0,
      poolAllocated: this.pulses?.pool.allocated ?? 0,
      activeWaves: this.pulses?.waves.activeCount ?? 0,
      contourPulses: contour,
      emitted: this.pulses?.emitted ?? 0,
      arrivals: this.pulses?.arrivals ?? 0,
      frames: this.frames,
      running: this.running,
      traces: this.set?.traces.length ?? 0,
      renewals: [...heroCoreStore.renewals.values()].reduce((a, b) => a + b, 0),
      fps: Math.round(this.fps),
    };
  }
}
