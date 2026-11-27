import { describe, expect, it } from "vitest";
import { HERO_CORE_CONFIG, pick } from "../config/heroCoreConfig";
import { computeStageLayout, inBox, inEllipse, type StageLayout } from "../layout/stageLayout";
import { pointInPolygon } from "../brand/svgPath";
import { generateCircuits, getStageObstacles, polylinesCross, renewSecondary, subsetCircuits, type CircuitSet } from "./generateCircuits";
import type { Vec } from "./tracePath";

/**
 * Palco = janela − header (≈ 68 desktop / 76 celular), como na tabela da Seção 1.2.
 * `before` = alimentadoras da versão anterior (portas fixas): o pedido do dono é NO MÍNIMO o dobro.
 */
const CASES: Array<{ name: string; vw: number; vh: number; header: number; before: number }> = [
  { name: "1920×1080", vw: 1920, vh: 1080, header: 68, before: 15 },
  { name: "1440×900", vw: 1440, vh: 900, header: 68, before: 15 },
  { name: "1366×768", vw: 1366, vh: 768, header: 68, before: 15 },
  { name: "1280×720", vw: 1280, vh: 720, header: 68, before: 15 },
  { name: "768×1024 (tablet)", vw: 768, vh: 1024, header: 76, before: 11 },
  { name: "430×932", vw: 430, vh: 932, header: 76, before: 9 },
  { name: "390×844", vw: 390, vh: 844, header: 76, before: 9 },
  { name: "360×800", vw: 360, vh: 800, header: 76, before: 9 },
  { name: "844×390 (paisagem)", vw: 844, vh: 390, header: 76, before: 8 },
];

function layoutFor(c: (typeof CASES)[number], pose: "3d" | "flat" = "3d"): StageLayout {
  const raw = c.vh - c.header;
  const stageH = c.vh < 560 && c.vw > c.vh ? Math.max(300, raw) : Math.min(1120, Math.max(520, raw));
  return computeStageLayout({ stageW: c.vw, stageH, viewportW: c.vw, viewportH: c.vh, pose });
}

function allPolylines(set: CircuitSet): Array<{ id: string; v: Vec[] }> {
  const out: Array<{ id: string; v: Vec[] }> = [];
  for (const t of set.traces) {
    out.push({ id: t.id, v: t.vertices });
    if (t.stub) out.push({ id: `${t.id}:stub`, v: t.stub.vertices });
  }
  return out;
}

