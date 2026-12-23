"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import gsap from "gsap";
import ServiceSelectorCard from "./ServiceSelectorCard";
import ServiceIcon from "@/features/design-system/components/ServiceIcon";
import { SERVICE_IDS, SERVICES } from "../data/services";
import { cardAt, nearestPositionOf, planSpin, releaseVelocity, rouletteEase, type PointerSample } from "../logic/rouletteSpin";
import { useReducedMotion } from "@/features/design-system/motion/useReducedMotion";
import type { ServiceId } from "../types";
import styles from "./MobileServiceCarousel.module.css";

const SLOT_COUNT = SERVICE_IDS.length;
const TWO_PI = Math.PI * 2;
const SWIPE_COMMIT_PX = 48;
/** Quanto o dedo anda (fração da largura) para a roleta girar uma carta. */
const CARD_TRAVEL_RATIO = 0.62;
/** Faltando menos que isto (em cartas), a roleta já parou para quem olha: o toque vale como escolha. */
const SETTLED_DISTANCE = 0.3;

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  startPosition: number;
  deciding: boolean;
  horizontal: boolean;
  samples: PointerSample[];
}

interface MobileCardData {
  serviceId: ServiceId;
  label: string;
  configured: boolean;
  disabled: boolean;
  onSelect: () => void;
}

interface MobileServiceCarouselProps {
  cards: MobileCardData[]; // na mesma ordem de SERVICE_IDS
  locked: boolean;
}

function noop() {}

function roundTiny(value: number) {
  return Math.round(value * 1e5) / 1e5;
}

/** Carta que abre no centro: a primeira, na mesma ordem dos botões de navegação. */
const INITIAL_ACTIVE_INDEX = 0;

/**
 * Posição, escala e profundidade de um card pelo seu ângulo (radianos) numa órbita de 5 posições
 * (72° entre vizinhos). Modelo contínuo (seno/cosseno): durante o arraste, o card dá a volta por trás
 * sem salto. Os vizinhos (±72°) aparecem como pontas nas laterais; os dois de trás (±144°) somem, para
 * a tela não virar um amontoado de cards.
 */
function styleForAngle(angle: number) {
  // Arredondado de propósito: depois de uma volta, seno e cosseno trazem um resíduo (~1e-16) e, com um
  // `rotateY` quase zero, o navegador para de entregar o toque ao botão da carta central.
  const cos = roundTiny(Math.cos(angle));
  const sin = roundTiny(Math.sin(angle));
  const front = (cos + 1) / 2;
  return {
    xPercent: sin * 58,
    scale: 0.6 + 0.4 * front,
    opacity: Math.max(0, Math.min(1, (cos + 0.45) / 1.1)),
    rotateY: -sin * 20,
    zIndex: Math.round(front * 8) + 2,
  };
}

/** Distância circular até o card do centro: 0 = centro, 1 = vizinho, 2 = atrás. */
function ringDistance(index: number, active: number): number {
  const delta = Math.abs(index - active);
  return Math.min(delta, SLOT_COUNT - delta);
}

function angleFor(index: number, position: number) {
  return ((index - position) / SLOT_COUNT) * TWO_PI;
}

/**
 * Seletor de serviços em carrossel 3D, exclusivo do mobile (escondido em telas ≥900px via
 * `styles.root` — a versão desktop, em `ServiceSelector.tsx`/`.module.css`, continua sendo a fileira
 * estática de sempre, intocada). Reaproveita `ServiceSelectorCard` como está (mesma arte, mesmo
 * botão/acessibilidade, mesma flutuação idle) — este componente só adiciona uma camada de
 * posicionamento por CIMA dela: `position-wrapper` (`.cardWrapper`, controlado por este componente
 * via GSAP: x/escala/rotateY/opacidade/z-index) → `floating-wrapper` (`.floatOuter`, já existente
 * DENTRO de `ServiceSelectorCard`, dono da flutuação idle) → card. As duas nunca disputam a mesma
 * propriedade porque estão em elementos DIFERENTES.
 *
 * O gesto funciona como uma roleta (`logic/rouletteSpin.ts`): deslizar com calma passa uma carta por
 * vez; deslizar forte faz várias passarem e a roleta perde ritmo até parar. Encostar o dedo durante o
 * giro segura a roleta, e esse toque nunca escolhe um serviço sem querer.
 */
