"use client";

import { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "@/features/design-system/motion/useReducedMotion";
import { HERO_CORE_CONFIG } from "../config/heroCoreConfig";
import { HeroCoreEngine } from "../engine/HeroCoreEngine";
import FallbackLogo from "./FallbackLogo";
import styles from "./HeroCoreStage.module.css";

/**
 * Palco da Hero UPGRADE CORE (1ª tela): logo no centro, circuitos vindo das bordas, energia
 * convergindo. Puramente decorativo (`aria-hidden`, sem eventos de ponteiro) — o conteúdo real (H1,
 * CTAs) fica abaixo, na mesma `<section>`, renderizado no SSR.
 *
 * O React só monta o DOM e cria/destrói o motor (`HeroCoreEngine`); nada re-renderiza por quadro.
 * `useLayoutEffect`: o motor assume ANTES da 1ª pintura do cliente — num remount (navegação
 * client-side) a logo já aparece no estado em que estava, sem flash de "apagado".
 */
export default function HeroCoreStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tracesRef = useRef<SVGSVGElement | null>(null);
  const pulsesRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const webglRef = useRef<HTMLDivElement | null>(null);
  const logoBoxRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  // Altura real do header como `--site-header-h` (o palco = 100svh − header; Seção 1.1).
  useLayoutEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const root = document.documentElement;
    const apply = () => root.style.setProperty("--site-header-h", `${Math.round(header.getBoundingClientRect().height)}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const traces = tracesRef.current;
    const pulses = pulsesRef.current;
    const overlay = overlayRef.current;
    const webglHost = webglRef.current;
    const logoBox = logoBoxRef.current;
    const indicator = indicatorRef.current;
    if (!stage || !traces || !pulses || !overlay || !webglHost || !logoBox || !indicator) return;
    // JS atrasado: se a animação CSS (sem JS) já energizou a logo, o motor não a apaga de novo.
    const lit = logoBox.querySelector<SVGGElement>("[data-k='white']");
    const cssEnergized = !stage.dataset.engine && !!lit && parseFloat(getComputedStyle(lit).opacity) > 0.6;
    // Falha do efeito nunca quebra a página: sem motor, fica a logo vetorial (que a animação CSS
    // energiza sozinha) — a mesma experiência "sem JS".
    let engine: HeroCoreEngine | null = null;
    try {
      engine = new HeroCoreEngine({ stage, traces, pulses, overlay, webglHost, logoBox, indicator }, { reducedMotion, alreadyEnergized: cssEnergized });
      engine.start();
    } catch {
      engine?.destroy();
      engine = null;
    }
    return () => engine?.destroy();
  }, [reducedMotion]);

  const label = HERO_CORE_CONFIG.scrollIndicatorLabel;

  return (
    <div ref={stageRef} className={styles.stage} aria-hidden="true" data-hero-core="">
      <svg ref={tracesRef} className={styles.traces} focusable="false" />
      <canvas ref={pulsesRef} className={styles.pulses} />
      <div ref={logoBoxRef} className={styles.logoBox}>
        <FallbackLogo className={styles.fallbackLogo} />
      </div>
      <div ref={webglRef} className={styles.webgl} />
      <canvas ref={overlayRef} className={styles.overlay} />
      <div ref={indicatorRef} className={styles.indicator}>
        <div className={styles.indicatorInner}>
          <svg className={styles.indicatorSvg} viewBox="0 0 16 56" focusable="false">
            <circle className={styles.indicatorPad} cx="8" cy="3.5" r="2.5" />
            <line className={styles.indicatorLine} x1="8" y1="6" x2="8" y2="46" />
            <path className={styles.indicatorV} d="M3.76 45.76 L8 50 L12.24 45.76" />
          </svg>
          <span className={styles.indicatorPulse} />
          {label ? <span className={styles.indicatorLabel}>{label}</span> : null}
        </div>
      </div>
    </div>
  );
}