describe("generateCircuits — gramática da Seção 2", () => {
  for (const c of CASES) {
    describe(c.name, () => {
      const layout = layoutFor(c);
      const set = generateCircuits(layout);

      it("é determinístico com a mesma semente (e muda com outra semente)", () => {
        const again = generateCircuits(layoutFor(c));
        expect(again.traces.map((t) => t.path.d)).toEqual(set.traces.map((t) => t.path.d));
        const other = generateCircuits(layoutFor(c), { seed: "outra-semente" });
        expect(other.traces.map((t) => t.path.d)).not.toEqual(set.traces.map((t) => t.path.d));
        // Duas gerações completas (até ~2 s cada em 1920×1080 com o dobro de trilhas da v3): com a suíte
        // inteira em paralelo, 5 s estouravam por carga da máquina, não por defeito.
      }, 30_000);

      it("dobro da v1 e mínimo da v3 por aparelho, cada alimentadora terminando na sua porta", () => {
        expect(set.feeders.length).toBeGreaterThanOrEqual(2 * c.before);
        // v3 (27/11): o dono pediu o dobro de novo — mínimos medidos com qualidade por aparelho
        const v3min = { desktop: 45, tablet: 40, mobile: 34, landscape: 28 }[layout.device];
        expect(set.feeders.length).toBeGreaterThanOrEqual(v3min);
        expect(new Set(set.feeders.map((f) => f.port!.id)).size).toBe(set.feeders.length);
        for (const f of set.feeders) {
          const end = f.vertices[f.vertices.length - 1];
          const port = f.portStage!;
          // A ponta passa 1,5 px por baixo da borda (encaixe), na direção da aproximação.
          expect(Math.hypot(end[0] - port[0], end[1] - port[1])).toBeLessThan(1.6);
          // Último segmento reto, na direção da aproximação (H, V ou 45° nas curvas inferiores).
          const prev = f.vertices[f.vertices.length - 2];
          const len = Math.hypot(end[0] - prev[0], end[1] - prev[1]);
          const [ux, uy] = f.approachDir!;
          expect(Math.abs((end[0] - prev[0]) / len - ux)).toBeLessThan(1e-6);
          expect(Math.abs((end[1] - prev[1]) / len - uy)).toBeLessThan(1e-6);
        }
      });

      it("chega de todos os lados (nenhuma borda concentra mais da metade)", () => {
        const sides = new Map<string, number>();
        for (const f of set.feeders) sides.set(f.side, (sides.get(f.side) ?? 0) + 1);
        expect(sides.size).toBeGreaterThanOrEqual(3);
        for (const n of sides.values()) expect(n).toBeLessThanOrEqual(Math.ceil(set.feeders.length / 2));
      });

      it("só 0°/45°/90°, dobras dentro do limite, segmentos acima do mínimo", () => {
        const P = layout.pitch;
        const maxBends = pick(HERO_CORE_CONFIG.trace.maxBends, layout.device);
        for (const t of set.traces) {
          expect(t.bends).toBeLessThanOrEqual(maxBends);
          const v = t.vertices;
          for (let i = 1; i < v.length; i++) {
            const dx = Math.abs(v[i][0] - v[i - 1][0]);
            const dy = Math.abs(v[i][1] - v[i - 1][1]);
            expect(dx < 1e-3 || dy < 1e-3 || Math.abs(dx - dy) < 1e-3).toBe(true);
            const len = Math.hypot(dx, dy);
            if (v.length > 2 && i === 1) expect(len).toBeGreaterThanOrEqual(HERO_CORE_CONFIG.trace.minLeadIn * P - 1e-6);
            if (v.length > 2 && i > 1) expect(len).toBeGreaterThanOrEqual(HERO_CORE_CONFIG.trace.minSegmentAfterBend * P - 1e-6);
          }
        }
      });

      it("zero cruzamentos (inclusive ramais)", () => {
        const lines = allPolylines(set);
        for (let i = 0; i < lines.length; i++)
          for (let j = i + 1; j < lines.length; j++) {
            const stubOfParent = lines[j].id.startsWith(`${lines[i].id}:`) || lines[i].id.startsWith(`${lines[j].id}:`);
            if (stubOfParent) continue;
            expect(polylinesCross(lines[i].v, lines[j].v), `${lines[i].id} × ${lines[j].id}`).toBe(false);
          }
      });

      it("halo: só o último segmento de alimentadora entra; nada nas zonas de exclusão", () => {
        const obstacles = getStageObstacles(layout);
        for (const t of set.traces) {
          const v = t.vertices;
          for (let i = 1; i < v.length; i++) {
            const finalFeeder = t.kind === "feeder" && i === v.length - 1;
            const [a, b] = [v[i - 1], v[i]];
            const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
            for (let k = 0; k <= len; k += 2) {
              const x = a[0] + ((b[0] - a[0]) * k) / len;
              const y = a[1] + ((b[1] - a[1]) * k) / len;
              expect(inBox(x, y, layout.indicatorBox), `${t.id} no indicador`).toBe(false);
              if (!finalFeeder) expect(inBox(x, y, layout.haloBox), `${t.id} entrou no halo`).toBe(false);
              else if (len - k > 3) {
                expect(obstacles.logo.some((p) => pointInPolygon(x, y, p)), `${t.id} atravessa a logo`).toBe(false);
                expect(obstacles.forbidden.some((p) => pointInPolygon(x, y, p)), `${t.id} em zona proibida`).toBe(false);
              }
            }
          }
          // Dobras e pads fora das zonas de silêncio e das faixas de borda.
          const bends = v.slice(1, -1);
          const pads = [t.pad, t.stub?.pad].filter(Boolean) as Vec[];
          for (const [x, y] of [...bends, ...pads]) {
            expect(layout.silence.some((e) => inEllipse(x, y, e)), `${t.id} dobra/pad em zona de silêncio`).toBe(false);
            expect(y >= layout.headerBand && y <= layout.height - layout.bottomBand, `${t.id} dobra/pad na faixa de borda`).toBe(true);
          }
        }
      });

      it("a última dobra de cada alimentadora fica fora do halo e as distâncias variam (sem moldura)", () => {
        const dists: number[] = [];
        for (const f of set.feeders) {
          if (f.vertices.length < 3) continue;
          const lastBend = f.vertices[f.vertices.length - 2];
          expect(inBox(lastBend[0], lastBend[1], layout.haloBox)).toBe(false);
          dists.push(Math.round(Math.hypot(lastBend[0] - f.portStage![0], lastBend[1] - f.portStage![1])));
        }
        if (dists.length >= 4) expect(new Set(dists).size).toBeGreaterThan(dists.length / 2);
      });
    });
  }

  it("roteamento de placa: dobras e desvios (não só retas com um degrau) e barramentos", () => {
    const set = generateCircuits(layoutFor(CASES[1]));
    const bends = set.feeders.map((f) => f.bends);
    const avg = bends.reduce((a, b) => a + b, 0) / bends.length;
    expect(avg).toBeGreaterThanOrEqual(2);
    expect(bends.filter((b) => b >= 4).length).toBeGreaterThan(0);
    const buses = new Map<string, number>();
    for (const f of set.feeders) if (f.busId && f.busId.includes(":b")) buses.set(f.busId, (buses.get(f.busId) ?? 0) + 1);
    expect([...buses.values()].some((n) => n >= 2)).toBe(true);
  });

  it("qualidade reduzida: ~70 % das trilhas, subconjunto do completo (mesma geometria; secundárias saem primeiro)", () => {
    const layout = layoutFor(CASES[1]);
    const full = generateCircuits(layout);
    const reduced = generateCircuits(layout, { traceFraction: 0.7 });
    expect(reduced.traces.length).toBe(Math.round(full.traces.length * 0.7));
    expect(reduced.secondaries.length).toBe(0);
    const byId = new Map(full.traces.map((t) => [t.id, t.path.d]));
    for (const t of reduced.traces) expect(byId.get(t.id)).toBe(t.path.d);
    expect(subsetCircuits(full, 0.7).traces.map((t) => t.id)).toEqual(reduced.traces.map((t) => t.id));
  });

  it("renovação gera outra trilha secundária válida no mesmo slot, determinística", () => {
    const layout = layoutFor(CASES[1]);
    const set = generateCircuits(layout);
    const slot = set.secondaries[0].slot;
    const a = renewSecondary(set, layout, slot, 1);
    const b = renewSecondary(set, layout, slot, 1);
    expect(a).not.toBeNull();
    expect(a!.path.d).toBe(b!.path.d);
    expect(a!.path.d).not.toBe(set.secondaries[0].path.d);
    for (const t of set.traces) if (t.slot !== slot) expect(polylinesCross(a!.vertices, t.vertices)).toBe(false);
  });

  it("pose plana (fallback sem WebGL) também gera conjunto válido", () => {
    const set = generateCircuits(layoutFor(CASES[1], "flat"));
    expect(set.feeders.length).toBeGreaterThanOrEqual(45);
  });
});
