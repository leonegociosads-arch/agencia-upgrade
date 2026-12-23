import type { ReactNode } from "react";
import type { ServiceId } from "@/features/builder/types";

/**
 * Ilustração de cada pilar, em SVG: um retrato simplificado do que é entregue (página, campanha, peça
 * gráfica, quadro de pedidos, fluxo automático). Sem texto embutido e sem marcas de terceiros. A cor
 * vem de `--svc-rgb` (`data-service` no elemento pai, `styles/tokens.css`). Decorativa: `aria-hidden`.
 */
const A = "rgb(var(--svc-rgb))";
const soft = (alpha: number) => `rgba(var(--svc-rgb), ${alpha})`;
const INK = "#0b0f14";
const PANEL = "#161d25";
const LINE = "#3a4652";
const LIGHT = "#e9eef3";

function Window({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="9" fill={PANEL} stroke={soft(0.75)} strokeWidth="1.6" />
      <path d={`M${x} ${y + 18}H${x + w}`} stroke={LINE} strokeWidth="1.2" />
      <circle cx={x + 11} cy={y + 9} r="2.4" fill={A} />
      <circle cx={x + 19} cy={y + 9} r="2.4" fill={LINE} />
      <circle cx={x + 27} cy={y + 9} r="2.4" fill={LINE} />
      {children}
    </g>
  );
}

