/**
 * Física da roleta de serviços do celular (`MobileServiceCarousel`). Posições e velocidades são em
 * "cartas" (1 = uma carta) e a posição nunca dá a volta: 7 é a terceira carta da segunda volta.
 */

/** Velocidade do dedo (cartas/s) até a qual o gesto passa só uma carta. */
export const SINGLE_STEP_MAX_VELOCITY = 4.2;
/** Teto de velocidade: acima disso o olho já não acompanha as cartas. */
const MAX_VELOCITY = 26;
/** Cartas extras por cada carta/s acima do limite de "uma por vez". */
const COAST_FACTOR = 0.7;
/** Constantes de tempo (s) mínima e máxima da desaceleração. */
const MIN_TAU = 0.12;
const MAX_TAU = 0.75;
/** O giro termina depois de 6 constantes de tempo, quando falta 0,25% do caminho. */
const TAU_COUNT = 6;
/** Só conta o movimento dos últimos instantes: quem segura o dedo parado e solta não gira nada. */
const VELOCITY_WINDOW_MS = 100;

export interface PointerSample {
  x: number;
  time: number;
}

/** Velocidade do dedo (px/ms) no instante em que ele soltou. */
export function releaseVelocity(samples: PointerSample[], releaseTime: number): number {
  const last = samples[samples.length - 1];
  if (!last || releaseTime - last.time > VELOCITY_WINDOW_MS) return 0;
  const first = samples.find((sample) => last.time - sample.time <= VELOCITY_WINDOW_MS);
  if (!first || last.time <= first.time) return 0;
  return (last.x - first.x) / (last.time - first.time);
}

export interface SpinInput {
  /** Posição da roleta quando o dedo encostou. */
  start: number;
  /** Posição da roleta quando o dedo soltou. */
  position: number;
  /** Velocidade ao soltar, em cartas/s (positiva = avança). */
  velocity: number;
  /** O dedo andou o bastante para valer como troca de carta. */
  committed: boolean;
}

export interface SpinPlan {
  /** Carta (inteira) em que a roleta para. */
  target: number;
  /** Duração do giro, em segundos. */
  duration: number;
}

/**
 * Onde a roleta para e em quanto tempo. Gesto calmo passa uma carta; quanto mais forte, mais cartas.
 * A duração sai da própria velocidade do dedo, para o giro continuar do ritmo em que foi solto.
 */
export function planSpin({ start, position, velocity, committed }: SpinInput): SpinPlan {
  const speed = Math.min(Math.abs(velocity), MAX_VELOCITY);
  const origin = Math.round(start);
  const moved = Math.sign(position - start);
  let target: number;

  if (speed > SINGLE_STEP_MAX_VELOCITY) {
    const direction = Math.sign(velocity);
    const nextCard = origin + direction;
    const base = direction === moved && (nextCard - position) * direction > 0 ? nextCard : position;
    target = Math.round(base + direction * (speed - SINGLE_STEP_MAX_VELOCITY) * COAST_FACTOR);
    if ((target - position) * direction < 0) target += direction;
  } else {
    target = Math.round(position);
    if (committed && target === origin) target = origin + moved;
  }

  const distance = Math.abs(target - position);
  const tau = speed > 0 ? Math.min(MAX_TAU, Math.max(MIN_TAU, distance / speed)) : MIN_TAU;
  return { target, duration: tau * TAU_COUNT };
}

/** Atrito de roleta: começa na velocidade do dedo e perde ritmo aos poucos até parar. */
export function rouletteEase(progress: number): number {
  return (1 - Math.exp(-TAU_COUNT * progress)) / (1 - Math.exp(-TAU_COUNT));
}

/** Índice da carta (0 a count − 1) numa posição qualquer da roleta. */
export function cardAt(position: number, count: number): number {
  return ((Math.round(position) % count) + count) % count;
}

/** Posição mais próxima em que a carta `index` fica no centro. */
export function nearestPositionOf(index: number, position: number, count: number): number {
  return index + Math.round((position - index) / count) * count;
}
