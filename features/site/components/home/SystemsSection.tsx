"use client";

import { useRef } from "react";
import SectionContainer from "@/features/design-system/components/SectionContainer";
import LinkButton from "@/features/design-system/components/LinkButton";
import { trackEvent } from "@/lib/analytics/trackEvent";
import { SYSTEMS_CONTENT } from "../../data/home/homeSolutions";
import { HOME_SECTION_IDS } from "../../data/home/homeLinks";
import { useRevealScrollMotion } from "../../motion/useRevealScrollMotion";
import SectionIntro from "./shared/SectionIntro";
import ArrowIcon from "./shared/ArrowIcon";
import styles from "./SystemsSection.module.css";

/** Quadro ilustrativo (rotulado na tela): pedidos fictícios andando pelas etapas de uma produção. */
const BOARD = [
  { stage: "Novos", orders: [{ id: "Pedido 214", item: "40 camisetas" }, { id: "Pedido 215", item: "Placa para loja" }] },
  { stage: "Em produção", orders: [{ id: "Pedido 211", item: "300 adesivos", active: true }] },
  { stage: "Prontos", orders: [{ id: "Pedido 208", item: "Cardápios" }, { id: "Pedido 209", item: "Banner 2 × 1 m" }] },
] as const;

/** Sistemas sob medida: o que é, para que serve, como o cliente participa e quando um pronto resolve. */
export default function SystemsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealScrollMotion(sectionRef, {
    itemSelectors: [`.${styles.intro}`, `.${styles.areas}`, `.${styles.demo}`, `.${styles.step}`, `.${styles.compare}`, `.${styles.footer}`],
  });

  return (
    <SectionContainer as="section" ref={sectionRef} id={HOME_SECTION_IDS.systems} className={styles.section} data-service="sistemas" aria-labelledby="sistemas-title">
      <div className={styles.top}>
        <div className={styles.lead}>
          <SectionIntro headingId="sistemas-title" eyebrow={SYSTEMS_CONTENT.eyebrow} heading={SYSTEMS_CONTENT.headline} support={SYSTEMS_CONTENT.support} className={styles.intro} />
          <ul className={styles.areas} aria-label="O que um sistema pode organizar">
            {SYSTEMS_CONTENT.areas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </div>

        <figure className={styles.demo}>
          <div className={styles.board} aria-hidden="true">
            <div className={styles.boardBar}>
              <span>Pedidos de hoje</span>
              <span className={styles.boardPill}>5 pedidos</span>
            </div>
            <div className={styles.columns}>
              {BOARD.map((column) => (
                <div key={column.stage} className={styles.column}>
                  <p className={styles.stage}>{column.stage}</p>
                  {column.orders.map((order) => (
                    <div key={order.id} className={styles.order} data-active={"active" in order || undefined}>
                      <strong>{order.id}</strong>
                      <span>{order.item}</span>
                      {"active" in order && (
                        <span className={styles.progress}>
                          <span />
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p className={styles.alert}>Material acabando: vinil branco</p>
          </div>
          <figcaption className={styles.caption}>{SYSTEMS_CONTENT.demoLabel}</figcaption>
        </figure>
      </div>

      <div className={styles.participation}>
        <h3 className={styles.subheading}>{SYSTEMS_CONTENT.participationTitle}</h3>
        <ol className={styles.steps}>
          {SYSTEMS_CONTENT.participation.map((step) => (
            <li key={step.title} className={styles.step}>
              <h4>{step.title}</h4>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.compare}>
        <div>
          <h3 id="comparacao-title" className={styles.subheading}>
            {SYSTEMS_CONTENT.compareTitle}
          </h3>
          <p className={styles.compareSupport}>{SYSTEMS_CONTENT.compareSupport}</p>
        </div>
        <table className={styles.table} aria-labelledby="comparacao-title">
          <thead>
            <tr>
              <td />
              <th scope="col">Sistema pronto</th>
              <th scope="col">Sob medida</th>
            </tr>
          </thead>
          <tbody>
            {SYSTEMS_CONTENT.compare.map((row) => (
              <tr key={row.topic}>
                <th scope="row">{row.topic}</th>
                <td data-label="Sistema pronto">{row.ready}</td>
                <td data-label="Sob medida">{row.custom}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.footer}>
        <LinkButton href={SYSTEMS_CONTENT.cta.href} variant="secondary" onClick={() => trackEvent("home_builder_start", { source: "systems" })}>
          {SYSTEMS_CONTENT.cta.label}
          <ArrowIcon />
        </LinkButton>
        <p>{SYSTEMS_CONTENT.note}</p>
      </div>
    </SectionContainer>
  );
}
