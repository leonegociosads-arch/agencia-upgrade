"use client";

import type { MouseEvent } from "react";
import ServiceIcon from "@/features/design-system/components/ServiceIcon";
import { useSceneNavigation } from "@/features/design-system/motion/SceneTransition";
import { playSound } from "@/features/design-system/motion/sound";
import { trackEvent } from "@/lib/analytics/trackEvent";
import type { RecommendationRule } from "../data/recommendations";
import { SERVICES } from "../data/services";
import { isRepeatedClick } from "../logic/repeatedClick";
import { useBuilder } from "../state/BuilderContext";
import styles from "./RecommendationCard.module.css";

/**
 * Sugestão opcional de outro serviço, com o motivo tirado das respostas da pessoa. "Quero ver" abre as
 * perguntas daquele serviço (nada entra pronto no projeto); "Não, obrigado" some com a sugestão e não
 * volta a sugerir o mesmo serviço. Nunca fica no caminho: "Finalizar" continua sendo a ação principal.
 */
export default function RecommendationCard({ rule, disabled = false }: { rule: RecommendationRule; disabled?: boolean }) {
  const { acceptRecommendation, dismissRecommendation } = useBuilder();
  const { isTransitioning, markForward } = useSceneNavigation();
  const locked = disabled || isTransitioning;
  const titleId = `recommendation-${rule.id}`;

  function handleAccept(event: MouseEvent) {
    if (locked || isRepeatedClick(event)) return;
    playSound("card_select");
    markForward();
    trackEvent("recommendation_accepted", { ruleId: rule.id });
    trackEvent("service_selected", { serviceId: rule.target });
    acceptRecommendation(rule.id);
  }

  function handleDismiss(event: MouseEvent) {
    if (locked || isRepeatedClick(event)) return;
    playSound("ui_press");
    trackEvent("recommendation_dismissed", { ruleId: rule.id });
    dismissRecommendation(rule.id);
  }

  return (
    <aside className={styles.card} data-service={rule.target} aria-labelledby={titleId}>
      <span className={styles.icon} aria-hidden="true">
        <ServiceIcon serviceId={rule.target} />
      </span>
      <div className={styles.body}>
        <p id={titleId} className={styles.title}>
          <span className={styles.kicker}>Sugestão opcional</span>
          {SERVICES[rule.target].name}
        </p>
        <p className={styles.reason}>{rule.reason}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.accept} onClick={handleAccept} disabled={locked}>
            Quero ver
          </button>
          <button type="button" className={styles.dismiss} onClick={handleDismiss} disabled={locked}>
            Não, obrigado
          </button>
        </div>
      </div>
    </aside>
  );
}
