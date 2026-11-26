/**
 * UPGRADE CORE — ENERGY CONVERGENCE · configuração central.
 *
 * TODOS os parâmetros de arte da Hero vivem aqui (fonte: `docs/hero-core/ART-DIRECTION.md`, Seção 8 e
 * seções citadas em cada bloco). Os valores são os pontos de partida calibrados da direção de arte;
 * ajustes devem ficar dentro da "faixa segura" documentada lá. Desvios conscientes estão marcados com
 * `DESVIO:` e registrados em `docs/DECISIONS.md` ("Hero Upgrade Core").
 *
 * Convenção: pares `{ desktop, mobile }` — "mobile" vale para tudo que não é desktop (tablet em pé,
 * celular e tela baixa em paisagem), como na tabela da Seção 8.
 */

export type DeviceClass = "desktop" | "tablet" | "mobile" | "landscape";
export type QualityLevel = "high" | "balanced" | "reduced";

interface Pair<T> {
  readonly desktop: T;
  readonly mobile: T;
}

export const HERO_CORE_CONFIG = {
  /** Semente do gerador de circuitos (Seção 8, `layout.seed`). */
  seed: "upgrade-core-v1",

  stage: {
    /** Fallback de CSS até o JS medir o header de verdade (`--site-header-h`). Seção 1.1. */
    headerFallbackPx: { desktop: 68, mobile: 76 } as Pair<number>,
    minHeightPx: 520,
    maxHeightPx: 1120,
    shortLandscapeMinHeight: 300,
    /** Abaixo desta altura de janela (paisagem) vale a classe "tela baixa". */
    shortViewportMaxH: 560,
    background: "#000000",
    bottomFadePx: { desktop: 64, mobile: 48 } as Pair<number>,
    textOffsetPx: { desktop: 72, mobile: 40 } as Pair<number>,
  },

  /** Seção 1.2 / 1.3 / 1.4. */
  lockup: {
    aspect: 0.748,
    desktop: { kH: 0.46, kW: 0.36, min: 260, max: 540, centerY: 0.47 },
    mobile: { kH: 0.42, kW: 0.62, min: 220, max: 420, centerY: 0.46 },
    landscape: { kH: 0.7, kW: 0.36, min: 200, max: 300, centerY: 0.47 },
    minNameCapPx: 22,
    topMargin: { desktop: { frac: 0.1, px: 56 }, mobile: { frac: 0.1, px: 48 } },
    bottomGapToIndicatorPx: 24,
  },

  /** Seção 1.5. */
  halo: { marginFactor: 0.12 },

  /** Seção 1.7. */
  indicator: {
    zone: { desktop: { w: 120, h: 88 }, mobile: { w: 96, h: 72 } } as Pair<{ w: number; h: number }>,
    lineLengthPx: { desktop: 40, mobile: 32 } as Pair<number>,
    padDiameterPx: { desktop: 5, mobile: 4 } as Pair<number>,
    bottomOffsetPx: { desktop: 28, mobile: 20 } as Pair<number>,
    pulseMs: 900,
    restMs: 1900,
    showAtS: 3.6,
    fadeInMs: 400,
    hideAfterScrollPx: 24,
    showBelowScrollPx: 8,
  },

  /** Seção 2.1–2.4. */
  grid: {
    pitchDivisor: { desktop: 16, mobile: 20 } as Pair<number>,
    pitchMinPx: 14,
    pitchMaxPx: 28,
  },
  trace: {
    bendRadius: 0.25, // × P
    maxBends: { desktop: 3, mobile: 2 } as Pair<number>,
    minSegment: 2, // × P
    minSegmentAfterBend: 1.5, // × P
    minLeadIn: 3, // × P antes da 1ª dobra
    widthFeederPx: { desktop: 1.25, mobile: 1.0 } as Pair<number>,
    widthSecondaryPx: { desktop: 1.0, mobile: 0.75 } as Pair<number>,
    widthLitPx: { desktop: 1.5, mobile: 1.25 } as Pair<number>,
    colorBase: "#07351F",
    colorLit: "#0C5C33",
    alphaFeederDormant: 0.55,
    alphaFeederActive: 1.0,
    alphaSecondary: 0.6,
    alphaStub: 0.45,
    litTailLength: 3, // × P
    residualColor: "#00D85A",
    residualAlpha: 0.25,
    residualTauMs: 500,
  },
  pad: { diameterPx: { desktop: 5, mobile: 4 } as Pair<number> },
  port: { contactWidthPx: { desktop: 2, mobile: 1.5 } as Pair<number>, contactLength: 0.5 /* × P */ },

  /** Seção 2.4–2.10. */
  layout: {
    stubRatio: { desktop: 0.3, mobile: 0.25 } as Pair<number>,
    /** DESVIO (mais restritivo): a direção de arte permite até 2 cruzamentos no desktop; o gerador usa 0. */
    maxCrossings: 0,
    lastBendExtra: { min: 0, max: 3 }, // × P além do halo
    secondaryEndBeyondHalo: { min: 1, max: 8 }, // × P
    busSpacing: 0.5, // × P
    busMinRun: 6, // × P
    clearance: 1, // × P entre trilhas que não são do mesmo barramento
    /** Zonas de silêncio (elipses normalizadas no palco: cx, cy, rx, ry). Seção 2.9. */
    silenceZones: {
      desktop: [
        [0.5, 0.08, 0.05, 0.08],
        [0.09, 0.55, 0.09, 0.07],
        [0.92, 0.48, 0.08, 0.12],
        [0.29, 0.87, 0.06, 0.1],
        [0.72, 0.88, 0.07, 0.09],
      ],
      mobile: [
        [0.88, 0.26, 0.1, 0.07],
        [0.1, 0.79, 0.09, 0.06],
      ],
    } as Pair<ReadonlyArray<readonly [number, number, number, number]>>,
  },

  /** Seção 3. */
  pulse: {
    colors: { head: "#BEFFDB", core: "#00F574", body: "#00D85A", peak: "#FFFFFF" },
    mix: { thin: 0.55, secondary: 0.25, long: 0.15, data: 0.05 },
    dataMinIntervalS: 6,
    trailCooldownS: 1.6,
    portCooldownMs: 700,
    maxEdgeShare: 0.4,
    bodyWidthPx: { desktop: 1.5, mobile: 1.25 } as Pair<number>,
    approachShrink: 0.7,
    approachShrinkDistance: 2, // × P
    thin: {
      length: { desktop: 36, mobile: 24 } as Pair<number>,
      speed: { desktop: 420, mobile: 300 } as Pair<number>,
      trail: { desktop: 90, mobile: 60 } as Pair<number>,
      trailAlpha: 0.3,
      bodyAlpha: 0.85,
      glowPx: { desktop: 20, mobile: 16 } as Pair<number>,
      glowAlpha: 0.4,
    },
    long: {
      length: { desktop: 140, mobile: 90 } as Pair<number>,
      speed: { desktop: 260, mobile: 200 } as Pair<number>,
      trail: { desktop: 160, mobile: 100 } as Pair<number>,
      trailAlpha: 0.2,
      bodyAlpha: 0.55,
      headAlpha: 0.9,
      glowPx: { desktop: 16, mobile: 12 } as Pair<number>,
      glowAlpha: 0.3,
    },
    data: {
      length: { desktop: 10, mobile: 8 } as Pair<number>,
      speed: { desktop: 560, mobile: 420 } as Pair<number>,
      holdMs: 90,
      trail: { desktop: 24, mobile: 16 } as Pair<number>,
      trailAlpha: 0.4,
      bodyAlpha: 0.8,
      glowPx: { desktop: 28, mobile: 20 } as Pair<number>,
      glowAlpha: 0.45,
    },
    secondary: {
      length: { desktop: 28, mobile: 20 } as Pair<number>,
      speed: { desktop: 180, mobile: 140 } as Pair<number>,
      trail: { desktop: 40, mobile: 28 } as Pair<number>,
      alpha: 0.35,
    },
    wave: {
      speed: { desktop: 900, mobile: 640 } as Pair<number>,
      frontPx: 6,
      headAlpha: 0.9,
      decayTauMs: 1400,
    },
    /** Pulsos simultâneos / taxa média por janela (Seção 3.2). */
    limits: {
      xl: { max: 16, rate: 2.0 },
      desktop: { max: 14, rate: 1.8 },
      notebook: { max: 11, rate: 1.5 },
      tablet: { max: 9, rate: 1.2 },
      mobile: { max: 7, rate: 0.9 },
      mobileSmall: { max: 6, rate: 0.8 },
      reduced: { max: 5, rate: 0.6 },
    },
  },

  /** Seção 4. Unidade = altura do símbolo. */
  logo: {
    extrudeDepth: 0.08,
    nameExtrudeDepth: 0.035,
    /** Cunha petróleo: sem bisel (cantos agudos de 12°/20° gerariam espinhos) e levemente recuada. */
    wedgeDepth: 0.07,
    wedgeRecess: 0.004,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    nameBevelThickness: 0.004,
    nameBevelSize: 0.003,
    bevelSegments: { desktop: 3, mobile: 2 } as Pair<number>,
    nameBevelSegments: { desktop: 2, mobile: 1 } as Pair<number>,
    rotationXDeg: 4,
    rotationYDeg: -6,
    /** Altura do canvas WebGL em múltiplos da altura do conjunto (margem para glow e paredes). */
    canvasScale: { w: 1.55, h: 1.3 },
  },
  camera: { fovDeg: 18, near: 0.1, far: 50 },
  light: {
    key: { pos: [-1.2, 1.6, 2.4], color: "#F4F7FA", intensity: 2.2 },
    rimGreen: { pos: [1.8, 1.4, -1.5], color: "#BEFFDB", intensity: 1.4 },
    rimCool: { pos: [-1.8, 0.6, -1.2], color: "#E6EEF2", intensity: 0.8 },
    fill: { pos: [0.8, -0.6, 2.0], color: "#9FB3BF", intensity: 0.35 },
    hemi: { sky: "#1A2A30", ground: "#000000", intensity: 0.25 },
    keyDrift: { amplitude: 0.15, periodS: 17 },
  },
  render: { exposure: 1.0, envMapIntensity: 0.35 },
  /** Seção 4.3 (estado energizado). */
  material: {
    white: { metalness: 0.35, roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.25, emissive: 0.06, envScale: 1 },
    /**
     * DESVIO calibrado por medição (ΔE2000 na captura vs PNG, Seção 4.3): com clearcoat 0,3 e o
     * ambiente refletido cheio, o verde lavava para menta (ΔE até 20). Clearcoat 0,1, rugosidade 0,46
     * (dentro de ±0,1) e reflexo do ambiente a 30 % na face verde devolvem a cor da marca.
     */
    green: { metalness: 0.15, roughness: 0.46, clearcoat: 0.1, clearcoatRoughness: 0.4, emissive: 0.35, envScale: 0.3, albedoScale: 0.6, albedoScaleUpper: 0.6, albedoScaleLower: 0.42 },
    petrol: { color: "#003C48", metalness: 0.2, roughness: 0.5, envScale: 0.25, albedoScale: 0.55 },
    whiteWall: { color: "#5E666D", metalness: 0.5, roughness: 0.4 },
    greenWall: { color: "#0A5A2A", metalness: 0.2, roughness: 0.45, emissive: "#00D85A", emissiveIntensity: 0.08 },
    name: { metalness: 0.3, roughness: 0.35, clearcoat: 0.2, emissive: 0.08, top: "#F8F8F8", bottom: "#E8E8EE" },
    nameWall: { color: "#4A5056", metalness: 0.4, roughness: 0.4 },
    /** Cor "apagada" com que a face frontal se mistura: `mix(dark, oficial, k)` (Seção 4.7). */
    darkColor: "#0B0F14",
    /** Faceta vertical sutil das peças verdes (LOGO-VECTOR.md): à esquerda, +G. */
    greenFacetBoost: 15 / 255,
  },
  /** Seção 4.7: valores por estado (apagado → alimentação → energizado). */
  states: {
    dormant: { exposure: 0.55, key: 0.6, rimGreen: 0.9, rimCool: 0.5, fill: 0.05, hemi: 0.08, env: 0.05, kWhite: 0.1, kGreen: 0.08, kName: 0.06, emissiveGreen: 0, emissiveWhite: 0, contourBase: 0, bloom: 0 },
    feeding: { exposure: 0.8, key: 1.2, rimGreen: 1.2, rimCool: 0.7, fill: 0.2, hemi: 0.15, env: 0.2, kWhite: 0.55, kGreen: 0.5, kName: 0.25, emissiveGreen: 0.12, emissiveWhite: 0.02, contourBase: 0.1, bloom: 0.35 },
    energized: { exposure: 1.0, key: 2.2, rimGreen: 1.4, rimCool: 0.8, fill: 0.35, hemi: 0.25, env: 0.35, kWhite: 1, kGreen: 1, kName: 1, emissiveGreen: 0.25, emissiveWhite: 0.06, contourBase: 0.18, bloom: 0.45 },
  },
  /**
   * DESVIO documentado: sem pós-processamento de bloom (EffectComposer). O "bloom seletivo" vira
   * brilho próprio das faixas de contorno (perfil gaussiano no shader, só na camada de contorno) e
   * sprites aditivos nos pontos quentes — só o que deveria florescer brilha, sem passe de tela cheia.
   */
  bloom: { strength: 0.45, glowWidthPx: { desktop: 4, mobile: 3 } as Pair<number> },

  /** Seção 5. */
  contour: {
    widthPx: { desktop: 1.5, mobile: 1.25 } as Pair<number>,
    insetPx: 0.5,
    speedPxS: { desktop: 320, mobile: 240 } as Pair<number>,
    pulseFraction: 0.12,
    pulseMinPx: { desktop: 40, mobile: 30 } as Pair<number>,
    pulseMaxPx: { desktop: 110, mobile: 80 } as Pair<number>,
    peakHdr: { desktop: 2.2, mobile: 1.6 } as Pair<number>,
    peakHdrReduced: 1.4,
    decayTauMs: 380,
    travelFraction: 0.45,
    fadeOutMs: 250,
    base: 0.18,
    maxLitFraction: { operation: 0.22, peak: 0.6 },
    maxRegionsTraveling: 2,
    cutJumpDelayMs: 120,
    colors: {
      green: { head: "#BEFFDB", tail: "#00F574", end: "#00D85A" },
      white: { head: "#E9FFF2", tail: "#BEFFDB" },
    },
    nameSweep: { widthLetters: 0.6, durationMs: 650, letterDelayMs: 60 },
  },
  arrival: {
    hotCorePx: { desktop: 6, mobile: 5 } as Pair<number>,
    hotGlowPx: { desktop: 22, mobile: 16 } as Pair<number>,
    hotPeak: 1.0,
    hotAttackMs: 60,
    hotDecayMs: 650,
    regionBump: { white: 0.06, green: 0.1 },
    regionAttackMs: 120,
    regionDecayMs: 900,
    bumpCap: 0.15,
    regionMinIntervalMs: 500,
  },
  portIdle: { intensity: 0.3, breathe: 0.08, periodMinS: 3.1, periodMaxS: 4.7 },

  /** Seção 6 (marcos em segundos a partir de t = 0). */
  timeline: {
    rimRise: [0, 0.45],
    traceTips: [0.3, 0.5],
    feederDraw: { start: 0.4, speed: { desktop: 1100, mobile: 800 } as Pair<number>, minS: 0.45, maxS: 1.0, staggerS: 0.035 },
    secondaryDraw: [0.7, 1.9],
    firstPulses: {
      arrivals: [1.55, 1.8, 2.05],
      speedFactor: 1.4,
      ports: {
        desktop: ["L-edge52", "R-edge364", "R-apex"],
        mobile: ["L-edge34", "R-edge364", "R-apex"],
      } as Pair<readonly string[]>,
    },
    reflections: [1.5, 2.5],
    ambientStart: 2.0,
    waveLaunch: 2.4,
    waveArrivals: { left: 2.7, top: 2.76, right: 2.82, bottom: 2.88 },
    exposureRamp: [2.6, 3.4],
    whiteK: [2.7, 3.3],
    greenK: [2.76, 3.4],
    peak: 2.85,
    peakEnd: 3.4,
    contourSettle: 3.5,
    feederAlpha: [2.7, 3.3],
    nameSweep: [3.0, 3.5],
    operationStart: 3.4,
    emissionRamp: [3.4, 5.4],
    emissionRampFrom: 0.4,
    indicator: 3.6,
    /** Fim da intro: daqui para frente é operação pura. */
    end: 5.4,
  },
  /** Seção 6.1. */
  operation: {
    breath: { base: 0.96, a1: 0.025, p1: 7.3, a2: 0.015, p2: 11.9, phase2: 1.3 },
    waveEveryS: [9, 15],
    dataBurstEveryS: [20, 35],
    nameSweepMinS: 20,
    nameSweepChance: 0.3,
    renewEveryS: [18, 30],
    renewOutMs: 600,
    renewInMs: 900,
    renewMaxPerMinuteFraction: 0.15,
    renewQuietMs: 400,
  },

  /** Seção 7.3. */
  quality: {
    dprCap: {
      desktop: { high: 2.0, balanced: 1.5, reduced: 1.0 },
      mobile: { high: 1.75, balanced: 1.5, reduced: 1.0 },
    },
    downgradeFrameMs: 22,
    windowMs: 2000,
    windowsToDowngrade: 3,
    reducedTraceFraction: 0.7,
    /** Tempo máximo esperando o WebGL antes de começar a intro com o fallback SVG. */
    webglWaitMs: 1400,
  },

  /** Indicador / palco: microcopy padrão — nenhum (Seção 1.7). */
  scrollIndicatorLabel: null as string | null,
} as const;

