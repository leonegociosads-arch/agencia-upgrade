/**
 * Motor da Hero UPGRADE CORE: integra circuitos (SVG), pulsos (Canvas 2D), logo 3D (WebGL, import
 * dinâmico) ou fallback vetorial, sob UM relógio (`gsap.ticker`) e UMA coreografia (timeline GSAP).
 *
 * Fora do React: o componente só cria/destrói o motor; nada re-renderiza por quadro.
 * Estado persistente vive em `heroCoreStore` (memória de módulo). O motor é descartável: um remount
 * cria outro motor que lê o mesmo relógio e continua do ponto certo.
 */

import gsap from "gsap";
import { HERO_CORE_CONFIG, initialQuality, resolvePulseLimits, type QualityLevel } from "../config/heroCoreConfig";
import { computeStageLayout, type StageLayout } from "../layout/stageLayout";
import { generateCircuitsSteps, renewSecondary, subsetCircuits, type CircuitSet, type CircuitTrace } from "../circuits/generateCircuits";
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
/** Espera de resize: agrupa o arraste da janela num relayout só (revisão técnica, item 5). */
const RESIZE_DEBOUNCE_MS = 140;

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
  /** A animação CSS (JS atrasado) já energizou a logo: não repetir a intro a partir do escuro. */
  alreadyEnergized?: boolean;
}

/**
 * Diagnóstico somente leitura em `window.__heroCore()` — só em desenvolvimento ou quando a página
 * define `window.__HERO_CORE_DEBUG__ = true` antes do motor subir (testes de navegador).
 */
export interface HeroCoreDebug {
  phase: string;
  mode: string;
  quality: string | null;
  t: number | null;
  activePulses: number;
  poolAllocated: number;
  contourPulses: number;
  emitted: number;
  emittedBySide: Record<string, number>;
  arrivals: number;
  frames: number;
  running: boolean;
  traces: number;
  feeders: number;
  renewals: number;
  fps: number;
  /** Tempo médio de trabalho por quadro (ms) na última janela. */
  workMs: number;
}

type Mode = "webgl" | "fallback" | "pending";

function debugEnabled(): boolean {
  return process.env.NODE_ENV !== "production" || (window as unknown as { __HERO_CORE_DEBUG__?: boolean }).__HERO_CORE_DEBUG__ === true;
}

/**
 * Executa um gerador em fatias de ~`budgetMs` POR QUADRO (requestAnimationFrame): no máximo ~10 ms de
 * geração por quadro — a página continua pintando e rolando enquanto as trilhas são roteadas (v3:
 * com o dobro de trilhas, fatias em sequência num mesmo quadro somavam ~100 ms). A 1ª fatia roda na
 * hora: um resultado em cache (remount) aplica de forma síncrona, sem quadro vazio.
 */
function runSliced<T>(it: Generator<void, T, void>, onDone: (value: T) => void, budgetMs = 10, eager = false): () => void {
  let cancelled = false;
  let raf = 0;
  // `eager` (antes da intro, nada animando): entre fatias, cede via MessageChannel (tarefa nova — toque
  // e pintura passam entre elas) em vez de esperar o próximo quadro. Com a página ocupada carregando,
  // cada quadro demorava; medido no celular simulado, as trilhas levavam ~3,7 s de relógio para ~0,5 s
  // de CPU.
  const channel = eager && typeof MessageChannel !== "undefined" ? new MessageChannel() : null;
  const schedule = () => {
    if (channel) channel.port2.postMessage(0);
    else raf = requestAnimationFrame(step);
  };
  const step = () => {
    raf = 0;
    if (cancelled) return;
    const t0 = performance.now();
    for (;;) {
      const r = it.next();
      if (r.done) {
        channel?.port1.close();
        onDone(r.value);
        return;
      }
      if (performance.now() - t0 > budgetMs) break;
    }
    schedule();
  };
  if (channel) channel.port1.onmessage = step;
  step();
  return () => {
    cancelled = true;
    if (raf) cancelAnimationFrame(raf);
    channel?.port1.close();
  };
}

function idle(timeout = 300): Promise<void> {
  return new Promise((resolve) => {
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => resolve(), { timeout });
    else setTimeout(resolve, 16);
  });
}

