import type { HomeServicePath } from "@/lib/analytics/events";

/**
 * Status honesto de projetos, plataformas e funcionalidades (briefing, Seção 12: diferenciar
 * concluído, demonstrável, em desenvolvimento e planejado). O rótulo visível vem de `STATUS_LABELS`
 * (`StatusPill`), nunca escrito à mão em cada componente.
 */
export type HomeStatus =
  /** No ar e funcionando para o cliente. */
  | "live"
  /** Entregue ao cliente, com o endereço temporariamente fora do ar. */
  | "delivered"
  /** Produto próprio publicado, com módulos em situações diferentes. */
  | "published"
  /** No ar, com conteúdo do cliente ainda pendente. */
  | "finalizing"
  /** Em construção, ainda não publicado. */
  | "development"
  /** Em uso real por um negócio. */
  | "in_use"
  /** Usado internamente pela Upgrade. */
  | "internal"
  /** Construído e testado, ainda sem uso por um negócio real. */
  | "validating"
  /** Primeira versão em teste. */
  | "testing"
  /** Planejado, ainda não construído. */
  | "planned"
  /** Construído, implantação em produção pendente (Security Control). */
  | "implementing";

/** Card de "O que você quer tirar do papel?". */
export interface ServicePath {
  id: HomeServicePath;
  /** "SITES E E-COMMERCE" — rótulo da categoria (fica em caixa alta pela CSS). */
  category: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  /** Dica curta abaixo da descrição, quando o destino precisa de orientação (sistemas). */
  hint?: string;
}

export interface Differential {
  title: string;
  text: string;
  /** Exemplo concreto de um projeto real (briefing: "relacionar os diferenciais a exemplos"). */
  example: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  text: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}
