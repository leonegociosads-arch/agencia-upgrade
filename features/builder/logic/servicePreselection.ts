import type { BuilderState, ServiceId } from "../types";
import { SERVICE_IDS } from "../data/services";

/**
 * Pré-seleção de serviço pela URL (nova Home, 26/11/2026): os cards "O que você quer tirar do papel?"
 * abrem o Builder já na área escolhida (`/builder?servico=site`, `trafego` ou `design`).
 *
 * Regras de segurança (para nunca atrapalhar quem já tem um projeto em andamento):
 * - só vale para um dos 3 serviços reais (`SERVICE_IDS`); qualquer outro valor é ignorado;
 * - só começa o serviço se a pessoa estiver na tela de escolha, sem rascunho e sem edição abertos
 *   (uma sessão restaurada no meio de uma pergunta, no resumo ou no formulário fica exatamente onde
 *   estava);
 * - nunca duplica: se o serviço já está no "Meu Upgrade", nada muda;
 * - nunca apaga nada: só dispara a MESMA ação de quem clica no card do Builder (`START_NEW_SERVICE`).
 *
 * O parâmetro é tirado da URL logo depois de lido (`withoutServicePreselectionParam`), para um
 * recarregamento não reabrir o serviço por conta própria.
 */
export const SERVICE_PRESELECTION_PARAM = "servico";

export function parseServicePreselection(value: string | null | undefined): ServiceId | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  return (SERVICE_IDS as string[]).includes(normalized) ? (normalized as ServiceId) : null;
}

type PreselectionState = Pick<BuilderState, "step" | "activeService" | "editingService" | "confirmedServices">;

/** O serviço que deve ser iniciado agora, ou `null` quando a pré-seleção não se aplica. */
export function resolveServicePreselection(requested: ServiceId | null, state: PreselectionState): ServiceId | null {
  if (!requested) return null;
  if (state.step !== "choosing_service") return null;
  if (state.activeService !== null || state.editingService !== null) return null;
  if (state.confirmedServices[requested]) return null;
  return requested;
}

/**
 * URL relativa (caminho + query restante + hash) sem o parâmetro de pré-seleção, ou `null` quando o
 * parâmetro não está lá (nada a trocar). Outros parâmetros (ex.: UTM) continuam intactos.
 */
export function withoutServicePreselectionParam(pathname: string, search: string, hash = ""): string | null {
  const params = new URLSearchParams(search);
  if (!params.has(SERVICE_PRESELECTION_PARAM)) return null;
  params.delete(SERVICE_PRESELECTION_PARAM);
  const query = params.toString();
  return `${pathname}${query ? `?${query}` : ""}${hash}`;
}