export default function MobileServiceCarousel({ cards, locked }: MobileServiceCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(INITIAL_ACTIVE_INDEX); 
  const reducedMotion = useReducedMotion();
  const wrapperRefs = useRef<Array<HTMLDivElement | null>>([]);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const introPlayedRef = useRef(false);
  /** Posição contínua da roleta, em cartas (não dá a volta; ver `rouletteSpin.ts`). */
  const wheelRef = useRef({ position: INITIAL_ACTIVE_INDEX });
  /** Carta de parada enquanto a roleta gira no embalo; `null` parada ou movida por botão. */
  const coastTargetRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);

  function render() {
    SERVICE_IDS.forEach((_, index) => {
      const el = wrapperRefs.current[index];
      if (el) gsap.set(el, styleForAngle(angleFor(index, wheelRef.current.position)));
    });
  }

  function stopWheel() {
    gsap.killTweensOf(wheelRef.current);
    coastTargetRef.current = null;
  }

  /** Botão ou toque numa carta lateral: vai direto até ela, pelo caminho mais curto. */
  function goToCard(index: number) {
    stopWheel();
    setActiveIndex(index);
    gsap.to(wheelRef.current, {
      position: nearestPositionOf(index, wheelRef.current.position, SLOT_COUNT),
      duration: reducedMotion ? 0 : 0.55,
      ease: "power3.out",
      onUpdate: render,
    });
  }

  /** Dedo soltou: a roleta segue no embalo e para numa carta. */
  function releaseWheel(startPosition: number, velocity: number, committed: boolean) {
    stopWheel();
    const { target, duration } = planSpin({
      start: startPosition,
      position: wheelRef.current.position,
      // Com movimento reduzido não há embalo: uma carta por gesto, sem animação.
      velocity: reducedMotion ? 0 : velocity,
      committed,
    });
    coastTargetRef.current = target;
    gsap.to(wheelRef.current, {
      position: target,
      duration: reducedMotion ? 0 : duration,
      ease: rouletteEase,
      onUpdate: () => {
        render();
        setActiveIndex(cardAt(wheelRef.current.position, SLOT_COUNT));
      },
      onComplete: () => {
        coastTargetRef.current = null;
      },
    });
  }

  useEffect(() => {
    const wheel = wheelRef.current;
    render();
    return () => {
      gsap.killTweensOf(wheel);
    };
  }, []);

  // Micro-puxada de affordance (Seção "INDICAÇÃO VISUAL"): uma vez só, ensina que dá pra arrastar.
  useEffect(() => {
    if (reducedMotion || introPlayedRef.current) return;
    introPlayedRef.current = true;
    const el = viewportRef.current;
    if (!el) return;
    const timeline = gsap.timeline({ delay: 1.1 });
    timeline
      .to(el, { x: -16, duration: 0.26, ease: "power2.out" })
      .to(el, { x: 8, duration: 0.2, ease: "power2.inOut" })
      .to(el, { x: 0, duration: 0.28, ease: "power2.out" });
    return () => {
      timeline.kill();
    };
  }, [reducedMotion]);

  // Tocar no card central seleciona de verdade; tocar num card lateral só o traz pro centro (Seção
  // "CLIQUE NOS CARDS" — "manter a lógica de seleção semelhante a um videogame").
  function handleCardActivate(index: number) {
    if (locked) return;
    if (index === activeIndex) {
      cards[index]?.onSelect();
      return;
    }
    goToCard(index);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (locked || dragRef.current) return;
    const coastTarget = coastTargetRef.current;
    const spinning = coastTarget !== null && Math.abs(coastTarget - wheelRef.current.position) > SETTLED_DISTANCE;
    suppressClickRef.current = spinning;
    if (spinning) stopWheel();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPosition: wheelRef.current.position,
      deciding: true,
      horizontal: false,
      samples: [{ x: event.clientX, time: event.timeStamp }],
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    if (drag.deciding) {
      // Threshold mínimo antes de decidir a intenção do gesto (Seção "diferenciar intenção
      // horizontal de vertical") — evita "sequestrar" um scroll vertical que só encostou no
      // carrossel de leve, e evita trocar de card com tremores mínimos do dedo.
      if (Math.abs(deltaX) < 8 && Math.abs(deltaY) < 8) return;
      drag.deciding = false;
      drag.horizontal = Math.abs(deltaX) > Math.abs(deltaY);
      if (!drag.horizontal) {
        // Gesto é vertical: solta a captura e deixa o scroll nativo da página assumir.
        dragRef.current = null;
        if (suppressClickRef.current) releaseWheel(drag.startPosition, 0, false);
        return;
      }
      stopWheel();
      drag.startPosition = wheelRef.current.position;
      suppressClickRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    event.preventDefault();
    drag.samples.push({ x: event.clientX, time: event.timeStamp });
    if (drag.samples.length > 12) drag.samples.shift();
    // Arrastar pra ESQUERDA (deltaX negativo) avança pro próximo serviço — mesma direção de
    // "conteúdo desliza sob o dedo" de qualquer carrossel/feed horizontal.
    wheelRef.current.position = drag.startPosition - deltaX / cardTravel();
    render();
    setActiveIndex(cardAt(wheelRef.current.position, SLOT_COUNT));
  }

  function cardTravel() {
    return (viewportRef.current?.clientWidth || 320) * CARD_TRAVEL_RATIO;
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (!drag.horizontal) {
      // Só encostou para segurar a roleta: ela assenta na carta mais próxima.
      if (suppressClickRef.current) releaseWheel(drag.startPosition, 0, false);
      return;
    }
    const cancelled = event.type === "pointercancel";
    const pxPerMs = cancelled ? 0 : releaseVelocity(drag.samples, event.timeStamp);
    const lastX = drag.samples[drag.samples.length - 1]?.x ?? drag.startX;
    releaseWheel(drag.startPosition, (-pxPerMs * 1000) / cardTravel(), !cancelled && Math.abs(lastX - drag.startX) > SWIPE_COMMIT_PX);
  }

  function handleClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    // `detail` 0 é clique de teclado ou leitor de tela: esse sempre vale.
    if (!suppressClickRef.current || event.detail === 0) return;
    suppressClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div className={styles.root}>
      <div
        ref={viewportRef}
        className={styles.viewport}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClickCapture={handleClickCapture}
      >
        {SERVICE_IDS.map((serviceId, index) => {
          const card = cards[index];
          if (!card) return null;
          return (
            <div
              key={serviceId}
              ref={(el) => {
                wrapperRefs.current[index] = el;
              }}
              className={styles.cardWrapper}
              data-offstage={ringDistance(index, activeIndex) === 2 || undefined}
            >
              <ServiceSelectorCard
                serviceId={card.serviceId}
                label={card.label}
                configured={card.configured}
                disabled={card.disabled}
                active={false}
                dimmed={false}
                onHoverChange={noop}
                onSelect={() => handleCardActivate(index)}
                index={index}
                offstage={index !== activeIndex}
              />
            </div>
          );
        })}
      </div>

      {/* Os cinco pilares sempre à vista: tocar num botão traz o card dele para o centro. */}
      <div className={styles.picker} role="group" aria-label="Serviços">
        {SERVICE_IDS.map((serviceId, index) => (
          <button
            key={serviceId}
            type="button"
            className={styles.pickerButton}
            data-service={serviceId}
            aria-label={`Ver ${SERVICES[serviceId].name}`}
            aria-current={index === activeIndex || undefined}
            disabled={locked}
            onClick={() => goToCard(index)}
          >
            <span className={styles.pickerIcon}>
              <ServiceIcon serviceId={serviceId} />
            </span>
            <span className={styles.pickerLabel}>{SERVICES[serviceId].shortName}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
