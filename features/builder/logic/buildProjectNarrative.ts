import { NARRATIVE } from "../data/narrative";
import { getServiceQuestions } from "../data/questionsByService";
import type { BuilderAnswers, MyUpgrade, ServiceId, UpgradeItem } from "../types";
import { isQuestionVisible } from "./isQuestionVisible";

export interface ServiceNarrative {
  serviceId: ServiceId;
  text: string;
}

/** "a", "a e b", "a, b e c". */
export function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
}

/** Texto corrido de um serviço, só com o que foi respondido. Opção sem frase é omitida, nunca mostra id. */
export function buildServiceNarrative(serviceId: ServiceId, answers: BuilderAnswers): string {
  const sentences: string[] = [];
  for (const question of getServiceQuestions(serviceId)) {
    const value = answers[question.id];
    const entry = NARRATIVE[question.id];
    if (value === undefined || !entry || !isQuestionVisible(question, answers)) continue;
    const ids = Array.isArray(value) ? value : [value];
    const phrases = ids.flatMap((id) => entry.phrases?.[id] ?? []);
    if (entry.lead && phrases.length > 0) sentences.push(`${entry.lead} ${joinList(phrases)}.`);
    for (const id of ids) {
      const sentence = entry.sentences?.[id];
      if (sentence) sentences.push(sentence);
    }
  }
  return sentences.join(" ");
}

/** Um parágrafo por serviço confirmado, na ordem do "Meu Upgrade". Função pura. */
export function buildProjectNarrative(confirmed: MyUpgrade): ServiceNarrative[] {
  return (Object.entries(confirmed) as [ServiceId, UpgradeItem][])
    .map(([serviceId, item]) => ({ serviceId, text: buildServiceNarrative(serviceId, item.answers) }))
    .filter((entry) => entry.text.length > 0);
}