export type HeroCoreConfig = typeof HERO_CORE_CONFIG;

/** Classe do aparelho a partir da janela (Seção 1.2 / 2.7). */
export function resolveDeviceClass(width: number, height: number): DeviceClass {
  if (height < HERO_CORE_CONFIG.stage.shortViewportMaxH && width > height) return "landscape";
  if (width >= 900) return "desktop";
  if (width >= 768) return "tablet";
  return "mobile";
}

export function pick<T>(pair: Pair<T>, device: DeviceClass): T {
  return device === "desktop" ? pair.desktop : pair.mobile;
}

/** Famílias por borda (Seção 2.7): esquerda, direita, topo, base, cantos. */
export interface FamilyCounts {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly corners: number;
}

export function resolveFamilyCounts(device: DeviceClass, width: number): FamilyCounts {
  switch (device) {
    case "desktop":
      if (width >= 1680) return { left: 8, right: 8, top: 5, bottom: 5, corners: 4 };
      if (width >= 1400) return { left: 7, right: 7, top: 4, bottom: 4, corners: 4 };
      return { left: 6, right: 6, top: 3, bottom: 3, corners: 4 };
    case "tablet":
      return { left: 3, right: 3, top: 5, bottom: 4, corners: 2 };
    case "landscape":
      return { left: 4, right: 4, top: 1, bottom: 1, corners: 0 };
    default:
      if (width >= 390) return { left: 2, right: 2, top: 5, bottom: 4, corners: 0 };
      return { left: 2, right: 2, top: 4, bottom: 3, corners: 0 };
  }
}

export function resolvePulseLimits(device: DeviceClass, width: number, quality: QualityLevel) {
  const l = HERO_CORE_CONFIG.pulse.limits;
  if (quality === "reduced") return l.reduced;
  if (device === "desktop") {
    if (width >= 1680) return l.xl;
    if (width >= 1400) return l.desktop;
    return l.notebook;
  }
  if (device === "tablet") return l.tablet;
  if (device === "landscape") return l.mobile;
  return width >= 390 ? l.mobile : l.mobileSmall;
}

export function initialQuality(device: DeviceClass): QualityLevel {
  return device === "desktop" ? "high" : "balanced";
}
