import type { QuestionOption } from "../types";

/**
 * Marca/desmarca uma opção de múltipla escolha respeitando as opções exclusivas (`exclusive`): marcar
 * "Preciso de orientação" limpa as demais, e marcar qualquer outra limpa a exclusiva. Função pura, a
 * mesma nas duas apresentações de pergunta (lista e painel especial).
 */
export function toggleMultiOption(options: readonly QuestionOption[], selected: readonly string[], optionId: string): string[] {
  if (selected.includes(optionId)) return selected.filter((id) => id !== optionId);
  if (options.find((option) => option.id === optionId)?.exclusive) return [optionId];
  const exclusiveIds = new Set(options.filter((option) => option.exclusive).map((option) => option.id));
  return [...selected.filter((id) => !exclusiveIds.has(id)), optionId];
}
