"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/features/design-system/motion/useReducedMotion";
import type { HeroCoreEngine } from "../engine/HeroCoreEngine";
import styles from "./HeroCoreStage.module.css";

/** Microcopy do indicador de rolagem: nenhum por padrão (Seção 1.7; `docs/CONTENT-TODO.md`). */
const SCROLL_INDICATOR_LABEL: string | null = null;

// O motor (circuitos, pulsos, renderizadores) sai do bundle inicial: `import()` na 1ª montagem e
// cache no módulo — num remount (navegação client-side) a classe já está aqui e o motor assume de
// forma SÍNCRONA, antes da pintura (sem flash). O Three.js é outro `import()`, dentro do motor.
type EngineModule = typeof import("../engine/HeroCoreEngine");
let engineModule: EngineModule | null = null;
let engineModulePromise: Promise<EngineModule> | null = null;
function loadEngineModule(): Promise<EngineModule> {
  engineModulePromise ??= import("../engine/HeroCoreEngine").then(
    (m) => (engineModule = m),
    (err: unknown) => {
      // falha de rede não fica "presa" no cache: a próxima montagem tenta de novo
      engineModulePromise = null;
      throw err;
    },
  );
  return engineModulePromise;
}
// Dono (27/11, fluidez no celular): o download do motor começa JÁ na avaliação deste módulo (junto com
// a hidratação), não só depois dela — medido no celular simulado, o motor só ligava ~4 s após o `load`.
if (typeof window !== "undefined") void loadEngineModule().catch(() => undefined);

/**
 * Palco da Hero UPGRADE CORE (1ª tela): logo no centro, circuitos vindo das bordas, energia
 * convergindo. Puramente decorativo (`aria-hidden`, sem eventos de ponteiro) — o conteúdo real (H1,
 * CTAs) fica abaixo, na mesma `<section>`, renderizado no SSR.
 *
 * O React só monta o DOM e cria/destrói o motor (`HeroCoreEngine`); nada re-renderiza por quadro.
 * `useLayoutEffect`: o motor assume ANTES da 1ª pintura do cliente — num remount (navegação
 * client-side) a logo já aparece no estado em que estava, sem flash de "apagado".
 */
export default function HeroCoreStage({ logo }: { logo?: ReactNode }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tracesRef = useRef<SVGSVGElement | null>(null);
  const pulsesRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const webglRef = useRef<HTMLDivElement | null>(null);
  const logoBoxRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  // Altura real do header do site como `--site-header-h` (o palco = 100svh − header; Seção 1.1).
  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    if (!header) return;
    const root = document.documentElement;
    const apply = () => root.style.setProperty("--site-header-h", `${Math.round(header.getBoundingClientRect().height)}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(header);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--site-header-h");
    };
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
    let cancelled = false;
    const boot = (mod: EngineModule) => {
      if (cancelled) return;
      try {
        engine = new mod.HeroCoreEngine({ stage, traces, pulses, overlay, webglHost, logoBox, indicator }, { reducedMotion, alreadyEnergized: cssEnergized });
        engine.start();
      } catch {
        try {
          engine?.destroy();
        } catch {
          /* nada a fazer: a logo vetorial continua */
        }
        engine = null;
      }
    };
    if (engineModule) boot(engineModule);
    else loadEngineModule().then(boot, () => undefined);
    return () => {
      cancelled = true;
      engine?.destroy();
    };
  }, [reducedMotion]);

  const label = SCROLL_INDICATOR_LABEL;

  return (
    <div ref={stageRef} className={styles.stage} aria-hidden="true" data-hero-core="">
      <svg ref={tracesRef} className={styles.traces} focusable="false" />
      <canvas ref={pulsesRef} className={styles.pulses} />
      <div ref={logoBoxRef} className={styles.logoBox}>
        {logo}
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
