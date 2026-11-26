import { UPGRADE_LOGO_FRAME, UPGRADE_LOGO_REGIONS } from "../brand/upgradeLogoPaths";
import { HERO_CORE_CONFIG } from "../config/heroCoreConfig";
import styles from "./HeroCoreStage.module.css";

/**
 * Logo vetorial (reconstrução fiel) para o fallback sem WebGL e para o 1º quadro do SSR (Seção 7.2).
 * Cores = degradês amostrados do PNG. Estados por `opacity` da camada colorida sobre uma camada
 * escura (#0B0F14) = exatamente `mix(escuro, oficial, k)` da Seção 4.7. Bisel imitado com linha
 * interna de 1 px (clara em cima/esquerda, escura embaixo/direita), recortada pela própria região.
 *
 * Sem JS a animação CSS leva do apagado ao energizado em 1 s a partir de 3,6 s; com JS o motor
 * assume (`data-engine` no palco desliga a animação CSS).
 *
 * Server Component (sem "use client"): renderizado na página (`app/page.tsx`) e passado à Hero como
 * prop — os ~50 KB de paths vão no HTML, não no JavaScript inicial.
 */
const b = UPGRADE_LOGO_FRAME.logoBounds;
const VIEWBOX = `${b.minX} ${b.minY} ${b.width} ${b.height}`;

const symbol = UPGRADE_LOGO_REGIONS.filter((r) => r.kind === "symbol");
const letters = UPGRADE_LOGO_REGIONS.filter((r) => r.kind === "letter");
const nameGradient = letters[0]?.gradient;

export default function FallbackLogo() {
  return (
    <svg className={styles.fallbackLogo} viewBox={VIEWBOX} preserveAspectRatio="none" aria-hidden="true" focusable="false" overflow="visible">
      <defs>
        {symbol.map((r) => (
          <linearGradient key={r.id} id={`hc-g-${r.id}`} gradientUnits="userSpaceOnUse" x1={r.gradient.from[0]} y1={r.gradient.from[1]} x2={r.gradient.to[0]} y2={r.gradient.to[1]}>
            <stop offset="0" stopColor={r.gradient.startColor} />
            <stop offset="1" stopColor={r.gradient.endColor} />
          </linearGradient>
        ))}
        {nameGradient ? (
          <linearGradient id="hc-g-name" gradientUnits="userSpaceOnUse" x1={nameGradient.from[0]} y1={nameGradient.from[1]} x2={nameGradient.to[0]} y2={nameGradient.to[1]}>
            <stop offset="0" stopColor={nameGradient.startColor} />
            <stop offset="1" stopColor={nameGradient.endColor} />
          </linearGradient>
        ) : null}
        {/* Bisel: claro em cima/esquerda → escuro embaixo/direita. */}
        <linearGradient id="hc-bevel" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="0.5" stopColor="rgba(255,255,255,0)" />
          <stop offset="0.5" stopColor="rgba(0,0,0,0)" />
          <stop offset="1" stopColor="rgba(0,0,0,0.35)" />
        </linearGradient>
        {UPGRADE_LOGO_REGIONS.map((r) => (
          <clipPath key={r.id} id={`hc-c-${r.id}`}>
            <path d={r.d} clipRule="evenodd" />
          </clipPath>
        ))}
      </defs>
      {/* Camada apagada: a forma da marca é reconhecível desde o 1º quadro (nunca tela preta). */}
      <g className={styles.logoDark}>
        {UPGRADE_LOGO_REGIONS.map((r) => (
          <path key={r.id} d={r.d} fillRule="evenodd" fill={HERO_CORE_CONFIG.material.darkColor} />
        ))}
      </g>
      <g className={styles.logoRim}>
        {UPGRADE_LOGO_REGIONS.filter((r) => r.id !== "symbol-wedge-petrol").map((r) => (
          <path key={r.id} d={r.outer} fill="none" stroke="#BEFFDB" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <g className={styles.logoLitWhite} data-k="white">
        {symbol
          .filter((r) => r.id === "symbol-left-white" || r.id === "symbol-wedge-petrol")
          .map((r) => (
            <path key={r.id} d={r.d} fill={r.id === "symbol-wedge-petrol" ? r.color : `url(#hc-g-${r.id})`} />
          ))}
      </g>
      <g className={styles.logoLitGreen} data-k="green">
        {symbol
          .filter((r) => r.id.startsWith("symbol-right"))
          .map((r) => (
            <path key={r.id} d={r.d} fill={`url(#hc-g-${r.id})`} />
          ))}
      </g>
      <g className={styles.logoLitName} data-k="name">
        {letters.map((r) => (
          <path key={r.id} d={r.d} fillRule="evenodd" fill="url(#hc-g-name)" />
        ))}
      </g>
      <g className={styles.logoBevel} data-k="bevel">
        {UPGRADE_LOGO_REGIONS.filter((r) => r.id !== "symbol-wedge-petrol").map((r) => (
          <path key={r.id} d={r.outer} fill="none" stroke="url(#hc-bevel)" strokeWidth={2} vectorEffect="non-scaling-stroke" clipPath={`url(#hc-c-${r.id})`} />
        ))}
      </g>
    </svg>
  );
}
