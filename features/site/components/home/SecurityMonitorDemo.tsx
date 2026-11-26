import { cx } from "@/features/design-system/utils/cx";
import styles from "./SecurityMonitorDemo.module.css";

/**
 * Visualização DEMONSTRATIVA da central (Security Control). Tudo aqui é fictício e está rotulado como
 * exemplo — nenhum evento, site, horário ou incidente real. Descrições genéricas de propósito (sem
 * técnicas de detecção, sem nomes de componentes internos) e sem nenhum status de "bloqueado":
 * bloqueios automáticos não estão ativos (briefing, Seção 05).
 *
 * `active`: a varredura só anima enquanto a seção está na tela (fora dela, a animação pausa).
 * Reduced motion: a regra global de `styles/tokens.css` desliga a animação.
 */

interface DemoEvent {
  time: string;
  site: string;
  text: string;
  risk: "Baixo" | "Médio" | "Alto";
  outcome: string;
}

const DEMO_EVENTS: readonly DemoEvent[] = [
  { time: "02:14", site: "Site A", text: "Tentativas de acesso repetidas", risk: "Médio", outcome: "Agrupado no incidente EX-07" },
  { time: "02:15", site: "Site A", text: "Navegação fora do padrão", risk: "Alto", outcome: "Agrupado no incidente EX-07" },
  { time: "09:42", site: "Site B", text: "Volume incomum de requisições", risk: "Baixo", outcome: "Em observação" },
];

const RISK_CLASS: Record<DemoEvent["risk"], string> = { Baixo: styles.riskLow, Médio: styles.riskMedium, Alto: styles.riskHigh };

interface SecurityMonitorDemoProps {
  label: string;
  active: boolean;
}

export default function SecurityMonitorDemo({ label, active }: SecurityMonitorDemoProps) {
  return (
    <figure className={styles.panel} data-active={active || undefined}>
      <figcaption className={styles.caption}>
        <span className={styles.captionTag}>Exemplo</span>
        {label}
      </figcaption>

      <div className={styles.console} aria-hidden="true">
        <div className={styles.bar}>
          <span className={styles.barDot} />
          <span className={styles.barTitle}>Upgrade Security Control</span>
          <span className={styles.barMode}>Demonstração</span>
        </div>

        <div className={styles.feed}>
          <span className={styles.scan} />
          {DEMO_EVENTS.map((event) => (
            <div key={`${event.time}-${event.text}`} className={styles.row}>
              <span className={styles.time}>{event.time}</span>
              <span className={styles.site}>{event.site}</span>
              <span className={styles.text}>{event.text}</span>
              <span className={cx(styles.risk, RISK_CLASS[event.risk])}>Risco {event.risk.toLowerCase()}</span>
              <span className={styles.outcome}>{event.outcome}</span>
            </div>
          ))}
        </div>

        <div className={styles.incident}>
          <div className={styles.incidentHead}>
            <span className={styles.incidentId}>Incidente EX-07</span>
            <span className={cx(styles.risk, styles.riskHigh)}>Risco alto</span>
          </div>
          <ul className={styles.incidentList}>
            <li>2 eventos relacionados agrupados</li>
            <li>Alerta enviado à equipe</li>
            <li>Histórico guardado para investigação</li>
          </ul>
        </div>
      </div>

      {/* Versão para leitor de tela: o console acima é só ilustração (aria-hidden). */}
      <p className={styles.srOnly}>
        Ilustração com dados fictícios: eventos de exemplo agrupados em um incidente de exemplo, com nível de risco, alerta para a
        equipe e histórico para investigação.
      </p>
    </figure>
  );
}
