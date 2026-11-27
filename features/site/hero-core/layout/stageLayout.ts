/**
 * Layout do palco (Seções 1 e 2.1 da direção de arte) + a projeção ÚNICA logo → palco.
 *
 * A mesma função `project()` posiciona: as portas dos circuitos (SVG/Canvas 2D), o canvas WebGL e a
 * câmera do Three.js (mesmo FOV, mesma distância, mesma pose). Assim trilhas, pulsos e logo 3D
 * ficam alinhados em qualquer resolução, e um resize só recalcula — nada reinicia.
 */

import {
  HERO_CORE_CONFIG,
  pick,
  resolveDeviceClass,
  resolvePortCaps,
  type DeviceClass,
} from "../config/heroCoreConfig";
import { UPGRADE_LOGO_FRAME } from "../brand/upgradeLogoPaths";

const C = HERO_CORE_CONFIG;
const DEG = Math.PI / 180;

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface Ellipse {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface CameraRig {
  /** Tamanho do canvas WebGL em CSS px e posição (canto superior esquerdo) no palco. */
  readonly canvasW: number;
  readonly canvasH: number;
  readonly canvasX: number;
  readonly canvasY: number;
  readonly fovDeg: number;
  /** Distância da câmera (unidades do mundo: altura do símbolo = 1). */
  readonly distance: number;
  /** Distância focal em px (CSS). */
  readonly focalPx: number;
  readonly rotationX: number;
  readonly rotationY: number;
  /** px CSS por unidade de mundo no plano frontal (aprox. — para larguras de linha). */
  readonly pxPerUnit: number;
}

export interface StageLayout {
  readonly device: DeviceClass;
  readonly isDesktop: boolean;
  readonly width: number;
  readonly height: number;
  readonly viewportW: number;
  readonly viewportH: number;
  /** Altura/largura do conjunto símbolo+nome (px). */
  readonly lockupH: number;
  readonly lockupW: number;
  readonly centerX: number;
  readonly centerY: number;
  readonly lockupBox: Box;
  readonly haloBox: Box;
  readonly haloMargin: number;
  /** Passo da grade P e subgrade P/2. */
  readonly pitch: number;
  readonly sub: number;
  /** Portas (e maior barramento) por faixa de porta neste aparelho. */
  readonly portCaps: ReadonlyMap<string, { cap: number; bus: number }>;
  readonly silence: Ellipse[];
  readonly indicatorBox: Box;
  readonly indicatorVisible: boolean;
  readonly headerBand: number;
  readonly bottomBand: number;
  readonly pose: "3d" | "flat";
  readonly rig: CameraRig;
  /** ref px (Y para baixo) → px do palco. */
  project(xRef: number, yRef: number): [number, number];
}

export interface LayoutInput {
  stageW: number;
  stageH: number;
  viewportW: number;
  viewportH: number;
  /** "3d" usa a pose da logo 3D (rotação X/Y); "flat" é o SVG do fallback, sem pose. */
  pose: "3d" | "flat";
}

/** Unidades do mundo por ref px: altura do símbolo = 1,0. */
export const UNITS_PER_REF = 1 / UPGRADE_LOGO_FRAME.symbolBounds.height;
/** Altura das letras do nome / altura do conjunto (PNG: 83,4 / 817,6). */
export const NAME_CAP_FRACTION = UPGRADE_LOGO_FRAME.nameBounds.height / UPGRADE_LOGO_FRAME.logoBounds.height;
export const LOCKUP_H_UNITS = UPGRADE_LOGO_FRAME.logoBounds.height * UNITS_PER_REF;

export function computeLockupHeight(device: DeviceClass, stageH: number, viewportW: number): number {
  const k = device === "desktop" ? C.lockup.desktop : device === "landscape" ? C.lockup.landscape : C.lockup.mobile;
  const raw = Math.min(k.kH * stageH, (k.kW * viewportW) / C.lockup.aspect);
  return Math.min(k.max, Math.max(k.min, raw));
}

export function computePitch(device: DeviceClass, lockupH: number): number {
  const d = pick(C.grid.pitchDivisor, device);
  return Math.min(C.grid.pitchMaxPx, Math.max(C.grid.pitchMinPx, 2 * Math.round(lockupH / (2 * d))));
}

export function computeStageLayout(input: LayoutInput): StageLayout {
  const { stageW: W, stageH: H, viewportW, viewportH, pose } = input;
  const device = resolveDeviceClass(viewportW, viewportH);
  const isDesktop = device === "desktop";
  const k = device === "desktop" ? C.lockup.desktop : device === "landscape" ? C.lockup.landscape : C.lockup.mobile;

  let lockupH = computeLockupHeight(device, H, viewportW);
  // Tela baixa em paisagem: não há altura para indicador + margens sem encolher o nome abaixo de
  // 22 px (Seção 1.2: "reduzir circuitos, nunca a logo") → o indicador some e as margens encolhem.
  const indicatorVisible = device !== "landscape";
  const indicatorZone = indicatorVisible ? pick(C.indicator.zone, device) : { w: 0, h: 0 };
  const topMarginRule = isDesktop ? C.lockup.topMargin.desktop : C.lockup.topMargin.mobile;
  const topMargin = device === "landscape" ? Math.max(0.08 * H, 16) : Math.max(topMarginRule.frac * H, topMarginRule.px);
  const bottomLimit = H - indicatorZone.h - (device === "landscape" ? Math.max(0.08 * H, 16) : C.lockup.bottomGapToIndicatorPx);
  let centerY = k.centerY * H;
  // Margens de segurança (Seção 1.4): primeiro desloca, depois (se ainda não couber) reduz.
  for (let guard = 0; guard < 4; guard++) {
    const top = centerY - lockupH / 2;
    const bottom = centerY + lockupH / 2;
    if (top < topMargin && bottom + (topMargin - top) <= bottomLimit) centerY += topMargin - top;
    else if (bottom > bottomLimit && top - (bottom - bottomLimit) >= topMargin) centerY -= bottom - bottomLimit;
    else if (top < topMargin || bottom > bottomLimit) {
      lockupH = Math.max(120, Math.min(lockupH, bottomLimit - topMargin));
      centerY = (topMargin + bottomLimit) / 2;
    } else break;
  }
  // Piso de legibilidade do nome (letras ≥ 22 px), mesmo que custe margem.
  const minLockup = C.lockup.minNameCapPx / NAME_CAP_FRACTION;
  if (lockupH < minLockup) {
    lockupH = Math.min(minLockup, H - 8);
    centerY = Math.min(Math.max(centerY, lockupH / 2 + 4), H - lockupH / 2 - 4);
  }
  const lockupW = lockupH * C.lockup.aspect;
  const centerX = W / 2;
  const lockupBox: Box = { x0: centerX - lockupW / 2, y0: centerY - lockupH / 2, x1: centerX + lockupW / 2, y1: centerY + lockupH / 2 };
  const haloMargin = C.halo.marginFactor * lockupH;
  const haloBox: Box = { x0: lockupBox.x0 - haloMargin, y0: lockupBox.y0 - haloMargin, x1: lockupBox.x1 + haloMargin, y1: lockupBox.y1 + haloMargin };
  const pitch = computePitch(device, lockupH);
  const silence = pick(C.layout.silenceZones, device).map(([cx, cy, rx, ry]) => ({ cx: cx * W, cy: cy * H, rx: rx * W, ry: ry * H }));
  const indicatorBox: Box = indicatorVisible
    ? { x0: W / 2 - indicatorZone.w / 2, y0: H - indicatorZone.h, x1: W / 2 + indicatorZone.w / 2, y1: H }
    : { x0: -1, y0: -1, x1: -1, y1: -1 };

  // ---- Câmera / projeção (Seção 4.2) ----
  const canvasH = Math.ceil(lockupH * C.logo.canvasScale.h);
  const canvasW = Math.ceil(lockupH * C.lockup.aspect * C.logo.canvasScale.w);
  const fovDeg = C.camera.fovDeg;
  const focalPx = canvasH / 2 / Math.tan((fovDeg * DEG) / 2);
  // Plano frontal em z = 0: altura projetada do conjunto = lockupH exatamente.
  const distance = (focalPx * LOCKUP_H_UNITS) / lockupH;
  const rx = pose === "3d" ? C.logo.rotationXDeg * DEG : 0;
  const ry = pose === "3d" ? C.logo.rotationYDeg * DEG : 0;
  const rig: CameraRig = {
    canvasW,
    canvasH,
    canvasX: centerX - canvasW / 2,
    canvasY: centerY - canvasH / 2,
    fovDeg,
    distance,
    focalPx,
    rotationX: rx,
    rotationY: ry,
    pxPerUnit: lockupH / LOCKUP_H_UNITS,
  };
  const [lcx, lcy] = UPGRADE_LOGO_FRAME.logoCenter;
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const project = (xRef: number, yRef: number): [number, number] => {
    // Mundo: centrado, Y para cima, z = 0 (face frontal). Euler XYZ do Three: v' = Rx·Ry·v.
    const x = (xRef - lcx) * UNITS_PER_REF;
    const y = (lcy - yRef) * UNITS_PER_REF;
    const x1 = x * cosY;
    const z1 = -x * sinY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const w = focalPx / (distance - z2);
    return [centerX + x1 * w, centerY - y2 * w];
  };

  return {
    device,
    isDesktop,
    width: W,
    height: H,
    viewportW,
    viewportH,
    lockupH,
    lockupW,
    centerX,
    centerY,
    lockupBox,
    haloBox,
    haloMargin,
    pitch,
    sub: pitch / 2,
    portCaps: resolvePortCaps(device, viewportW),
    silence,
    indicatorBox,
    indicatorVisible,
    headerBand: 0.5 * pitch,
    bottomBand: pick(C.stage.bottomFadePx, device),
    pose,
    rig,
    project,
  };
}

export function inEllipse(x: number, y: number, e: Ellipse): boolean {
  const dx = (x - e.cx) / e.rx;
  const dy = (y - e.cy) / e.ry;
  return dx * dx + dy * dy <= 1;
}

export function inBox(x: number, y: number, b: Box, pad = 0): boolean {
  return x >= b.x0 - pad && x <= b.x1 + pad && y >= b.y0 - pad && y <= b.y1 + pad;
}
