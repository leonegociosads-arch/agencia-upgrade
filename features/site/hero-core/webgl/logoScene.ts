/**
 * Logo 3D da Hero (Seção 4/5) — único arquivo que importa `three`; carregado por `import()` dinâmico
 * no cliente (fora do bundle inicial).
 *
 * - Geometria: ExtrudeGeometry a partir dos paths da reconstrução vetorial fiel (uma malha por região:
 *   perna branca, cunha petróleo, duas peças verdes, nome). Bisel com `bevelOffset = −bevelSize`: a
 *   silhueta externa continua EXATAMENTE a do vetor (o bisel cresce para dentro). A cunha não tem
 *   bisel (cantos agudos de 12°/20° gerariam espinhos) e fica levemente recuada.
 * - Materiais PBR por região; face frontal com o degradê AMOSTRADO do PNG calculado por pixel no
 *   shader, misturado com o escuro (#0B0F14) pelo fator k do estado (Seção 4.7).
 * - Câmera/pose idênticas à projeção de `stageLayout` (mesmo FOV, distância e rotação) → portas e
 *   contornos alinhados com as trilhas SVG/Canvas.
 * - Contornos energizados: faixas (ribbons) sobre a crista do bisel com o mesmo modelo de luz do JS
 *   (`LogoEnergy`), brilho próprio (perfil gaussiano) no lugar de bloom de tela cheia.
 */

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { HERO_CORE_CONFIG, pick, type DeviceClass, type QualityLevel } from "../config/heroCoreConfig";
import { getLogoGeometry } from "../brand/logoGeometry";
import { UPGRADE_LOGO_FRAME, UPGRADE_LOGO_REGIONS, type LogoRegionId } from "../brand/upgradeLogoPaths";
import { pointInPolygon, type Pt } from "../brand/svgPath";
import { UNITS_PER_REF, type StageLayout } from "../layout/stageLayout";
import { MAX_CONTOUR_PULSES, regionKeyOf, type LogoEnergy } from "../energy/logoEnergy";

const C = HERO_CORE_CONFIG;
const [LCX, LCY] = UPGRADE_LOGO_FRAME.logoCenter;
const toWorld = (x: number, y: number): THREE.Vector2 => new THREE.Vector2((x - LCX) * UNITS_PER_REF, (LCY - y) * UNITS_PER_REF);

export interface LogoSceneFrame {
  now: number;
  exposure: number;
  key: number;
  rimGreen: number;
  rimCool: number;
  fill: number;
  hemi: number;
  env: number;
  kWhite: number;
  kGreen: number;
  kName: number;
  emissiveGreen: number;
  emissiveWhite: number;
  contourBase: number;
  glow: number;
  portActivation: number;
  breathing: boolean;
  energy: number;
  /** deslocamento da key light em operação (Seção 4.4: "respira" de lugar) */
  keyDrift: number;
}

interface FaceUniforms {
  uGradFrom: { value: THREE.Vector2 };
  uGradTo: { value: THREE.Vector2 };
  uColorA: { value: THREE.Color };
  uColorB: { value: THREE.Color };
  uDark: { value: THREE.Color };
  uK: { value: number };
  uEmissive: { value: number };
  uEmissiveFromColor: { value: number };
  uFacetX: { value: number };
  uFacetBoost: { value: number };
  uSweep: { value: Float32Array };
  uLetterX0: { value: Float32Array };
  uLetterX1: { value: Float32Array };
  uIsName: { value: number };
  uAlbedo: { value: number };
}

