import type { ReactNode } from "react";
import { cx } from "@/features/design-system/utils/cx";
import styles from "./SectionIntro.module.css";

interface SectionIntroProps {
  /** Id do `<h2>` (a seção usa como `aria-labelledby`). */
  headingId: string;
  eyebrow?: string;
  heading: ReactNode;
  support?: ReactNode;
  align?: "start" | "center";
  className?: string;
  /** Classe extra no título (alvo do motion da seção). */
  headingClassName?: string;
}

/**
 * Abertura padrão das seções da Home: sobrelinha (eyebrow) + título `h2` + texto de apoio. Um
 * componente só para a hierarquia tipográfica não variar seção a seção (a composição em volta
 * varia; a escala do título, não).
 */
export default function SectionIntro({ headingId, eyebrow, heading, support, align = "start", className, headingClassName }: SectionIntroProps) {
  return (
    <div className={cx(styles.intro, align === "center" && styles.center, className)}>
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <h2 id={headingId} className={cx(styles.heading, headingClassName)}>
        {heading}
      </h2>
      {support && <p className={styles.support}>{support}</p>}
    </div>
  );
}
