import { cx } from "@/features/design-system/utils/cx";
import { STATUS_LABELS, STATUS_TONE } from "@/features/site/data/home/statusLabels";
import type { HomeStatus } from "@/features/site/data/home/types";
import styles from "./StatusPill.module.css";

interface StatusPillProps {
  status: HomeStatus;
  className?: string;
  size?: "sm" | "md";
}

/**
 * Selo de status discreto (nova Home): é informação, não controle — sem hover, fora da ordem de Tab.
 * O texto sempre diz o status (a cor nunca é o único sinal): "Site no ar", "Em desenvolvimento",
 * "Planejado"… Rótulos em `features/site/data/home/statusLabels.ts`.
 */
export default function StatusPill({ status, className, size = "md" }: StatusPillProps) {
  return (
    <span className={cx(styles.pill, styles[STATUS_TONE[status]], size === "sm" && styles.small, className)}>
      <span className={styles.dot} aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}
