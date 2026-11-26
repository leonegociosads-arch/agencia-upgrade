/**
 * Camada SVG das trilhas estruturais (Seção 2.3–2.4): trilha base, trecho energizado (últimos 3 × P),
 * dedo de contato na porta, pads de via e ramais. Revelação por `stroke-dashoffset` comandada pela
 * timeline. Escreve no DOM só quando o valor muda (fora da intro e das renovações, nada é tocado).
 */

import { HERO_CORE_CONFIG, pick } from "../config/heroCoreConfig";
import type { CircuitSet, CircuitTrace } from "../circuits/generateCircuits";
import { subPathD } from "../circuits/tracePath";
import type { StageLayout } from "../layout/stageLayout";

const C = HERO_CORE_CONFIG;
const NS = "http://www.w3.org/2000/svg";

interface TraceNodes {
  trace: CircuitTrace;
  group: SVGGElement;
  base: SVGPathElement;
  lit?: SVGPathElement;
  contact?: SVGPathElement;
  pad?: SVGCircleElement;
  stub?: SVGPathElement;
  stubPad?: SVGCircleElement;
  stubLen: number;
  /** posição (px) do ramal na trilha-mãe */
  stubAt: number;
  last: { draw: number; alpha: number; lit: number; retract: number };
}

export interface TraceFrame {
  /** progresso do desenho por id (0–1) */
  draw: (trace: CircuitTrace) => number;
  feederAlpha: number;
  secondaryAlpha: number;
  litTail: number;
}

export class TraceLayer {
  private nodes = new Map<string, TraceNodes>();
  private layout: StageLayout | null = null;

  constructor(private readonly svg: SVGSVGElement) {}

  build(set: CircuitSet, layout: StageLayout) {
    this.layout = layout;
    this.svg.replaceChildren();
    this.nodes.clear();
    this.svg.setAttribute("viewBox", `0 0 ${layout.width} ${layout.height}`);
    this.svg.setAttribute("width", String(layout.width));
    this.svg.setAttribute("height", String(layout.height));
    for (const t of set.traces) this.add(t);
  }

  private add(t: CircuitTrace) {
    const L = this.layout!;
    const d = L.device;
    const P = L.pitch;
    const g = document.createElementNS(NS, "g");
    const width = t.kind === "feeder" ? pick(C.trace.widthFeederPx, d) : pick(C.trace.widthSecondaryPx, d);
    const base = path(t.path.d, C.trace.colorBase, width);
    const len = t.path.length;
    base.style.strokeDasharray = `${len} ${len + 2}`;
    base.style.strokeDashoffset = String(len);
    g.appendChild(base);
    const nodes: TraceNodes = { trace: t, group: g, base, stubLen: 0, stubAt: 0, last: { draw: -1, alpha: -1, lit: -1, retract: -1 } };
    if (t.kind === "feeder") {
      const tail = C.trace.litTailLength * P;
      nodes.lit = path(subPathD(t.path, len - tail, len), C.trace.colorLit, pick(C.trace.widthLitPx, d));
      nodes.lit.style.opacity = "0";
      g.appendChild(nodes.lit);
      nodes.contact = path(subPathD(t.path, len - C.port.contactLength * P, len), C.trace.colorLit, pick(C.port.contactWidthPx, d));
      nodes.contact.style.opacity = "0";
      nodes.contact.setAttribute("stroke-linecap", "butt");
      g.appendChild(nodes.contact);
    }
    const r = pick(C.pad.diameterPx, d) / 2;
    if (t.pad) {
      nodes.pad = circle(t.pad[0], t.pad[1], r);
      g.appendChild(nodes.pad);
    }
    if (t.stub) {
      nodes.stubLen = t.stub.path.length;
      const [ox, oy] = t.stub.vertices[0];
      // posição do ramal na trilha-mãe (amostra mais próxima)
      let best = 0;
      let bestD = Infinity;
      for (let k = 0; k < t.path.count; k++) {
        const dd = Math.hypot(t.path.samples[k * 2] - ox, t.path.samples[k * 2 + 1] - oy);
        if (dd < bestD) {
          bestD = dd;
          best = k;
        }
      }
      nodes.stubAt = (best / Math.max(1, t.path.count - 1)) * len;
      nodes.stub = path(t.stub.path.d, C.trace.colorBase, pick(C.trace.widthSecondaryPx, d));
      nodes.stub.style.strokeDasharray = `${nodes.stubLen} ${nodes.stubLen + 2}`;
      nodes.stub.style.strokeDashoffset = String(nodes.stubLen);
      g.appendChild(nodes.stub);
      nodes.stubPad = circle(t.stub.pad[0], t.stub.pad[1], r);
      g.appendChild(nodes.stubPad);
    }
    this.svg.appendChild(g);
    this.nodes.set(t.id, nodes);
  }

