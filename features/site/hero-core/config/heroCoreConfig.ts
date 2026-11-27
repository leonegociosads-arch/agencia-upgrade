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

/**
 * Dono (27/11): "pode acender na potência máxima com 5 segundos". A coreografia calibrada (logo
 * energizada em 3,4 s) é esticada por este fator → energizada em ~4,9 s, fim da intro em ~7,8 s.
 */
export const INTRO_TIME_SCALE = 1.45;
const ts = (seconds: number) => Math.round(seconds * INTRO_TIME_SCALE * 1000) / 1000;

/** Direção de chegada do último segmento de uma alimentadora (rumo à logo). */
export type Approach = "fromLeft" | "fromRight" | "fromTop" | "fromBottom" | "fromBottomLeft" | "fromBottomRight";

/** Valor por classe de aparelho (as 4 classes da Seção 1.2). */
export interface PerDevice<T> {
  readonly desktop: T;
  readonly tablet: T;
  readonly mobile: T;
  readonly landscape: T;
}

/**
 * Faixa de portas (P0 da revisão de 26/11/2026, substitui as 15 portas fixas da Seção 2.5): trecho do
 * contorno REAL (caixa em ref px da logo vetorial) onde o gerador abre portas, uma por linha da
 * subgrade P/2 cujo raio de aproximação toca a logo dentro da caixa. `cap` = portas por aparelho;
 * `bus` = maior barramento (linhas vizinhas a P/2). Regiões proibidas (vão do U, corte verde, cunha,
 * respiro) continuam valendo: um raio que passe por elas é descartado.
 */
export interface PortBand {
  readonly id: string;
  readonly approach: Approach;
  readonly box: readonly [number, number, number, number];
  readonly cap: PerDevice<number>;
  readonly bus: PerDevice<number>;
}

interface Pair<T> {
  readonly desktop: T;
  readonly mobile: T;
}

