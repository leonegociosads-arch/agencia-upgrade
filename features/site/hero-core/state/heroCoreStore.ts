/**
 * Estado da Hero em MEMÓRIA DE MÓDULO (singleton fora do React — nunca localStorage/sessionStorage).
 *
 * - A intro acontece UMA vez por carregamento de documento: o relógio é `performance.now()` (origem no
 *   carregamento do documento). Remount do componente e navegação client-side reaproveitam o mesmo
 *   módulo → continuam do tempo certo, sem repetir a intro. Refresh = módulo novo = intro de novo.
 * - Rolar para fora durante a intro NÃO para o relógio (ao voltar, mostra o estado correspondente).
 * - Aba oculta pausa o relógio da intro (ninguém viu) e suspende o render; a energia não descarrega.
 *   Tempo oculto ANTES da intro começar não conta (senão o relógio ficaria negativo e a intro
 *   "congelaria" em t = 0 — revisão técnica de 26/11/2026).
 * - Máquina de estados só anda para frente: dormant → initializing → charging → activated → operational;
 *   depois do início, a fase é DERIVADA do relógio (mesmo com o palco fora da tela).
 * - Visibilidade (palco na tela / aba visível) é independente da energia.
 */

import { HERO_CORE_CONFIG, type QualityLevel } from "../config/heroCoreConfig";

export type HeroCorePhase = "dormant" | "initializing" | "charging" | "activated" | "operational";
export type RenderMode = "webgl" | "fallback";

export const PHASE_ORDER: readonly HeroCorePhase[] = ["dormant", "initializing", "charging", "activated", "operational"];

const QUALITY_RANK: Record<QualityLevel, number> = { high: 2, balanced: 1, reduced: 0 };

export class HeroCoreStore {
  private introStartMs: number | null = null;
  private hiddenSinceMs: number | null = null;
  private hiddenTotalMs = 0;
  private phaseValue: HeroCorePhase = "dormant";
  private qualityValue: QualityLevel | null = null;
  private renderModeValue: RenderMode | null = null;

  /** Renovações aplicadas por slot (para remount/resize manterem a mesma geometria). */
  readonly renewals = new Map<string, number>();
  /** Palco na tela (IntersectionObserver) — não afeta a energia. */
  stageVisible = false;
  webglFailed = false;

  // ---- Relógio ----
  get started(): boolean {
    return this.introStartMs !== null;
  }

  markInitializing() {
    if (this.phaseValue === "dormant") this.phaseValue = "initializing";
  }

  /** t = 0 da intro (idempotente: só a 1ª chamada do documento vale). */
  startIntro(nowMs: number) {
    if (this.introStartMs === null) {
      this.introStartMs = nowMs;
      this.hiddenTotalMs = 0;
      if (this.hiddenSinceMs !== null) this.hiddenSinceMs = nowMs;
    }
    this.advance(nowMs);
  }

  /** Reduced motion / JS atrasado: pula direto para o estado operacional (foto já energizada). */
  startEnergized(nowMs: number) {
    if (this.introStartMs === null) {
      this.introStartMs = nowMs - HERO_CORE_CONFIG.timeline.end * 1000;
      this.hiddenTotalMs = 0;
      if (this.hiddenSinceMs !== null) this.hiddenSinceMs = nowMs;
    }
    this.advance(nowMs);
  }

  /** Segundos desde t = 0 descontando o tempo com a aba oculta; `null` antes de começar. */
  introTime(nowMs: number): number | null {
    if (this.introStartMs === null) return null;
    const hidden = this.hiddenTotalMs + (this.hiddenSinceMs !== null ? nowMs - this.hiddenSinceMs : 0);
    return Math.max(0, (nowMs - this.introStartMs - hidden) / 1000);
  }

  setDocumentHidden(hidden: boolean, nowMs: number) {
    if (hidden) {
      if (this.hiddenSinceMs === null) this.hiddenSinceMs = nowMs;
      return;
    }
    if (this.hiddenSinceMs !== null) {
      // só conta o tempo oculto DEPOIS do início da intro
      if (this.introStartMs !== null) this.hiddenTotalMs += nowMs - Math.max(this.hiddenSinceMs, this.introStartMs);
      this.hiddenSinceMs = null;
    }
  }

  /** Atualiza a fase a partir do relógio (só para frente). */
  advance(nowMs: number): HeroCorePhase {
    const t = this.introTime(nowMs);
    if (t === null) return this.phaseValue;
    const tl = HERO_CORE_CONFIG.timeline;
    const target: HeroCorePhase = t >= tl.operationStart ? "operational" : t >= tl.activate ? "activated" : "charging";
    if (PHASE_ORDER.indexOf(target) > PHASE_ORDER.indexOf(this.phaseValue)) this.phaseValue = target;
    return this.phaseValue;
  }

  /** Fase atual, derivada do relógio (vale também com o palco fora da tela). */
  get phase(): HeroCorePhase {
    if (this.introStartMs !== null && typeof performance !== "undefined") return this.advance(performance.now());
    return this.phaseValue;
  }

  // ---- Qualidade (só desce; nunca oscila na mesma visita) ----
  get quality(): QualityLevel | null {
    return this.qualityValue;
  }

  initQuality(level: QualityLevel) {
    if (this.qualityValue === null) this.qualityValue = level;
  }

  downgradeQuality(): QualityLevel | null {
    const q = this.qualityValue;
    if (q === null || q === "reduced") return q;
    this.qualityValue = QUALITY_RANK[q] === 2 ? "balanced" : "reduced";
    return this.qualityValue;
  }

  /** Aplica um teto (ex.: celular começa em "equilibrado"); nunca sobe. */
  capQuality(level: QualityLevel) {
    const q = this.qualityValue;
    if (q === null || QUALITY_RANK[level] < QUALITY_RANK[q]) this.qualityValue = level;
  }

  get renderMode(): RenderMode | null {
    return this.renderModeValue;
  }

  setRenderMode(mode: RenderMode) {
    if (mode === "fallback") this.webglFailed = this.webglFailed || this.renderModeValue === "webgl";
    this.renderModeValue = mode;
  }

  // ---- Energia ----
  /** Respiração global em operação (Seção 6.1): 0,92–1,0, sem período comum curto. */
  breath(t: number): number {
    const b = HERO_CORE_CONFIG.operation.breath;
    return b.base + b.a1 * Math.sin((2 * Math.PI * t) / b.p1) + b.a2 * Math.sin((2 * Math.PI * t) / b.p2 + b.phase2);
  }
}

export const heroCoreStore = new HeroCoreStore();