function faceMaterial(opts: {
  gradFrom: THREE.Vector2;
  gradTo: THREE.Vector2;
  colorA: string;
  colorB: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  emissiveFromColor: boolean;
  facetX?: number;
  isName?: boolean;
  letterBounds?: { x0: Float32Array; x1: Float32Array };
  albedoScale?: number;
}): { material: THREE.MeshPhysicalMaterial; uniforms: FaceUniforms } {
  const uniforms: FaceUniforms = {
    uGradFrom: { value: opts.gradFrom },
    uGradTo: { value: opts.gradTo },
    uColorA: { value: new THREE.Color(opts.colorA) },
    uColorB: { value: new THREE.Color(opts.colorB) },
    uDark: { value: new THREE.Color(C.material.darkColor) },
    uK: { value: 0.1 },
    uEmissive: { value: 0 },
    uEmissiveFromColor: { value: opts.emissiveFromColor ? 1 : 0 },
    uFacetX: { value: opts.facetX ?? -1e6 },
    uFacetBoost: { value: C.material.greenFacetBoost },
    uSweep: { value: new Float32Array(7).fill(-1) },
    uLetterX0: { value: opts.letterBounds?.x0 ?? new Float32Array(7) },
    uLetterX1: { value: opts.letterBounds?.x1 ?? new Float32Array(7) },
    uIsName: { value: opts.isName ? 1 : 0 },
    uAlbedo: { value: opts.albedoScale ?? 1 },
  };
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: opts.metalness,
    roughness: opts.roughness,
    clearcoat: opts.clearcoat,
    clearcoatRoughness: opts.clearcoatRoughness,
    emissive: 0x000000,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObjPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObjPos = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vObjPos;
uniform vec2 uGradFrom; uniform vec2 uGradTo;
uniform vec3 uColorA; uniform vec3 uColorB; uniform vec3 uDark;
uniform float uK; uniform float uEmissive; uniform float uEmissiveFromColor;
uniform float uFacetX; uniform float uFacetBoost;
uniform float uSweep[7]; uniform float uLetterX0[7]; uniform float uLetterX1[7]; uniform float uIsName; uniform float uAlbedo;
vec3 hcBrand;`,
      )
      .replace(
        "vec4 diffuseColor = vec4( diffuse, opacity );",
        `vec2 hcD = uGradTo - uGradFrom;
float hcT = clamp(dot(vObjPos.xy - uGradFrom, hcD) / max(dot(hcD, hcD), 1e-6), 0.0, 1.0);
hcBrand = mix(uColorA, uColorB, hcT);
if (vObjPos.x < uFacetX) hcBrand.g = min(1.0, hcBrand.g + uFacetBoost);
vec4 diffuseColor = vec4(mix(uDark, hcBrand * uAlbedo, pow(uK, 2.2)), opacity); // mistura perceptual (sRGB)`,
      )
      .replace(
        "vec3 totalEmissiveRadiance = emissive;",
        `vec3 totalEmissiveRadiance = emissive + mix(vec3(1.0), hcBrand, uEmissiveFromColor) * uEmissive;
if (uIsName > 0.5) {
  for (int i = 0; i < 7; i++) {
    if (uSweep[i] < 0.0) continue;
    float x0 = uLetterX0[i]; float x1 = uLetterX1[i];
    if (vObjPos.x < x0 - 0.002 || vObjPos.x > x1 + 0.002) continue;
    float w = x1 - x0; float band = 0.6 * w;
    float c = mix(x0 - band, x1 + band, uSweep[i]);
    float k = 1.0 - smoothstep(0.0, band * 0.5, abs(vObjPos.x - c));
    totalEmissiveRadiance += vec3(0.9, 1.0, 0.95) * k * 0.55 * (1.0 - 0.6 * uSweep[i]);
  }
}`,
      );
  };
  // Chave de cache própria: os mesmos chunks com uniforms diferentes por região.
  material.customProgramCacheKey = () => `hc-face-${opts.isName ? "name" : "sym"}`;
  return { material, uniforms };
}

const RIBBON_VERT = /* glsl */ `
attribute float aS; attribute float aSide; attribute float aKind; attribute float aContour;
varying float vS; varying float vSide; varying float vKind; varying float vContour;
void main() {
  vS = aS; vSide = aSide; vKind = aKind; vContour = aContour;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const RIBBON_FRAG = /* glsl */ `