export const HERO_CORE_CONFIG = {
  /** Semente do gerador de circuitos (Seção 8, `layout.seed`). */
  seed: "upgrade-core-v1",

  stage: {
    /** Fallback de CSS até o JS medir o header de verdade (`--site-header-h`). Seção 1.1. */
    headerFallbackPx: { desktop: 69, mobile: 77 } as Pair<number>,
    minHeightPx: 520,
    maxHeightPx: 1120,
    shortLandscapeMinHeight: 300,
    /** Abaixo desta altura de janela (paisagem) vale a classe "tela baixa". */
    shortViewportMaxH: 560,
    background: "#000000",
    bottomFadePx: { desktop: 64, mobile: 48 } as Pair<number>,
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
    showAtS: 4.2,
    fadeInMs: 400,
    hideAfterScrollPx: 24,
    showBelowScrollPx: 8,
  },

  /** Seção 2.1–2.4. */
  grid: {
    /** v3 (dono, 27/11: dobrar de novo): grade mais fina — P = conjunto/26 (desktop) e /28 (celular). */
    pitchDivisor: { desktop: 26, mobile: 28 } as Pair<number>,
    pitchMinPx: 10,
    pitchMaxPx: 28,
  },
  trace: {
    bendRadius: 0.25, // × P
    /** DESVIO (P0, pedido do dono): 3/2 → 6/4 dobras — roteamento de placa real, com desvios. */
    maxBends: { desktop: 10, mobile: 7 } as Pair<number>,
    minSegment: 2, // × P
    minSegmentAfterBend: 1.0, // × P
    minLeadIn: 2, // × P antes da 1ª dobra
    /**
     * v3 (dono, 27/11): UMA espessura, UMA cor e UMA opacidade estruturais para toda trilha, do
     * começo ao fim (alimentadora, secundária, ramal). Sem trecho mais claro/grosso junto à logo.
     */
    widthPx: { desktop: 1.0, mobile: 0.8 } as Pair<number>,
    colorBase: "#07351F",
    alpha: 0.6,
    residualColor: "#00D85A",
    residualAlpha: 0.3,
    /**
     * Dono (27/11): rastro mais longo — cada ponto da trilha fica aceso ~1,3 s depois que a cabeça
     * passa e vai sumindo suave até zero (curva (1−x)^1,6). Antes: exponencial τ 500 ms (sumia em ~0,5 s).
     */
    residualDurationMs: 1300,
    residualCurve: 1.6,
  },
  pad: { diameterPx: { desktop: 5, mobile: 4 } as Pair<number> },

  /** Seção 2.4–2.10. */
  layout: {
    stubRatio: { desktop: 0.2, mobile: 0.2 } as Pair<number>,
    /** DESVIO (mais restritivo): a direção de arte permite até 2 cruzamentos no desktop; o gerador usa 0. */
    maxCrossings: 0,
    lastBendExtra: { min: 0, max: 6 }, // × P além do halo (varia por trilha: sem "moldura invisível")
    secondaryEndBeyondHalo: { min: 1, max: 8 }, // × P
    busSpacing: 0.5, // × P
    clearance: 1, // × P entre trilhas que não são do mesmo barramento
    /**
     * Zonas de silêncio (elipses normalizadas no palco: cx, cy, rx, ry). Seção 2.9 — P0: 3 no desktop /
     * 2 no celular, raio ~30 % menor. Nelas não há dobra nem pad, e passar por dentro custa caro.
     */
    silenceZones: {
      desktop: [
        [0.09, 0.55, 0.063, 0.05],
        [0.92, 0.48, 0.056, 0.085],
        [0.29, 0.87, 0.042, 0.07],
      ],
      mobile: [
        [0.88, 0.26, 0.07, 0.05],
        [0.1, 0.79, 0.063, 0.042],
      ],
    } as Pair<ReadonlyArray<readonly [number, number, number, number]>>,
    /**
     * Faixas de porta (P0). Total ≈ 2× as 15/9 portas fixas de antes. Caixas medidas no contorno real
     * (raios de 1º contato): perna branca x ≈ 400 (y 345–725), topo inclinado branco (x 408–548),
     * curva inferior esquerda (45°), chanfro verde (x 712–885), borda direita verde (sem o corte,
     * y 355–412), curva inferior direita (45°), base das letras (y ≈ 990) e pontas do nome.
     */
    portBands: [
      { id: "Lw", approach: "fromLeft", box: [395, 345, 426, 730], cap: { desktop: 20, tablet: 10, mobile: 7, landscape: 9 }, bus: { desktop: 5, tablet: 4, mobile: 3, landscape: 4 } },
      { id: "Lt", approach: "fromTop", box: [408, 330, 548, 410], cap: { desktop: 6, tablet: 4, mobile: 5, landscape: 2 }, bus: { desktop: 3, tablet: 3, mobile: 3, landscape: 2 } },
      { id: "Lc", approach: "fromBottomLeft", box: [398, 670, 470, 790], cap: { desktop: 4, tablet: 2, mobile: 2, landscape: 2 }, bus: { desktop: 2, tablet: 2, mobile: 2, landscape: 2 } },
      { id: "Gt", approach: "fromTop", box: [712, 174, 886, 292], cap: { desktop: 12, tablet: 7, mobile: 9, landscape: 4 }, bus: { desktop: 4, tablet: 3, mobile: 3, landscape: 3 } },
      { id: "Gr", approach: "fromRight", box: [884, 176, 900, 352], cap: { desktop: 10, tablet: 6, mobile: 3, landscape: 5 }, bus: { desktop: 5, tablet: 3, mobile: 3, landscape: 4 } },
      { id: "Gl", approach: "fromRight", box: [878, 416, 900, 700], cap: { desktop: 15, tablet: 8, mobile: 5, landscape: 7 }, bus: { desktop: 5, tablet: 4, mobile: 3, landscape: 4 } },
      { id: "Gc", approach: "fromBottomRight", box: [836, 640, 900, 790], cap: { desktop: 4, tablet: 2, mobile: 2, landscape: 2 }, bus: { desktop: 2, tablet: 2, mobile: 2, landscape: 2 } },
      { id: "Nb", approach: "fromBottom", box: [322, 980, 932, 993], cap: { desktop: 14, tablet: 9, mobile: 11, landscape: 3 }, bus: { desktop: 2, tablet: 2, mobile: 2, landscape: 1 } },
      { id: "Nl", approach: "fromLeft", box: [316, 912, 330, 988], cap: { desktop: 2, tablet: 2, mobile: 1, landscape: 1 }, bus: { desktop: 2, tablet: 2, mobile: 1, landscape: 1 } },
      { id: "Nr", approach: "fromRight", box: [918, 912, 936, 988], cap: { desktop: 2, tablet: 2, mobile: 1, landscape: 1 }, bus: { desktop: 2, tablet: 2, mobile: 1, landscape: 1 } },
    ] as readonly PortBand[],
    /**
     * Mínimo de alimentadoras antes de tentar outra variante do sorteio (v3: o dono pediu ~4× as 15/9
     * da 1ª versão; mira ~60 desktop / ~36 celular, retentativa só se ficar claramente abaixo).
     */
    feederTarget: { desktop: 56, tablet: 40, mobile: 34, landscape: 28 } as PerDevice<number>,
    /** Secundárias (pontas soltas na periferia): poucas — a densidade vem das alimentadoras. */
    secondaries: { desktop: 6, tablet: 4, mobile: 2, landscape: 2 } as PerDevice<number>,
  },

  /**
   * Roteador octilinear (P0.2): A* na subgrade P/2 com custo — comprimento + dobra de 90° (3 × P) +
   * dobra de 45° (1,5 × P) + ruído suave (desvios orgânicos) + "componentes" invisíveis (ilhas que as
   * trilhas contornam, como numa placa). Trilhas do mesmo barramento se atraem (correm juntas a P/2).
   */
  router: {
    bend90: 3, // × P
    bend45: 1.5, // × P
    noise: 1.3, // amplitude do ruído de custo (0 = só geometria)
    noiseScale: 3.5, // × P (tamanho das "manchas" de custo)
    silenceCost: 2.5, // multiplicador ao atravessar zona de silêncio
    busAttract: 0.72, // multiplicador de custo correndo a P/2 de uma linha do mesmo barramento
    sameBusMinGap: 0.65, // × P/2 (linhas do barramento em diagonal ficam a 0,71 × P/2)
    /** Desvio intermediário: probabilidade de a trilha passar por um ponto fora da linha reta. */
    waypointChance: { desktop: 0.6, tablet: 0.45, mobile: 0.3, landscape: 0.35 } as PerDevice<number>,
    /** Quão longe da linha da porta nasce a trilha (× altura no desktop): mais longe = mais desvios. */
    startSpread: 0.38,
    waypointOffset: [1.5, 4], // × P, perpendicular à linha início→porta
    keepouts: { desktop: 9, tablet: 5, mobile: 3, landscape: 3 } as PerDevice<number>,
    keepoutSize: [2, 4.5], // × P
    /** Corredor reservado à frente de cada porta (× P além do halo): ninguém atravessa a chegada alheia. */
    corridor: 3.5,
    /** Faixa em volta do halo (× P) onde andar custa `moatCost`× — trilhas chegam radiais. */
    moatWidth: 6,
    moatCost: 2.0,
    /** Custo (× P) de atravessar a linha porta→início de uma porta ainda não roteada. */
    unroutedLineCost: 12,
    maxExpansions: 6000,
  },

  /** Seção 3. */
  pulse: {
    colors: { head: "#BEFFDB", core: "#00F574", body: "#00D85A", peak: "#FFFFFF" },
    mix: { thin: 0.55, secondary: 0.25, long: 0.15, data: 0.05 },
    dataMinIntervalS: 6,
    /** P0.3: cada alimentadora tem o seu relógio; nenhuma trilha repete antes de 3 s. */
    trailCooldownS: 3.0,
    portCooldownMs: 700,
    maxEdgeShare: 0.35,
    /** Espaçamento mínimo entre DUAS emissões quaisquer (nada sai "em lote"). */
    minSpacingMs: 90,
    /** Taxa de cada alimentadora = média × (0,7–1,3); intervalo = média × (0,4 + 1,2 × sorteio). */
    feederRateJitter: [0.7, 1.3],
    /** Quanto da taxa é dividida IGUALMENTE entre as bordas (o resto, por trilha). 0 = só por trilha. */
    sideBalance: 0.65,
    intervalJitter: [0.4, 1.2],
    bodyWidthPx: { desktop: 1.5, mobile: 1.25 } as Pair<number>,
    approachShrink: 0.7,
    approachShrinkDistance: 2, // × P
    /** Dono (27/11): depois de chegar, o brilho da cabeça se apaga em ~3 × P (sem corte seco). */
    arrivalFadePitches: 3,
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
    /** Pulsos simultâneos / taxa média (pulsos/s) — P0.3: proporcionais ao dobro de alimentadoras. */
    limits: {
      xl: { max: 44, rate: 6.4 },
      desktop: { max: 40, rate: 6.0 },
      notebook: { max: 36, rate: 5.6 },
      tablet: { max: 28, rate: 5.0 },
      /** Medido em 26/11: com 1,6/s o celular ficava sem pulso na tela em ~26 % dos quadros. */
      mobile: { max: 20, rate: 4.4 },
      mobileSmall: { max: 18, rate: 4.0 },
      reduced: { max: 12, rate: 2.0 },
    },
  },

  /** Seção 4. Unidade = altura do símbolo. */
  logo: {
    extrudeDepth: 0.08,
    /** P2.1: nome mais fino (paredes altas + cinza davam cara de "WordArt"). */
    nameExtrudeDepth: 0.018,
    /** Cunha petróleo: sem bisel (cantos agudos de 12°/20° gerariam espinhos) e levemente recuada. */
    wedgeDepth: 0.07,
    wedgeRecess: 0.004,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    nameBevelThickness: 0.003,
    nameBevelSize: 0.003,
    bevelSegments: { desktop: 3, mobile: 2 } as Pair<number>,
    nameBevelSegments: { desktop: 2, mobile: 1 } as Pair<number>,
    /** P1.1/P2.1: pose mais frontal (4°/−6° expunha a parede da peça verde junto ao corte e o nome). */
    rotationXDeg: 2.5,
    rotationYDeg: -3,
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
    /** P2.2: parede da perna branca mais escura (o claro lia como contorno de adesivo). */
    whiteWall: { color: "#3A4046", metalness: 0.5, roughness: 0.4 },
    /** P1.1: paredes verdes quase pretas e sem emissão (some a faixa clara na quina do corte). */
    greenWall: { color: "#05301A", metalness: 0.2, roughness: 0.5, emissive: "#00D85A", emissiveIntensity: 0 },
    name: { metalness: 0.3, roughness: 0.35, clearcoat: 0.2, emissive: 0.08, top: "#F8F8F8", bottom: "#E8E8EE" },
    nameWall: { color: "#1C2024", metalness: 0.4, roughness: 0.45 },
    /** Cor "apagada" com que a face frontal se mistura: `mix(dark, oficial, k)` (Seção 4.7). */
    darkColor: "#0B0F14",
    /** Faceta vertical sutil das peças verdes (LOGO-VECTOR.md): à esquerda, +G. */
    greenFacetBoost: 15 / 255,
  },
  /** Seção 4.7: valores por estado (apagado → alimentação → energizado). */
  states: {
    /**
     * Dono (27/11): começar ESCURO. O rim do apagado caiu de 0,9/0,5 para 0,3/0,15 — a silhueta mal se
     * insinua e a luz vem da energia que chega, não de um contorno aceso antes de tudo.
     */
    dormant: { exposure: 0.55, key: 0.6, rimGreen: 0.3, rimCool: 0.15, fill: 0.05, hemi: 0.08, env: 0.05, kWhite: 0.1, kGreen: 0.08, kName: 0.04, emissiveGreen: 0, emissiveWhite: 0, contourBase: 0, bloom: 0 },
    /** P2.4: k branco 0,55 → 0,35 e mais luz/ambiente — sem o estágio "plástico cinza". */
    feeding: { exposure: 0.8, key: 1.5, rimGreen: 1.2, rimCool: 0.7, fill: 0.2, hemi: 0.15, env: 0.3, kWhite: 0.35, kGreen: 0.5, kName: 0.25, emissiveGreen: 0.12, emissiveWhite: 0.02, contourBase: 0.08, bloom: 0.35 },
    energized: { exposure: 1.0, key: 2.2, rimGreen: 1.4, rimCool: 0.8, fill: 0.35, hemi: 0.25, env: 0.35, kWhite: 1, kGreen: 1, kName: 1, emissiveGreen: 0.25, emissiveWhite: 0.06, contourBase: 0.12, bloom: 0.45 },
  },
  /**
   * DESVIO documentado: sem pós-processamento de bloom (EffectComposer). O "bloom seletivo" vira
   * brilho próprio das faixas de contorno (perfil gaussiano no shader, só na camada de contorno) e
   * sprites aditivos nos pontos quentes — só o que deveria florescer brilha, sem passe de tela cheia.
   */
  bloom: { strength: 0.45, glowWidthPx: { desktop: 4, mobile: 3 } as Pair<number> },
  /** Opacidade máxima do contorno da logo VETORIAL no apagado (era 0,28 fixo: "cinza com contorno claro"). */
  fallbackRimMax: 0.1,

  /** Seção 5. */
  contour: {
    widthPx: { desktop: 1.5, mobile: 1.25 } as Pair<number>,
    insetPx: 0.5,
    speedPxS: { desktop: 320, mobile: 240 } as Pair<number>,
    pulseFraction: 0.12,
    pulseMinPx: { desktop: 40, mobile: 30 } as Pair<number>,
    pulseMaxPx: { desktop: 110, mobile: 80 } as Pair<number>,
    /** P2.3: pico mais contido e frente/cauda suaves no perfil (sem bloco de "neon"). */
    peakHdr: { desktop: 1.8, mobile: 1.5 } as Pair<number>,
    peakHdrReduced: 1.3,
    decayTauMs: 380,
    /** Fração do corpo em que a frente sobe suave (0 = borda dura). */
    frontSoftness: 0.35,
    travelFraction: 0.45,
    fadeOutMs: 250,
    base: 0.12,
    /** P0.4: corpos acesos ≤ 30 % em operação (com reação local a cada chegada) e ≤ 40 % no pico. */
    maxLitFraction: { operation: 0.3, peak: 0.4 },
    maxRegionsTraveling: 3,
    /**
     * P0.4: toda chegada gera um lampejo LOCAL curto em volta da porta; a luz viajando longe pelo
     * contorno só sai de tempos em tempos (4–7 s), sorteada.
     */
    local: { lengthPx: [18, 28], travelFraction: 0.12, decayTauMs: 300, peakScale: 0.8 },
    travelEveryS: [4, 7],
    cutJumpDelayMs: 120,
    colors: {
      green: { head: "#BEFFDB", tail: "#00F574", end: "#00D85A" },
      white: { head: "#E9FFF2", tail: "#BEFFDB" },
    },
    nameSweep: { widthLetters: 0.6, durationMs: 650, letterDelayMs: 60 },
  },
  arrival: {
    hotCorePx: { desktop: 5, mobile: 4 } as Pair<number>,
    /** P0.4/P2.5: ponto quente menor (22 → 14 px) — não vira "estrelinha". */
    hotGlowPx: { desktop: 14, mobile: 11 } as Pair<number>,
    hotPeak: 1.0,
    hotAttackMs: 60,
    hotDecayMs: 650,
    regionBump: { white: 0.06, green: 0.1 },
    regionAttackMs: 120,
    regionDecayMs: 900,
    bumpCap: 0.15,
    regionMinIntervalMs: 250,
  },
  /**
   * v3 (dono, 27/11): porta em repouso APAGADA (nenhum brilho parado na ponta junto à logo); só a
   * chegada de um pulso acende o ponto quente, que some em ~650 ms.
   */
  portIdle: { intensity: 0, breathe: 0, periodMinS: 3.1, periodMaxS: 4.7, recentS: 2 },

  /**
   * Seção 6 (marcos em segundos a partir de t = 0). Dono (27/11): a logo pode chegar à potência máxima
   * em ~5 s — a coreografia inteira foi esticada por `INTRO_TIME_SCALE` (marcos, durações e velocidade
   * de desenho na mesma proporção, para tudo continuar sincronizado). Base = valores calibrados da v3.
   */
  timeline: {
    rimRise: [0, ts(0.9)],
    traceTips: [ts(0.3), ts(0.5)],
    feederDraw: { start: ts(0.4), speed: { desktop: 1100 / INTRO_TIME_SCALE, mobile: 800 / INTRO_TIME_SCALE } as Pair<number>, minS: ts(0.45), maxS: ts(1.0), staggerS: ts(0.035) },
    secondaryDraw: [ts(0.7), ts(1.9)],
    /** 1ª transmissão: três pulsos isolados, de lados diferentes. */
    firstPulses: {
      arrivals: [ts(1.55), ts(1.8), ts(2.05)],
      speedFactor: 1.4,
      sides: ["left", "right", "top"] as readonly ("left" | "right" | "top" | "bottom")[],
    },
    reflections: [ts(1.5), ts(2.5)],
    ambientStart: ts(2.0),
    /** Marco da fase "activated" (rótulo `activate`). */
    activate: ts(2.4),
    /**
     * P0.3: a onda simultânea virou CHEGADAS ESCALONADAS — pulsos finos de todos os lados chegando em
     * horários sorteados dentro da janela, com intervalo mínimo entre chegadas.
     */
    activationArrivals: {
      window: [ts(2.55), ts(3.25)] as readonly [number, number],
      count: { desktop: [14, 16], mobile: [10, 12] } as Pair<readonly [number, number]>,
      minGapMs: 50 * INTRO_TIME_SCALE,
    },
    exposureRamp: [ts(2.6), ts(3.4)],
    whiteK: [ts(2.7), ts(3.3)],
    greenK: [ts(2.76), ts(3.4)],
    peak: ts(2.85),
    peakEnd: ts(3.4),
    contourSettle: ts(3.5),
    feederAlpha: [ts(2.7), ts(3.3)],
    nameSweep: [ts(3.0), ts(3.5)],
    operationStart: ts(3.4),
    emissionRamp: [ts(3.4), ts(5.4)],
    emissionRampFrom: 0.4,
    indicator: ts(4.2),
    /** Fim da intro: daqui para frente é operação pura. */
    end: ts(5.4),
  },
  /** Seção 6.1. */
  operation: {
    breath: { base: 0.96, a1: 0.025, p1: 7.3, a2: 0.015, p2: 11.9, phase2: 1.3 },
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
      // dono (27/11, fluidez no celular): teto 1,75 → 1,5 no modo alto
      mobile: { high: 1.5, balanced: 1.25, reduced: 1.0 },
    },
    downgradeFrameMs: 22,
    /** Intervalo estável perto de 33,3 ms = tela a 30 Hz / economia de energia: não é lentidão. */
    vsyncLockedMs: 33.33,
    vsyncToleranceMs: 2,
    vsyncJitterMs: 2.5,
    windowMs: 2000,
    windowsToDowngrade: 3,
    reducedTraceFraction: 0.7,
    /** Tempo máximo esperando o WebGL antes de começar a intro com o fallback SVG. */
    webglWaitMs: 1400,
    /**
     * Dono (27/11, "máximo de fluidez no mobile"): no modo leve (toque ou tela < 900 px) a logo é a
     * vetorial 2D — sem carregar o Three.js. `true` devolve o 3D ao celular.
     */
    webglOnLite: false,
  },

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

/** Valor de uma tabela por aparelho. */
export function perDevice<T>(table: PerDevice<T>, device: DeviceClass): T {
  return table[device];
}

/**
 * Portas por faixa no aparelho (P0: "portas disponíveis por lado" substitui a contagem por família).
 * Telas desktop maiores ganham +1 na lateral branca e na lateral verde inferior.
 */
export function resolvePortCaps(device: DeviceClass, width: number): Map<string, { cap: number; bus: number }> {
  const out = new Map<string, { cap: number; bus: number }>();
  for (const band of HERO_CORE_CONFIG.layout.portBands) {
    let cap = band.cap[device];
    if (device === "desktop" && width >= 1680 && (band.id === "Lw" || band.id === "Gl")) cap += 1;
    out.set(band.id, { cap, bus: band.bus[device] });
  }
  return out;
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
