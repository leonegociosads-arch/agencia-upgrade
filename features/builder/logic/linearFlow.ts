import type { BuilderAnswers, Question } from "../types";
import { isQuestionVisible } from "./isQuestionVisible";

/** Primeira pergunta visível ainda sem resposta — o fluxo de Site, Sistemas e Automação. Função pura. */
export function getNextUnanswered(questions: readonly Question[], answers: BuilderAnswers): Question | null {
  return questions.find((question) => answers[question.id] === undefined && isQuestionVisible(question, answers)) ?? null;
}

/** Quantas perguntas o caminho tem com as respostas atuais (pode crescer quando uma ramificação abre). */
export function countVisible(questions: readonly Question[], answers: BuilderAnswers): number {
  return questions.filter((question) => isQuestionVisible(question, answers)).length;
}