export class HeroCoreEngine {
  private layout: StageLayout | null = null;
  private set: CircuitSet | null = null;
  private layoutDpr = 0;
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
  private nextRenewAt = 0;
  private readonly renewLog: number[] = [];
  private renewal: { slot: string; oldId: string; phase: "out" | "in"; start: number; gen: number; next?: CircuitTrace } | null = null;
  private readonly retracts = new Map<string, number>();
  private readonly drawOverride = new Map<string, number>();
  /** Rebaixamento gradual: trilhas que saem recolhem antes de o conjunto reduzido assumir. */
  private reduce: { next: CircuitSet; removed: string[]; start: number } | null = null;
  /** Geração de circuitos em andamento (fatias); cancelada por um novo relayout ou destroy. */
  private cancelCircuits: (() => void) | null = null;
  // qualidade adaptativa
  private winStart = 0;
  private winFrames = 0;
  private winInterval = 0;
  private winInterval2 = 0;
  private winWork = 0;
  private slowWindows = 0;
  private fps = 0;
  private workMs = 0;
  private scrolledAway = false;
  /**
   * Modo leve (dono, 27/11: "ficou muito travada no mobile"): aparelho de toque ou tela estreita.
   * Medido (390×844, DPR 3, CPU 4×): o custo é o JavaScript por quadro (canvas dos pulsos + render
   * WebGL), não pintura/layout. No modo leve: a logo 3D renderiza a 30 fps (a luz no contorno não
   * perde nada visível) e, enquanto a pessoa ROLA, a Hero inteira cai para 30 fps — o processador
   * fica para a rolagem.
   */
  private readonly lite: boolean =
    typeof window !== "undefined" && (window.matchMedia?.("(hover: none), (pointer: coarse)").matches === true || window.innerWidth < 900);
  private scrollingUntil = 0;
  private tickCount = 0;
  private lastSceneMs = 0;

  constructor(
    private readonly el: HeroCoreElements,
    private readonly opts: HeroCoreEngineOptions,
  ) {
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
    this.quality = heroCoreStore.quality ?? initialQuality(device);
  }

  // ---------------------------------------------------------------------------------------------
  // Ciclo de vida
  // ---------------------------------------------------------------------------------------------