  /** Aplica o quadro (só escreve no DOM quando algo mudou). `retract` (0–1) = renovação recolhendo. */
  apply(frame: TraceFrame, retracts?: ReadonlyMap<string, number>) {
    for (const n of this.nodes.values()) {
      const t = n.trace;
      const retract = retracts?.get(t.id) ?? 0;
      const draw = Math.max(0, Math.min(1, frame.draw(t)));
      const alpha = t.kind === "feeder" ? frame.feederAlpha : frame.secondaryAlpha * C.trace.alphaSecondary;
      const lit = t.kind === "feeder" ? frame.litTail : 0;
      const last = n.last;
      if (draw === last.draw && retract === last.retract && alpha === last.alpha && lit === last.lit) continue;
      last.draw = draw;
      last.retract = retract;
      last.alpha = alpha;
      last.lit = lit;
      const len = t.path.length;
      // Recolher: "da ponta interna para a borda" = o traço visível encolhe a partir do fim.
      const visible = draw * (1 - retract);
      const done = visible >= 0.999;
      n.base.style.strokeDashoffset = String(len * (1 - visible));
      n.base.style.opacity = String(alpha);
      if (n.pad) n.pad.style.opacity = done ? String(alpha) : "0";
      if (n.stub) {
        const sp = Math.max(0, Math.min(1, (visible * len - n.stubAt) / Math.max(1, n.stubLen * 3)));
        n.stub.style.strokeDashoffset = String(n.stubLen * (1 - sp));
        n.stub.style.opacity = String(C.trace.alphaStub);
        if (n.stubPad) n.stubPad.style.opacity = sp >= 0.999 ? String(C.trace.alphaStub) : "0";
      }
      if (n.lit) n.lit.style.opacity = done ? String(lit) : "0";
      if (n.contact) n.contact.style.opacity = done ? String(Math.max(lit, alpha * 0.6)) : "0";
    }
  }

  replace(oldId: string, next: CircuitTrace) {
    const old = this.nodes.get(oldId);
    old?.group.remove();
    this.nodes.delete(oldId);
    this.add(next);
  }

  clear() {
    this.svg.replaceChildren();
    this.nodes.clear();
  }
}

function path(d: string, color: string, width: number): SVGPathElement {
  const p = document.createElementNS(NS, "path");
  p.setAttribute("d", d);
  p.setAttribute("fill", "none");
  p.setAttribute("stroke", color);
  p.setAttribute("stroke-width", String(width));
  p.setAttribute("stroke-linejoin", "round");
  p.setAttribute("stroke-linecap", "round");
  return p;
}

function circle(cx: number, cy: number, r: number): SVGCircleElement {
  const c = document.createElementNS(NS, "circle");
  c.setAttribute("cx", String(cx));
  c.setAttribute("cy", String(cy));
  c.setAttribute("r", String(r));
  c.setAttribute("fill", "#000");
  c.setAttribute("stroke", C.trace.colorBase);
  c.setAttribute("stroke-width", "1");
  c.style.opacity = "0";
  return c;
}
