/**
 * Estado da Hero em MEMÓRIA DE MÓDULO (singleton fora do React — nunca localStorage/sessionStorage).
 *
 * - A intro acontece UMA vez por carregamento de documento: o relógio é `performance.now()` (origem no
 *   carregamento do documento). Remount do componente e navegação client-side reaproveitam o mesmo
 *   módulo → continuam do tempo certo, sem repetir a intro. Refresh = módulo novo = intro de novo.
 * - Rolar para fora durante a intro NÃO para o relógio (ao voltar, mostra o estado correspondente).
 * - Aba oculta pausa o relógio da intro (ninguém viu) e suspende o render; a energia não descarrega.
 * - Máquina de estados só anda para frente: dormant → initializing → charging → activated → operational.
 * - Visibilidade (palco na tela / aba visível) é independente da energia.
 */

import { HERO_CORE_CONFIG, type QualityLevel } from "../config/heroCoreConfig";

export type HeroCorePhase = "dormant" | "initializing" | "charging" | "activated" | "operational";
export type RenderMode = "webgl" | "fallback";

export const PHASE_ORDER: readonly HeroCorePhase[] = ["dormant", "initializing", "charging", "activated", "operational"];

export interface HeroCoreSnapshot {
  readonly phase: HeroCorePhase;
  readonly quality: QualityLevel | null;
  readonly renderMode: RenderMode | null;
}

const QUALITY_RANK: Record<QualityLevel, number> = { high: 2, balanced: 1, reduced: 0 };

export class HeroCoreStore {
  private introStartMs: number | null = null;
  private hiddenSinceMs: number | null = null;
  private hiddenTotalMs = 0;
  private snapshot: HeroCoreSnapshot = { phase: "dormant", quality: null, renderMode: null };
  private readonly listeners = new Set<() => void>();

  /** Transmissões (chegadas de pulso) recebidas desde o carregamento. */
  transmissions = 0;
  /** Renovações aplicadas por slot (para remount/resize manterem a mesma geometria). */
  readonly renewals = new Map<string, number>();
  /** Palco na tela (IntersectionObserver) — não afeta a energia. */
  stageVisible = false;
  /** Aba visível. */
  documentVisible = true;
  /**
   * Progresso de rolagem do palco (0 = topo, 1 = saiu da tela). Ponto de extensão PREPARADO para um
   * ScrollTrigger futuro (Seção "Preparar, não implementar"): hoje nada visual depende dele.
   */
  scrollProgress = 0;
  /** Ciclos de montagem (diagnóstico). */
  mounts = 0;
  webglFailed = false;

  // ---- React (useSyncExternalStore) ----
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): HeroCoreSnapshot => this.snapshot;

  private patch(next: Partial<HeroCoreSnapshot>) {
    const merged = { ...this.snapshot, ...next };
    if (merged.phase === this.snapshot.phase && merged.quality === this.snapshot.quality && merged.renderMode === this.snapshot.renderMode) return;
    this.snapshot = merged;
    this.listeners.forEach((l) => l());
  }

  // ---- Relógio ----
  get started(): boolean {
    return this.introStartMs !== null;
  }

  markInitializing() {
    if (this.snapshot.phase === "dormant") this.patch({ phase: "initializing" });
  }

  /** t = 0 da intro (idempotente: só a 1ª chamada do documento vale). */
  startIntro(nowMs: number) {
    if (this.introStartMs === null) {
      this.introStartMs = nowMs;
      if (this.hiddenSinceMs !== null) this.hiddenSinceMs = nowMs;
    }
    this.advance(nowMs);
  }

  /** Reduced motion: pula direto para o estado operacional (foto já energizada). */
  startEnergized(nowMs: number) {
    if (this.introStartMs === null) this.introStartMs = nowMs - HERO_CORE_CONFIG.timeline.end * 1000;
    this.advance(nowMs);
  }

  /** Segundos desde t = 0 descontando o tempo com a aba oculta; `null` antes de começar. */
  introTime(nowMs: number): number | null {
    if (this.introStartMs === null) return null;
    const hidden = this.hiddenTotalMs + (this.hiddenSinceMs !== null ? nowMs - this.hiddenSinceMs : 0);
    return Math.max(0, (nowMs - this.introStartMs - hidden) / 1000);
  }

  setDocumentHidden(hidden: boolean, nowMs: number) {
    this.documentVisible = !hidden;
    if (hidden && this.hiddenSinceMs === null) this.hiddenSinceMs = nowMs;
    else if (!hidden && this.hiddenSinceMs !== null) {
      this.hiddenTotalMs += nowMs - this.hiddenSinceMs;
      this.hiddenSinceMs = null;
    }
  }

  /** Atualiza a fase a partir do relógio (só para frente). */
  advance(nowMs: number): HeroCorePhase {
    const t = this.introTime(nowMs);
    if (t === null) return this.snapshot.phase;
    const tl = HERO_CORE_CONFIG.timeline;
    const target: HeroCorePhase = t >= tl.operationStart ? "operational" : t >= tl.waveLaunch ? "activated" : "charging";
    if (PHASE_ORDER.indexOf(target) > PHASE_ORDER.indexOf(this.snapshot.phase)) this.patch({ phase: target });
    return this.snapshot.phase;
  }

  get phase(): HeroCorePhase {
    return this.snapshot.phase;
  }

  // ---- Qualidade (só desce; nunca oscila na mesma visita) ----
  initQuality(level: QualityLevel) {
    if (this.snapshot.quality === null) this.patch({ quality: level });
  }

  downgradeQuality(): QualityLevel | null {
    const q = this.snapshot.quality;
    if (q === null || q === "reduced") return q;
    const next: QualityLevel = QUALITY_RANK[q] === 2 ? "balanced" : "reduced";
    this.patch({ quality: next });
    return next;
  }

  /** Aplica um teto (ex.: celular começa em "equilibrado"); nunca sobe. */
  capQuality(level: QualityLevel) {
    const q = this.snapshot.quality;
    if (q === null || QUALITY_RANK[level] < QUALITY_RANK[q]) this.patch({ quality: level });
  }

  setRenderMode(mode: RenderMode) {
    if (mode === "fallback") this.webglFailed = this.webglFailed || this.snapshot.renderMode === "webgl";
    this.patch({ renderMode: mode });
  }

  // ---- Energia ----
  /** Respiração global em operação (Seção 6.1): 0,92–1,0, sem período comum curto. */
  breath(t: number): number {
    const b = HERO_CORE_CONFIG.operation.breath;
    return b.base + b.a1 * Math.sin((2 * Math.PI * t) / b.p1) + b.a2 * Math.sin((2 * Math.PI * t) / b.p2 + b.phase2);
  }

  /** Só para testes. */
  __reset() {
    this.introStartMs = null;
    this.hiddenSinceMs = null;
    this.hiddenTotalMs = 0;
    this.snapshot = { phase: "dormant", quality: null, renderMode: null };
    this.transmissions = 0;
    this.renewals.clear();
    this.stageVisible = false;
    this.documentVisible = true;
    this.mounts = 0;
    this.webglFailed = false;
  }
}

export const heroCoreStore = new HeroCoreStore();