  start() {
    // Modo leve (celular): logo vetorial 2D (mesmos degradês amostrados + contorno energizado em
    // Canvas 2D) no lugar do 3D, se `C.quality.webglOnLite` for false — medido no celular simulado, o
    // Three.js custava ~2,7 s de CPU no carregamento e metade do trabalho de cada quadro.
    const wantWebGL = !heroCoreStore.webglFailed && hasWebGL() && (!this.lite || C.quality.webglOnLite);
    this.mode = wantWebGL ? "pending" : "fallback";
    this.el.stage.dataset.mode = this.mode;
    this.relayout();
    this.observe();
    this.el.stage.dataset.engine = "on";
    if (wantWebGL) void this.loadWebGL();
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
    if (debugEnabled()) (window as unknown as { __heroCore?: () => HeroCoreDebug }).__heroCore = () => this.debug();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.cancelCircuits?.();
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

  /**
   * Carrega o WebGL em ETAPAS, cada uma numa tarefa própria (revisão técnica, item 2 — antes era um
   * quadro único de ~1,7 s na 1ª visita): import do Three no ócio → geometria/materiais → ambiente
   * (PMREM) no ócio → `compileAsync` (shaders compilados fora do quadro) → só então o canvas assume.
   * Até lá o vetor da logo segue visível.
   */
  private async loadWebGL() {
    try {
      await idle();
      if (this.destroyed) return;
      const mod = await import("../webgl/logoScene");
      if (this.destroyed || !this.layout) return;
      await idle();
      if (this.destroyed || !this.layout) return;
      const scene = mod.createLogoScene(this.el.webglHost, this.layout, this.energy, this.quality, this.dpr());
      scene.onContextLost = () => this.failWebGL();
      await scene.prepare(idle);
      if (this.destroyed) {
        scene.dispose();
        return;
      }
      if (this.layout) scene.resize(this.layout, this.dpr());
      this.scene = scene;
      this.mode = "webgl";
      heroCoreStore.setRenderMode("webgl");
      this.el.stage.dataset.mode = "webgl";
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
    const dpr = this.dpr();
    if (!force && this.layout && this.layout.width === W && this.layout.height === H && this.layout.pose === pose) {
      // só a densidade de pixels mudou (troca de monitor): redimensiona os canvases, sem refazer nada
      if (dpr !== this.layoutDpr) this.resizeCanvases();
      return;
    }
    const layout = computeStageLayout({ stageW: W, stageH: H, viewportW: window.innerWidth, viewportH: window.innerHeight, pose });
    this.layout = layout;
    this.energy.pxPerRef = layout.lockupH / 817.574;
    this.energy.device = layout.device;
    this.energy.reducedQuality = this.quality === "reduced";
    // renovação / rebaixamento em curso não sobrevivem a um novo conjunto de trilhas
    this.renewal = null;
    this.reduce = null;
    this.retracts.clear();
    this.drawOverride.clear();
    this.resizeCanvases();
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
    // Circuitos: gerados em fatias (sem tarefa longa); em cache (remount), aplicam na hora.
    this.cancelCircuits?.();
    const steps = generateCircuitsSteps(layout, {
      traceFraction: this.quality === "reduced" ? C.quality.reducedTraceFraction : 1,
      renewals: heroCoreStore.renewals,
    });
    // Antes da intro começar não há nada animando no palco: fatias maiores (30 ms) terminam as trilhas
    // ~3× mais rápido e a página ainda responde a cada ~30 ms. Depois (resize/qualidade), 10 ms.
    const beforeIntro = !heroCoreStore.started;
    this.cancelCircuits = runSliced(
      steps,
      (set) => {
        this.cancelCircuits = null;
        if (!this.destroyed && this.layout === layout) this.applyCircuits(set, layout);
      },
      beforeIntro ? 30 : 10,
      beforeIntro,
    );
  }

  private applyCircuits(set: CircuitSet, layout: StageLayout) {
    this.set = set;
    this.energy.registerPorts(set.feeders.map((f) => f.port!).filter(Boolean));
    this.traceLayer.build(set, layout);
    this.scene?.resize(layout, this.dpr());
    const limits = resolvePulseLimits(layout.device, layout.viewportW, this.quality);
    const pulseParams = { device: layout.device, maxConcurrent: limits.max, ratePerS: limits.rate, quality: this.quality };
    if (!this.pulses) {
      this.pulses = new PulseSystem(pulseParams, this.rng, (e) => this.onArrival(e));
    } else this.pulses.setParams(pulseParams);
    this.pulses.setCircuits(set);
    // Timeline: reconstrói (comprimentos mudaram) e reposiciona a agulha em silêncio
    this.rebuildTimeline();
    if (!this.running || this.opts.reducedMotion) this.renderOnce();
  }

  private resizeCanvases() {
    const layout = this.layout;
    if (!layout) return;
    const dpr = this.dpr();
    this.layoutDpr = dpr;
    this.pulseCanvas.resize(layout.width, layout.height, dpr, layout.device, layout.pitch);
    this.overlay.resize(layout, dpr);
    this.scene?.resize(layout, dpr);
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
      activation: (trace, factor) => this.pulses?.launch(trace, "thin", this.lastT, { speedFactor: factor, force: true, boost: 1.1 }),
      ambient: () => {
        if (!this.pulses || !this.set) return;
        this.pulses.ambientEnabled = true;
        const f = this.set.feeders[Math.floor(this.rng.next() * this.set.feeders.length)];
        if (f) this.pulses.launch(f, "long", this.lastT, { force: true });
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
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => this.relayout(), RESIZE_DEBOUNCE_MS);
    });
    ro.observe(this.el.stage);
    this.cleanups.push(() => {
      ro.disconnect();
      window.clearTimeout(resizeTimer);
    });

    // Troca só de densidade de pixels (outro monitor): o ResizeObserver não dispara.
    let mq: MediaQueryList | null = null;
    const watchDpr = () => {
      mq?.removeEventListener("change", onDpr);
      mq = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      mq.addEventListener("change", onDpr);
    };
    const onDpr = () => {
      this.relayout();
      watchDpr();
    };
    watchDpr();
    this.cleanups.push(() => mq?.removeEventListener("change", onDpr));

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
      this.scrollingUntil = performance.now() + 180;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        if (!this.scrolledAway && y > C.indicator.hideAfterScrollPx) this.scrolledAway = true;
        else if (this.scrolledAway && y < C.indicator.showBelowScrollPx) this.scrolledAway = false;
        // só escreve quando muda: reescrever o mesmo atributo a cada quadro de rolagem invalidava estilo
        const away = this.scrolledAway ? "true" : "false";
        if (this.el.indicator.dataset.away !== away) this.el.indicator.dataset.away = away;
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
      // sem circuitos ainda (gerando em fatias) a intro espera — o relógio não começa sem trilhas
      const ready = this.mode === "fallback" || this.webglFirstFrame || (this.mode === "webgl" && !!this.scene);
      if (this.set && (ready || waited > C.quality.webglWaitMs)) heroCoreStore.startIntro(nowMs);
      else {
        this.renderFrame(0);
        return;
      }
    }
    // Modo leve: durante a rolagem, um quadro sim, um não (o `dt` acumula no quadro seguinte).
    this.tickCount++;
    if (this.lite && nowMs < this.scrollingUntil && this.tickCount % 2 === 1) return;
    const t = heroCoreStore.introTime(nowMs) ?? 0;
    let dt = this.lastNow ? (nowMs - this.lastNow) / 1000 : 0;
    const interval = dt;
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
    this.renderFrame(t);
    this.monitorQuality(nowMs, gap ? 0 : interval, performance.now() - nowMs);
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
    if (!pulses || !this.set) return;
    pulses.rateFactor = this.params.rateFactor;
    if (this.introDone) pulses.ambientEnabled = true;
    if (t >= C.timeline.ambientStart) pulses.emit(t);
    pulses.update(dt);
    this.energy.update(t);
    this.applyReduce(t);
    if (t < C.timeline.end) return;
    if (!this.nextRenewAt) this.nextRenewAt = t + this.rng.range(C.operation.renewEveryS[0], C.operation.renewEveryS[1]);
    this.renew(t);
  }

  /** Renovação gradual de UMA trilha secundária inativa por vez (Seção 6.1). */
  private renew(t: number) {
    const set = this.set;
    const layout = this.layout;
    const pulses = this.pulses;
    if (!set || !layout || !pulses || this.quality === "reduced" || this.reduce) return;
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
            if (idx >= 0) {
              const traces = [...set.traces];
              traces[idx] = r.next;
              this.set = { ...set, traces, secondaries: traces.filter((x) => x.kind === "secondary") };
              this.traceLayer.replace(r.oldId, r.next);
              pulses.setCircuits(this.set);
              this.drawOverride.set(r.next.id, 0);
              // só agora a renovação vale para remount/resize (antes era gravada no início do recolhimento)
              heroCoreStore.renewals.set(r.slot, r.gen);
            }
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
    this.renewLog.push(t);
    this.renewal = { slot: old.slot, oldId: old.id, phase: "out", start: t, gen, next };
  }

  private onArrival(e: ArrivalEvent) {
    const port = e.trace.port;
    if (!port) return;
    const t = this.lastT;
    // Na janela de pico da ativação, as chegadas escalonadas acendem o contorno com força (limite 40 %).
    const peak = this.energy.peakWindow && e.boost > 1;
    this.energy.arrive(port.id, t, {
      peakScale: peak ? 1.0 : e.boost,
      force: peak,
      allowNameSweep: this.introDone && regionKeyOf(port) === "name",
    });
  }

  // ---------------------------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------------------------

  private renderOnce() {
    const t = heroCoreStore.introTime(performance.now());
    if (this.opts.reducedMotion) this.renderStatic();
    else this.renderFrame(t ?? 0);
  }

  private renderStatic() {
    this.params = energizedParams();
    this.introDone = true;
    this.renderFrame(C.timeline.end, true);
  }

  private renderFrame(t: number, still = false) {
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
        alpha: p.traceAlpha,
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
      // Modo leve: logo 3D a no máximo ~30 fps, por tempo (não por paridade de quadro — durante a
      // rolagem a Hero já está a 30 fps e a paridade derrubaria a logo para 15). 1º quadro e "still"
      // sempre desenham.
      const nowMs = performance.now();
      if (this.lite && !still && this.webglFirstFrame && nowMs - this.lastSceneMs < 28) return;
      this.lastSceneMs = nowMs;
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
    // Camada colorida sobre a escura com opacidade k^2,2: a MESMA mistura do shader WebGL (sem o
    // vetor do SSR ficar mais claro que o 3D e "piscar" na troca — revisão de arte P1.2).
    const kw = Math.pow(p.kWhite, 2.2);
    const kg = Math.pow(p.kGreen, 2.2);
    const kn = Math.pow(p.kName, 2.2);
    const key = `${kw.toFixed(4)}|${kg.toFixed(4)}|${kn.toFixed(4)}|${p.rimGreen.toFixed(2)}`;
    if (key === this.lastFallbackKey) return;
    this.lastFallbackKey = key;
    const s = this.el.logoBox.style;
    s.setProperty("--hc-k-white", kw.toFixed(4));
    s.setProperty("--hc-k-green", kg.toFixed(4));
    s.setProperty("--hc-k-name", kn.toFixed(4));
    // Rim visível no apagado; some conforme a face acende.
    s.setProperty("--hc-rim", (C.fallbackRimMax * Math.min(1, p.rimGreen / C.states.dormant.rimGreen) * (1 - p.kWhite)).toFixed(3));
  }

  /**
   * Qualidade adaptativa (Seção 7.3, revisão técnica item 4): janela de 2 s. Lento = intervalo médio
   * acima de 22 ms E não é uma tela travada a 30 Hz (intervalo estável perto de 33,3 ms com pouco
   * trabalho nosso — economia de energia não é lentidão). Três janelas lentas → desce UM nível.
   */
  private monitorQuality(nowMs: number, interval: number, workMs: number) {
    if (interval <= 0) return;
    if (!this.winStart) {
      this.winStart = nowMs;
      this.winFrames = 0;
      this.winInterval = 0;
      this.winInterval2 = 0;
      this.winWork = 0;
      return;
    }
    const ms = interval * 1000;
    this.winFrames++;
    this.winInterval += ms;
    this.winInterval2 += ms * ms;
    this.winWork += workMs;
    if (nowMs - this.winStart < C.quality.windowMs) return;
    const n = Math.max(1, this.winFrames);
    const avg = this.winInterval / n;
    const jitter = Math.sqrt(Math.max(0, this.winInterval2 / n - avg * avg));
    this.workMs = this.winWork / n;
    this.fps = this.winFrames / ((nowMs - this.winStart) / 1000);
    this.winStart = nowMs;
    this.winFrames = 0;
    this.winInterval = 0;
    this.winInterval2 = 0;
    this.winWork = 0;
    const q = C.quality;
    const vsyncLocked = Math.abs(avg - q.vsyncLockedMs) < q.vsyncToleranceMs && jitter < q.vsyncJitterMs && this.workMs < q.downgradeFrameMs / 2;
    if (avg > q.downgradeFrameMs && !vsyncLocked) this.slowWindows++;
    else this.slowWindows = 0;
    if (this.slowWindows >= q.windowsToDowngrade && this.quality !== "reduced") {
      this.slowWindows = 0;
      const next = heroCoreStore.downgradeQuality();
      if (next && next !== this.quality) this.downgradeTo(next);
    }
  }

  /**
   * Rebaixa a qualidade SEM regenerar tudo num quadro: DPR/limites mudam na hora; no nível reduzido
   * as trilhas que saem (30 %, secundárias primeiro) recolhem em 600 ms antes de o conjunto reduzido
   * assumir. O ambiente (PMREM) da logo continua — trocar a iluminação no meio da visita "piscaria".
   */
  private downgradeTo(next: QualityLevel) {
    this.quality = next;
    const layout = this.layout;
    const set = this.set;
    this.energy.reducedQuality = next === "reduced";
    this.scene?.setQuality(next);
    this.resizeCanvases();
    if (!layout || !set || !this.pulses) return;
    const limits = resolvePulseLimits(layout.device, layout.viewportW, next);
    this.pulses.setParams({ device: layout.device, maxConcurrent: limits.max, ratePerS: limits.rate, quality: next });
    if (next === "reduced") {
      const reduced = subsetCircuits(set, C.quality.reducedTraceFraction);
      const keep = new Set(reduced.traces.map((t) => t.id));
      const removed = set.traces.filter((t) => !keep.has(t.id)).map((t) => t.id);
      this.renewal = null;
      this.reduce = { next: reduced, removed, start: this.lastT };
    }
  }

  private applyReduce(t: number) {
    const r = this.reduce;
    if (!r) return;
    const k = Math.min(1, (t - r.start) / (C.operation.renewOutMs / 1000));
    for (const id of r.removed) this.retracts.set(id, k * k);
    if (k < 1) return;
    for (const id of r.removed) this.retracts.delete(id);
    this.reduce = null;
    this.set = r.next;
    this.energy.registerPorts(r.next.feeders.map((f) => f.port!).filter(Boolean));
    this.pulses?.setCircuits(r.next);
    if (this.layout) this.traceLayer.build(r.next, this.layout);
    this.scene?.resize(this.layout!, this.dpr());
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
      contourPulses: contour,
      emitted: this.pulses?.emitted ?? 0,
      emittedBySide: { ...(this.pulses?.emittedBySide ?? {}) },
      arrivals: this.pulses?.arrivals ?? 0,
      frames: this.frames,
      running: this.running,
      traces: this.set?.traces.length ?? 0,
      feeders: this.set?.feeders.length ?? 0,
      renewals: [...heroCoreStore.renewals.values()].reduce((a, b) => a + b, 0),
      fps: Math.round(this.fps),
      workMs: Math.round(this.workMs * 100) / 100,
    };
  }
}