#define MAXP ${MAX_CONTOUR_PULSES}
uniform float uNow; uniform float uBase; uniform float uGlow; uniform float uEnergy; uniform float uTau; uniform float uFade;
uniform float uHalfPx; uniform float uCoreHalfPx; uniform float uGlowPx;
uniform vec4 uP0[MAXP]; // contour, s0, dir, start
uniform vec4 uP1[MAXP]; // speed, length, maxTravel, peak
uniform float uPerim[4];
varying float vS; varying float vSide; varying float vKind; varying float vContour;
float perimOf(float c) { return c < 0.5 ? uPerim[0] : (c < 1.5 ? uPerim[1] : (c < 2.5 ? uPerim[2] : uPerim[3])); }
void main() {
  if (vKind > 1.5) discard; // cunha petróleo nunca acende
  float perim = perimOf(vContour);
  float lit = 0.0;
  for (int i = 0; i < MAXP; i++) {
    vec4 a = uP0[i]; vec4 b = uP1[i];
    if (b.w <= 0.0 || abs(a.x - vContour) > 0.5) continue;
    float age = uNow - a.w; if (age < 0.0) continue;
    float traveled = min(b.z, age * b.x);
    float head = a.y + a.z * traveled;
    float d = a.z * (head - vS);
    d = mod(mod(d, perim) + perim, perim);
    if (d > traveled + 0.5) continue;
    float tEnd = b.z / b.x;
    float fade = age > tEnd ? max(0.0, 1.0 - (age - tEnd) / uFade) : 1.0;
    float fr = clamp(d / max(1e-6, ${C.contour.frontSoftness.toFixed(3)} * b.y), 0.0, 1.0);
    float v = d <= b.y ? (1.0 - 0.35 * (d / b.y)) * fr * fr * (3.0 - 2.0 * fr) : 0.65 * exp(-((d - b.y) / b.x) / uTau);
    lit = max(lit, v * b.w * fade);
  }
  float dpx = abs(vSide) * uHalfPx;
  float core = 1.0 - smoothstep(uCoreHalfPx - 0.35, uCoreHalfPx + 0.6, dpx);
  float glow = exp(-2.2 * (dpx * dpx) / (uGlowPx * uGlowPx));
  float I = (uBase + lit) * uEnergy;
  vec3 col;
  if (vKind < 0.5) {
    // perna branca: luz quase branca (nunca verde saturado em volta do branco)
    col = mix(vec3(0.62, 0.78, 0.70), vec3(0.82, 1.0, 0.89), clamp(lit, 0.0, 1.0));
  } else {
    vec3 tail = mix(vec3(0.0, 0.69, 0.10), vec3(0.0, 0.91, 0.17), clamp(lit * 1.5, 0.0, 1.0));
    col = mix(tail, vec3(0.51, 1.0, 0.70), clamp(lit - 0.8, 0.0, 1.0));
  }
  vec3 outc = col * (core * I + glow * lit * uGlow * 0.32 * uEnergy);
  float a = clamp(max(outc.r, max(outc.g, outc.b)), 0.0, 1.0);
  gl_FragColor = vec4(outc, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const HOT_VERT = /* glsl */ `
attribute float aI; attribute float aWhite;
uniform float uSize; uniform float uDpr;
varying float vI; varying float vWhite;
void main() {
  vI = aI; vWhite = aWhite;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uSize * uDpr;
}`;

const HOT_FRAG = /* glsl */ `
uniform float uCoreRatio;
varying float vI; varying float vWhite;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0 || vI <= 0.001) discard;
  float core = 1.0 - smoothstep(uCoreRatio * 0.6, uCoreRatio, r);
  float glow = exp(-6.0 * r * r) * 0.55;
  vec3 col = mix(vec3(0.51, 1.0, 0.70), vec3(0.82, 1.0, 0.89), vWhite);
  // ponto quente em repouso (≈0,3) é só brilho suave; o núcleo nítido aparece na chegada
  vec3 outc = col * (core * smoothstep(0.32, 0.9, vI) + glow) * vI;
  gl_FragColor = vec4(outc, clamp(max(outc.r, max(outc.g, outc.b)), 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const ADDITIVE = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
} as const;

export class LogoScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(18, 1, 0.1, 50);
  private readonly group = new THREE.Group();
  private readonly lights: {
    key: THREE.DirectionalLight;
    rimGreen: THREE.DirectionalLight;
    rimCool: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
    hemi: THREE.HemisphereLight;
  };
  private readonly faces: Array<{ region: LogoRegionId | "name"; uniforms: FaceUniforms; material: THREE.MeshPhysicalMaterial; envScale?: number }> = [];
  private readonly walls: THREE.MeshStandardMaterial[] = [];
  private readonly wallInfo = new Map<THREE.MeshStandardMaterial, { base: THREE.Color; k: "white" | "green" | "name" }>();
  private greenWall: THREE.MeshStandardMaterial | null = null;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private envTexture: THREE.Texture | null = null;
  private pmrem: THREE.PMREMGenerator | null = null;
  private ribbon: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | null = null;
  private readonly ribbonUniforms = {
    uNow: { value: 0 },
    uBase: { value: 0 },
    uGlow: { value: 0 },
    uEnergy: { value: 1 },
    uTau: { value: C.contour.decayTauMs / 1000 },
    uFade: { value: C.contour.fadeOutMs / 1000 },
    uHalfPx: { value: 6 },
    uCoreHalfPx: { value: 0.75 },
    uGlowPx: { value: 5 },
    uP0: { value: Array.from({ length: MAX_CONTOUR_PULSES }, () => new THREE.Vector4()) },
    uP1: { value: Array.from({ length: MAX_CONTOUR_PULSES }, () => new THREE.Vector4()) },
    uPerim: { value: new Float32Array(4) },
  };
  private hot: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial> | null = null;
  private hotIds: string[] = [];
  private readonly hotUniforms = { uSize: { value: 22 }, uDpr: { value: 1 }, uCoreRatio: { value: 0.27 } };
  private readonly sweep = new Float32Array(7);
  private layout: StageLayout;
  private dpr = 1;
  private disposed = false;
  private quality: QualityLevel;
  /** contorno (índice no LogoEnergy) → índice no ribbon (0..3) */
  private readonly contourSlot = new Map<number, number>();
  onContextLost: (() => void) | null = null;
  readonly canvas: HTMLCanvasElement;

  constructor(
    host: HTMLElement,
    layout: StageLayout,
    private readonly energy: LogoEnergy,
    quality: QualityLevel,
    dpr: number,
  ) {
    this.layout = layout;
    this.quality = quality;
    this.dpr = dpr;
    this.canvas = document.createElement("canvas");
    this.canvas.setAttribute("aria-hidden", "true");
    host.appendChild(this.canvas);
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, powerPreference: "high-performance", premultipliedAlpha: true });
    this.renderer.setClearColor(0x000000, 0);
    // Checagem de erro de shader custa ~130 ms (getProgramInfoLog) na 1ª compilação: só em desenvolvimento.
    this.renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.canvas.addEventListener("webglcontextlost", this.handleLost, false);

    const L = C.light;
    const dir = (cfg: { pos: readonly number[]; color: string; intensity: number }) => {
      const l = new THREE.DirectionalLight(cfg.color, cfg.intensity);
      l.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      this.scene.add(l);
      return l;
    };
    this.lights = {
      key: dir(L.key),
      rimGreen: dir(L.rimGreen),
      rimCool: dir(L.rimCool),
      fill: dir(L.fill),
      hemi: new THREE.HemisphereLight(L.hemi.sky, L.hemi.ground, L.hemi.intensity),
    };
    this.scene.add(this.lights.hemi);
    this.buildMeshes(layout.device);
    this.scene.add(this.group);
    this.resize(layout, dpr);
  }

  private handleLost = (e: Event) => {
    e.preventDefault();
    this.onContextLost?.();
  };

  /**
   * Etapas pesadas fora do construtor, cada uma numa tarefa (revisão técnica item 2): ambiente PMREM no
   * ócio e compilação dos shaders com `compileAsync` (KHR_parallel_shader_compile quando existe). O 1º
   * `render` depois disso não compila nada — sem o quadro longo de ~1,3 s.
   */
  async prepare(idle: () => Promise<void>): Promise<void> {
    await idle();
    if (this.disposed) return;
    this.setupEnvironment();
    await idle();
    if (this.disposed) return;
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  private setupEnvironment() {
    if (this.quality === "reduced" || this.envTexture) return;
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.envTexture = this.pmrem.fromScene(room, 0.04).texture;
    room.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose?.();
    });
    this.scene.environment = this.envTexture;
  }

  private buildMeshes(device: DeviceClass) {
    const geo = getLogoGeometry();
    const regionPoly = new Map(geo.regions.map((r) => [r.id, r]));
    const bevelSeg = this.quality === "reduced" ? 1 : pick(C.logo.bevelSegments, device);
    const nameBevelSeg = this.quality === "reduced" ? 1 : pick(C.logo.nameBevelSegments, device);
    const shapeOf = (id: LogoRegionId) => {
      const r = regionPoly.get(id)!;
      const shape = new THREE.Shape(simplify(r.outer).map(([x, y]) => toWorld(x, y)));
      for (const h of r.holes) shape.holes.push(new THREE.Path(simplify(h).map(([x, y]) => toWorld(x, y))));
      return shape;
    };
    const M = C.material;
    const extrude = (shapes: THREE.Shape[], depth: number, bevel: { t: number; s: number; seg: number } | null) => {
      const g = new THREE.ExtrudeGeometry(shapes, {
        depth,
        bevelEnabled: !!bevel,
        bevelThickness: bevel?.t ?? 0,
        bevelSize: bevel?.s ?? 0,
        bevelOffset: bevel ? -bevel.s : 0,
        bevelSegments: bevel?.seg ?? 0,
        curveSegments: 1,
      });
      // face frontal em z = 0
      g.translate(0, 0, -(depth + (bevel?.t ?? 0)));
      this.geometries.push(g);
      return g;
    };
    const wall = (color: string, metalness: number, roughness: number, k: "white" | "green" | "name", emissive?: string, emissiveIntensity = 0) => {
      const m = new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive: emissive ?? 0x000000, emissiveIntensity });
      this.walls.push(m);
      this.wallInfo.set(m, { base: new THREE.Color(color), k });
      return m;
    };
    const symBevel = { t: C.logo.bevelThickness, s: C.logo.bevelSize, seg: bevelSeg };
    const region = (id: LogoRegionId) => UPGRADE_LOGO_REGIONS.find((r) => r.id === id)!;

    // Perna branca
    {
      const r = region("symbol-left-white");
      const f = faceMaterial({ gradFrom: toWorld(...r.gradient.from), gradTo: toWorld(...r.gradient.to), colorA: r.gradient.startColor, colorB: r.gradient.endColor, ...M.white, emissiveFromColor: false });
      this.faces.push({ region: r.id, ...f, envScale: M.white.envScale });
      const mesh = new THREE.Mesh(extrude([shapeOf(r.id)], C.logo.extrudeDepth, symBevel), [f.material, wall(M.whiteWall.color, M.whiteWall.metalness, M.whiteWall.roughness, "white")]);
      this.group.add(mesh);
    }
    // Cunha petróleo (sem bisel, recuada, nunca emite)
    {
      const r = region("symbol-wedge-petrol");
      const f = faceMaterial({ gradFrom: toWorld(...r.gradient.from), gradTo: toWorld(...r.gradient.to), colorA: r.gradient.startColor, colorB: r.gradient.endColor, metalness: M.petrol.metalness, roughness: M.petrol.roughness, clearcoat: 0, clearcoatRoughness: 0.5, emissiveFromColor: false, albedoScale: M.petrol.albedoScale });
      this.faces.push({ region: r.id, ...f, envScale: M.petrol.envScale });
      const g = extrude([shapeOf(r.id)], C.logo.wedgeDepth, null);
      g.translate(0, 0, -C.logo.wedgeRecess);
      const mesh = new THREE.Mesh(g, [f.material, wall(M.petrol.color, M.petrol.metalness, M.petrol.roughness, "white")]);
      this.group.add(mesh);
    }
    // Peças verdes
    this.greenWall = wall(M.greenWall.color, M.greenWall.metalness, M.greenWall.roughness, "green", M.greenWall.emissive, 0);
    for (const id of ["symbol-right-green-lower", "symbol-right-green-upper"] as const) {
      const r = region(id);
      const facetX = toWorld(UPGRADE_LOGO_FRAME.greenFacetX, 0).x;
      const f = faceMaterial({ gradFrom: toWorld(...r.gradient.from), gradTo: toWorld(...r.gradient.to), colorA: r.gradient.startColor, colorB: r.gradient.endColor, ...M.green, emissiveFromColor: true, facetX, albedoScale: id === "symbol-right-green-upper" ? M.green.albedoScaleUpper : M.green.albedoScaleLower });
      this.faces.push({ region: id, ...f, envScale: M.green.envScale });
      const mesh = new THREE.Mesh(extrude([shapeOf(id)], C.logo.extrudeDepth, symBevel), [f.material, this.greenWall]);
      this.group.add(mesh);
    }
    // Nome (uma geometria, 7 letras)
    {
      const letters = UPGRADE_LOGO_REGIONS.filter((r) => r.kind === "letter");
      const x0 = new Float32Array(7);
      const x1 = new Float32Array(7);
      letters.forEach((l, i) => {
        x0[i] = toWorld(l.bounds.minX, 0).x;
        x1[i] = toWorld(l.bounds.maxX, 0).x;
      });
      const g0 = letters[0].gradient;
      const f = faceMaterial({
        gradFrom: toWorld(...g0.from),
        gradTo: toWorld(...g0.to),
        colorA: M.name.top,
        colorB: M.name.bottom,
        metalness: M.name.metalness,
        roughness: M.name.roughness,
        clearcoat: M.name.clearcoat,
        clearcoatRoughness: 0.3,
        emissiveFromColor: false,
        isName: true,
        letterBounds: { x0, x1 },
      });
      f.uniforms.uSweep.value = this.sweep;
      this.faces.push({ region: "name", ...f });
      const mesh = new THREE.Mesh(
        extrude(letters.map((l) => shapeOf(l.id)), C.logo.nameExtrudeDepth, { t: C.logo.nameBevelThickness, s: C.logo.nameBevelSize, seg: nameBevelSeg }),
        [f.material, wall(M.nameWall.color, M.nameWall.metalness, M.nameWall.roughness, "name")],
      );
      this.group.add(mesh);
    }
  }

  /** Faixas de contorno (refeitas no resize: largura em px de tela). */
  private buildRibbon() {
    if (this.ribbon) {
      this.group.remove(this.ribbon);
      this.ribbon.geometry.dispose();
      this.ribbon.material.dispose();
      this.ribbon = null;
    }
    const L = this.layout;
    const pxPerUnit = L.rig.pxPerUnit;
    const corePx = pick(C.contour.widthPx, L.device);
    const glowPx = pick(C.bloom.glowWidthPx, L.device);
    const halfPx = corePx / 2 + glowPx * 1.6;
    // Crista do bisel: contorno recuado pelo bisel + 0,5 px para dentro (Seção 5).
    const insetUnits = C.logo.bevelSize + C.contour.insetPx / pxPerUnit;
    const positions: number[] = [];
    const aS: number[] = [];
    const aSide: number[] = [];
    const aKind: number[] = [];
    const aContour: number[] = [];
    const index: number[] = [];
    const geo = getLogoGeometry();
    const symbolPolys = geo.regions.filter((r) => !r.id.startsWith("letter-")).map((r) => r.outer);
    let slot = 0;
    this.contourSlot.clear();
    this.energy.contours.forEach((c, ci) => {
      if (c.isName || slot >= 4) return;
      this.contourSlot.set(ci, slot);
      this.ribbonUniforms.uPerim.value[slot] = c.length;
      const n = c.kinds.length;
      const base = positions.length / 3;
      for (let i = 0; i < n; i++) {
        const prev = (i - 1 + n) % n;
        const next = (i + 1) % n;
        const tx = c.points[next * 2] - c.points[prev * 2];
        const ty = c.points[next * 2 + 1] - c.points[prev * 2 + 1];
        const tl = Math.hypot(tx, ty) || 1;
        let nx = -ty / tl;
        let ny = tx / tl;
        const px = c.points[i * 2];
        const py = c.points[i * 2 + 1];
        // normal para dentro (ref px, Y para baixo)
        if (!symbolPolys.some((poly) => pointInPolygon(px + nx * 3, py + ny * 3, poly))) {
          nx = -nx;
          ny = -ny;
        }
        const w = toWorld(px, py);
        // normal em mundo (Y invertido)
        const wnx = nx;
        const wny = -ny;
        const cx = w.x + wnx * insetUnits;
        const cy = w.y + wny * insetUnits;
        const half = halfPx / pxPerUnit;
        positions.push(cx - wnx * half, cy - wny * half, 0.0007, cx + wnx * half, cy + wny * half, 0.0007);
        aS.push(c.cumulative[i], c.cumulative[i]);
        aSide.push(-1, 1);
        const kind = c.kinds[i] === "white" ? 0 : c.kinds[i] === "petrol" ? 2 : 1;
        aKind.push(kind, kind);
        aContour.push(slot, slot);
        if (i < n - 1 || c.closed) {
          const a = base + i * 2;
          const b = base + ((i + 1) % n) * 2;
          index.push(a, a + 1, b, a + 1, b + 1, b);
        }
      }
      slot++;
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1));
    g.setAttribute("aSide", new THREE.Float32BufferAttribute(aSide, 1));
    g.setAttribute("aKind", new THREE.Float32BufferAttribute(aKind, 1));
    g.setAttribute("aContour", new THREE.Float32BufferAttribute(aContour, 1));
    g.setIndex(index);
    this.ribbonUniforms.uHalfPx.value = halfPx;
    this.ribbonUniforms.uCoreHalfPx.value = corePx / 2;
    this.ribbonUniforms.uGlowPx.value = glowPx;
    const mat = new THREE.ShaderMaterial({ vertexShader: RIBBON_VERT, fragmentShader: RIBBON_FRAG, uniforms: this.ribbonUniforms, ...ADDITIVE, depthTest: true });
    this.ribbon = new THREE.Mesh(g, mat);
    this.ribbon.renderOrder = 10;
    this.ribbon.frustumCulled = false;
    this.group.add(this.ribbon);
  }

  private buildHotspots() {
    if (this.hot) {
      this.group.remove(this.hot);
      this.hot.geometry.dispose();
      this.hot.material.dispose();
      this.hot = null;
    }
    const ports = [...this.energy.ports.values()];
    this.hotIds = ports.map((p) => p.id);
    const pos = new Float32Array(ports.length * 3);
    const white = new Float32Array(ports.length);
    ports.forEach((h, i) => {
      const w = toWorld(h.port.x, h.port.y);
      pos[i * 3] = w.x;
      pos[i * 3 + 1] = w.y;
      pos[i * 3 + 2] = 0.001;
      white[i] = regionKeyOf(h.port) === "white" || regionKeyOf(h.port) === "name" ? 1 : 0;
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aI", new THREE.BufferAttribute(new Float32Array(ports.length), 1));
    g.setAttribute("aWhite", new THREE.BufferAttribute(white, 1));
    const glow = pick(C.arrival.hotGlowPx, this.layout.device);
    this.hotUniforms.uSize.value = glow;
    this.hotUniforms.uCoreRatio.value = pick(C.arrival.hotCorePx, this.layout.device) / glow;
    const mat = new THREE.ShaderMaterial({ vertexShader: HOT_VERT, fragmentShader: HOT_FRAG, uniforms: this.hotUniforms, ...ADDITIVE, depthTest: false });
    this.hot = new THREE.Points(g, mat);
    this.hot.renderOrder = 20;
    this.hot.frustumCulled = false;
    this.group.add(this.hot);
  }

  resize(layout: StageLayout, dpr: number) {
    this.layout = layout;
    this.dpr = dpr;
    const rig = layout.rig;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(rig.canvasW, rig.canvasH, false);
    this.canvas.style.width = `${rig.canvasW}px`;
    this.canvas.style.height = `${rig.canvasH}px`;
    this.canvas.style.left = `${rig.canvasX}px`;
    this.canvas.style.top = `${rig.canvasY}px`;
    this.camera.fov = rig.fovDeg;
    this.camera.aspect = rig.canvasW / rig.canvasH;
    this.camera.near = C.camera.near;
    this.camera.far = C.camera.far;
    this.camera.position.set(0, 0, rig.distance);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();
    this.group.rotation.set(rig.rotationX, rig.rotationY, 0, "XYZ");
    this.hotUniforms.uDpr.value = dpr;
    this.buildRibbon();
    this.buildHotspots();
  }

  /**
   * Rebaixamento em tempo de execução: o ambiente refletido FICA (tirá-lo no meio da visita mudaria a
   * cor da logo de uma vez). Só montagens novas no nível reduzido nascem sem ele. DPR: `resize`.
   */
  setQuality(q: QualityLevel) {
    this.quality = q;
  }

  render(f: LogoSceneFrame) {
    if (this.disposed) return;
    const L = this.lights;
    const reduced = this.quality === "reduced";
    this.renderer.toneMappingExposure = f.exposure;
    L.key.intensity = f.key;
    L.key.position.x = C.light.key.pos[0] + f.keyDrift;
    L.rimGreen.intensity = f.rimGreen;
    L.rimCool.intensity = f.rimCool;
    // sem ambiente refletido no nível reduzido: compensar com ambiente 0,35 e fill 0,5 (Seção 7.3)
    L.fill.intensity = reduced ? Math.max(f.fill, 0.5 * (f.fill / C.states.energized.fill)) : f.fill;
    L.hemi.intensity = reduced ? Math.max(f.hemi, 0.35 * (f.hemi / C.states.energized.hemi)) : f.hemi;
    const now = f.now;
    for (const face of this.faces) {
      const u = face.uniforms;
      face.material.envMapIntensity = f.env * (face.envScale ?? 1);
      switch (face.region) {
        case "symbol-left-white":
          u.uK.value = f.kWhite;
          u.uEmissive.value = f.emissiveWhite + this.energy.regionBump("white", now);
          break;
        case "symbol-wedge-petrol":
          u.uK.value = f.kWhite;
          u.uEmissive.value = 0;
          break;
        case "symbol-right-green-lower":
          u.uK.value = f.kGreen;
          u.uEmissive.value = f.emissiveGreen + this.energy.regionBump("greenLower", now);
          break;
        case "symbol-right-green-upper":
          u.uK.value = f.kGreen;
          u.uEmissive.value = f.emissiveGreen + this.energy.regionBump("greenUpper", now);
          break;
        default:
          u.uK.value = f.kName;
          u.uEmissive.value = C.material.name.emissive * Math.max(0, (f.kName - 0.06) / 0.94) + this.energy.regionBump("name", now);
      }
    }
    for (const w of this.walls) {
      w.envMapIntensity = f.env;
      const info = this.wallInfo.get(w);
      if (info) {
        const k = info.k === "white" ? f.kWhite : info.k === "green" ? f.kGreen : f.kName;
        // paredes/bisel também saem do escuro (o apagado é só silhueta pelo rim)
        w.color.copy(info.base).multiplyScalar(0.1 + 0.9 * Math.pow(k, 2.2));
      }
    }
    if (this.greenWall) this.greenWall.emissiveIntensity = C.material.greenWall.emissiveIntensity * f.kGreen;
    this.energy.nameSweepProgress(now, this.sweep);

    // Contornos
    const ru = this.ribbonUniforms;
    ru.uNow.value = now;
    ru.uBase.value = f.contourBase;
    ru.uGlow.value = f.glow / C.bloom.strength;
    ru.uEnergy.value = f.energy;
    this.energy.pulses.forEach((p, i) => {
      const slot = this.contourSlot.get(p.contour);
      if (!p.active || slot === undefined) {
        ru.uP1.value[i].set(1, 1, 1, 0);
        return;
      }
      ru.uP0.value[i].set(slot, p.s0, p.dir, p.start);
      ru.uP1.value[i].set(p.speed, p.length, p.maxTravel, p.peak);
    });
    // Pontos quentes
    if (this.hot) {
      const attr = this.hot.geometry.getAttribute("aI") as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      this.hotIds.forEach((id, i) => {
        const h = this.energy.ports.get(id as never);
        arr[i] = h ? this.energy.hotIntensity(h, now, f.portActivation, f.breathing) * f.energy : 0;
      });
      attr.needsUpdate = true;
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener("webglcontextlost", this.handleLost);
    this.geometries.forEach((g) => g.dispose());
    this.faces.forEach((f) => f.material.dispose());
    this.walls.forEach((m) => m.dispose());
    if (this.ribbon) {
      this.ribbon.geometry.dispose();
      this.ribbon.material.dispose();
    }
    if (this.hot) {
      this.hot.geometry.dispose();
      this.hot.material.dispose();
    }
    this.envTexture?.dispose();
    this.pmrem?.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    // forçar perda num contexto já perdido só gera aviso no console
    if (!this.renderer.getContext().isContextLost()) this.renderer.forceContextLoss();
    this.canvas.remove();
  }
}

/** Remove pontos quase colineares (polilinhas densas → menos vértices, mesma forma). */
function simplify(points: Pt[], tolerance = 0.06): Pt[] {
  if (points.length < 4) return points;
  const out: Pt[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const a = out[out.length - 1];
    const b = points[i];
    const c = points[i + 1];
    const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    const base = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    if (area / base > tolerance) out.push(b);
  }
  out.push(points[points.length - 1]);
  return out;
}

export function createLogoScene(host: HTMLElement, layout: StageLayout, energy: LogoEnergy, quality: QualityLevel, dpr: number): LogoScene {
  return new LogoScene(host, layout, energy, quality, dpr);
}