const ART: Record<ServiceId, ReactNode> = {
  // Página pronta, com cursor clicando no botão.
  site: (
    <>
      <Window x={34} y={14} w={132} h={98}>
        <circle cx="66" cy="60" r="16" fill="none" stroke={LIGHT} strokeWidth="2" />
        <path d="M50 60h32M66 44c5.5 4.6 8 10 8 16s-2.5 11.4-8 16c-5.5-4.6-8-10-8-16s2.5-11.4 8-16Z" fill="none" stroke={LIGHT} strokeWidth="1.6" />
        <rect x="94" y="44" width="58" height="8" rx="4" fill={A} />
        <rect x="94" y="58" width="48" height="5" rx="2.5" fill={LINE} />
        <rect x="94" y="68" width="38" height="5" rx="2.5" fill={LINE} />
        <rect x="50" y="88" width="42" height="12" rx="6" fill={soft(0.28)} stroke={A} strokeWidth="1.2" />
        <rect x="100" y="88" width="52" height="12" rx="6" fill={A} />
      </Window>
      <path d="M140 88l26 10.5-10.8 4.7-4.7 10.800z" fill="#fff" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    </>
  ),
  // Resultado subindo e o anúncio saindo do megafone.
  trafego: (
    <>
      <Window x={52} y={12} w={118} h={88}>
        <rect x="74" y="74" width="12" height="16" rx="2.5" fill={soft(0.4)} />
        <rect x="93" y="64" width="12" height="26" rx="2.5" fill={soft(0.6)} />
        <rect x="112" y="54" width="12" height="36" rx="2.5" fill={soft(0.8)} />
        <rect x="131" y="44" width="12" height="46" rx="2.5" fill={A} />
        <path d="M76 62l22-13 16 5 32-19" fill="none" stroke={LIGHT} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M136 34h11v11" fill="none" stroke={LIGHT} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </Window>
      <path d="M26 84v18a4 4 0 0 0 4 4h9l30 15V65L39 80h-9a4 4 0 0 0-4 4z" fill={PANEL} stroke={A} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M39 80v26M38 106l5 14h8l-4-11" fill="none" stroke={A} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M77 80c5 3 7.5 7.5 7.5 13S82 103 77 106" fill="none" stroke={LIGHT} strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  // Prancheta com curva de desenho, formas e paleta.
  design: (
    <>
      <rect x="38" y="16" width="112" height="92" rx="9" fill={PANEL} stroke={soft(0.75)} strokeWidth="1.6" />
      <circle cx="72" cy="50" r="17" fill={soft(0.35)} stroke={A} strokeWidth="1.8" />
      <path d="M92 80 112 40l20 40z" fill={A} opacity="0.9" />
      <path d="M52 94C70 70 92 104 136 88" fill="none" stroke={LIGHT} strokeWidth="2" strokeLinecap="round" />
      <rect x="48.5" y="90.5" width="7" height="7" fill={INK} stroke={LIGHT} strokeWidth="1.6" />
      <rect x="132.5" y="84.5" width="7" height="7" fill={INK} stroke={LIGHT} strokeWidth="1.6" />
      <g transform="translate(140 22)">
        <rect width="26" height="22" rx="5" fill={A} stroke={INK} strokeWidth="2.4" />
        <rect y="24" width="26" height="22" rx="5" fill={LIGHT} stroke={INK} strokeWidth="2.4" />
        <rect y="48" width="26" height="22" rx="5" fill="#53616e" stroke={INK} strokeWidth="2.4" />
      </g>
      <path d="M126 116l5-15 24-24 10 10-24 24z" fill="#fff" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    </>
  ),
  // Quadro de pedidos por etapa, com o último concluído.
  sistemas: (
    <>
      <Window x={26} y={12} w={148} h={102}>
        <path d="M75 34v72M125 34v72" stroke={LINE} strokeWidth="1.2" strokeDasharray="3 4" />
        <rect x="34" y="38" width="33" height="5" rx="2.5" fill={LINE} />
        <rect x="83" y="38" width="33" height="5" rx="2.5" fill={LINE} />
        <rect x="133" y="38" width="33" height="5" rx="2.5" fill={A} />
        <rect x="34" y="50" width="33" height="20" rx="4" fill="#25303a" />
        <rect x="34" y="75" width="33" height="20" rx="4" fill="#25303a" />
        <path d="M40 57h16M40 63h10M40 82h18M40 88h9" stroke={LIGHT} strokeWidth="2" strokeLinecap="round" opacity="0.75" />
        <rect x="83" y="50" width="33" height="20" rx="4" fill={soft(0.3)} stroke={A} strokeWidth="1.2" />
        <path d="M89 57h18M89 63h11" stroke={LIGHT} strokeWidth="2" strokeLinecap="round" />
        <rect x="133" y="50" width="33" height="20" rx="4" fill={A} />
        <path d="m143 60 4.5 4.5 8.5-9" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </Window>
      <path d="M118 86l20-9 20 9v21l-20 9-20-9z" fill={PANEL} stroke={A} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M118 86l20 9 20-9M138 95v21" fill="none" stroke={A} strokeWidth="2.2" strokeLinejoin="round" />
    </>
  ),
  // Mensagem entra, a regra roda sozinha, o aviso e o registro saem prontos.
  automacao: (
    <>
      <path d="M62 62h22M116 54c14 0 12-24 28-24M116 70c14 0 12 24 28 24" fill="none" stroke={A} strokeWidth="2.2" strokeDasharray="4 4" strokeLinecap="round" />
      <path d="M24 40h34a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7H42l-11 9v-9h-7a7 7 0 0 1-7-7V47a7 7 0 0 1 7-7z" fill={PANEL} stroke={LIGHT} strokeWidth="2" strokeLinejoin="round" />
      <path d="M27 54h28M27 63h18" stroke={LIGHT} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
      <circle cx="100" cy="62" r="20" fill={soft(0.22)} stroke={A} strokeWidth="2.2" />
      <path d="M103 48 91 65h8l-2.5 12L109 60h-8.500z" fill={A} />
      <rect x="146" y="12" width="38" height="36" rx="8" fill={PANEL} stroke={soft(0.75)} strokeWidth="1.8" />
      <path d="M157 34v-5a8 8 0 0 1 16 0v5l3 3h-22z" fill={LIGHT} />
      <path d="M162 40a3 3 0 0 0 6 0" fill={LIGHT} />
      <circle cx="181" cy="15" r="6" fill={A} stroke={INK} strokeWidth="2" />
      <rect x="146" y="76" width="38" height="36" rx="8" fill={PANEL} stroke={soft(0.75)} strokeWidth="1.8" />
      <path d="m156 94 6 6 12-13" fill="none" stroke={A} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

export default function ServiceArt({ serviceId, className }: { serviceId: ServiceId; className?: string }) {
  return (
    <svg viewBox="0 0 200 128" className={className} aria-hidden="true" focusable="false">
      {ART[serviceId]}
    </svg>
  );
}
