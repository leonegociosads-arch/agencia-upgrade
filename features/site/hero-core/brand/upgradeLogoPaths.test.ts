import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  UPGRADE_CONNECTION_POINTS,
  UPGRADE_ENERGY_CONTOURS,
  UPGRADE_LOGO_FRAME,
  UPGRADE_LOGO_REGIONS,
  UPGRADE_LOGO_VIEWBOX,
  UPGRADE_SYMBOL_VIEWBOX,
  toCenteredYUp,
  type LogoViewBox,
} from "./upgradeLogoPaths";

type Pt = { x: number; y: number };
interface SubPath {
  start: Pt;
  end: Pt;
  closed: boolean;
  points: Pt[];
}

/** Parser mínimo dos comandos que a reconstrução usa (M, L, C, A, Z — absolutos). */
function parsePath(d: string): SubPath[] {
  const tokens = d.match(/[MLCAZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  const subs: SubPath[] = [];
  let cur: SubPath | null = null;
  let i = 0;
  const num = () => {
    const t = tokens[i++];
    const v = Number(t);
    if (!Number.isFinite(v)) throw new Error(`número inválido: ${t}`);
    return v;
  };
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "M") {
      const p = { x: num(), y: num() };
      cur = { start: p, end: p, closed: false, points: [p] };
      subs.push(cur);
    } else if (cmd === "L" || cmd === "C" || cmd === "A") {
      if (!cur || cur.closed) throw new Error(`${cmd} sem M ativo`);
      if (cmd === "C") {
        cur.points.push({ x: num(), y: num() }, { x: num(), y: num() });
      } else if (cmd === "A") {
        num(); // rx
        num(); // ry
        num(); // rotação
        const large = num();
        const sweep = num();
        expect([0, 1]).toContain(large);
        expect([0, 1]).toContain(sweep);
      }
      const p = { x: num(), y: num() };
      cur.points.push(p);
      cur.end = p;
    } else if (cmd === "Z") {
      if (!cur) throw new Error("Z sem M");
      cur.closed = true;
    } else {
      throw new Error(`comando inesperado: ${cmd}`);
    }
  }
  return subs;
}

function insideBox(p: Pt, vb: LogoViewBox) {
  return p.x >= vb.minX && p.x <= vb.minX + vb.width && p.y >= vb.minY && p.y <= vb.minY + vb.height;
}

const close = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y) < 1e-3;

describe("upgradeLogoPaths — reconstrução vetorial da logo", () => {
  it("tem as 4 regiões do símbolo e as 7 letras de UPGRADE, com ids únicos e ordem coerente", () => {
    const ids = UPGRADE_LOGO_REGIONS.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => id.startsWith("symbol-"))).toEqual([
      "symbol-left-white",
      "symbol-wedge-petrol",
      "symbol-right-green-lower",
      "symbol-right-green-upper",
    ]);
    expect(
      UPGRADE_LOGO_REGIONS.filter((r) => r.kind === "letter")
        .map((r) => r.id.replace("letter-", ""))
        .join(""),
    ).toBe("UPGRADE");
    const orders = UPGRADE_LOGO_REGIONS.map((r) => r.order);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
  });

  it("todo path existe, é fechado (volta ao ponto inicial) e fica dentro do viewBox", () => {
    for (const region of UPGRADE_LOGO_REGIONS) {
      const subs = parsePath(region.d);
      expect(subs.length, region.id).toBe(1 + region.holes.length);
      for (const sub of subs) {
        expect(sub.closed, region.id).toBe(true);
        expect(close(sub.start, sub.end), `${region.id} não fecha`).toBe(true);
        expect(sub.points.length, region.id).toBeGreaterThanOrEqual(4);
        for (const p of sub.points) expect(insideBox(p, UPGRADE_LOGO_VIEWBOX), region.id).toBe(true);
      }
      expect(region.d.startsWith(region.outer)).toBe(true);
      expect(region.gradient.startColor).toMatch(/^#[0-9A-F]{6}$/);
      expect(region.gradient.endColor).toMatch(/^#[0-9A-F]{6}$/);
      expect(region.color).toMatch(/^#[0-9A-F]{6}$/);
    }
  });

  it("contra-formas: P, R, A e D têm um furo; U, G e E não (a do G é aberta)", () => {
    const holes = Object.fromEntries(
      UPGRADE_LOGO_REGIONS.filter((r) => r.kind === "letter").map((r) => [r.id, r.holes.length]),
    );
    expect(holes).toEqual({
      "letter-U": 0,
      "letter-P": 1,
      "letter-G": 0,
      "letter-R": 1,
      "letter-A": 1,
      "letter-D": 1,
      "letter-E": 0,
    });
  });

  it("viewBoxes coerentes: a logo contém o símbolo, o nome fica abaixo do símbolo e as bounds cabem", () => {
    for (const vb of [UPGRADE_LOGO_VIEWBOX, UPGRADE_SYMBOL_VIEWBOX]) {
      expect(vb.width).toBeGreaterThan(0);
      expect(vb.height).toBeGreaterThan(0);
      expect(vb.attr).toBe(`${vb.minX} ${vb.minY} ${vb.width} ${vb.height}`);
      expect(vb.minX).toBeGreaterThanOrEqual(0);
      expect(vb.minY).toBeGreaterThanOrEqual(0);
      expect(vb.minX + vb.width).toBeLessThanOrEqual(1254);
      expect(vb.minY + vb.height).toBeLessThanOrEqual(1254);
    }
    expect(UPGRADE_SYMBOL_VIEWBOX.minX).toBeGreaterThanOrEqual(UPGRADE_LOGO_VIEWBOX.minX);
    expect(UPGRADE_SYMBOL_VIEWBOX.minY).toBeGreaterThanOrEqual(UPGRADE_LOGO_VIEWBOX.minY);
    const { symbolBounds, nameBounds, logoBounds, logoCenter } = UPGRADE_LOGO_FRAME;
    expect(nameBounds.minY).toBeGreaterThan(symbolBounds.maxY);
    expect(logoCenter[0]).toBeCloseTo((logoBounds.minX + logoBounds.maxX) / 2, 2);
    expect(logoCenter[1]).toBeCloseTo((logoBounds.minY + logoBounds.maxY) / 2, 2);
    for (const r of UPGRADE_LOGO_REGIONS) {
      const vb = r.kind === "symbol" ? UPGRADE_SYMBOL_VIEWBOX : UPGRADE_LOGO_VIEWBOX;
      expect(insideBox({ x: r.bounds.minX, y: r.bounds.minY }, vb), r.id).toBe(true);
      expect(insideBox({ x: r.bounds.maxX, y: r.bounds.maxY }, vb), r.id).toBe(true);
    }
  });

  it("contornos de energia: polilinhas válidas e regiões existentes", () => {
    const regionIds = new Set(UPGRADE_LOGO_REGIONS.map((r) => r.id));
    for (const c of UPGRADE_ENERGY_CONTOURS) {
      expect(c.points.length % 2, c.id).toBe(0);
      expect(c.points.length, c.id).toBeGreaterThanOrEqual(8);
      expect(c.length, c.id).toBeGreaterThan(0);
      expect(c.d.trim().endsWith("Z"), c.id).toBe(c.closed);
      for (const id of c.regionIds) expect(regionIds.has(id), c.id).toBe(true);
    }
  });

  it("pontos de conexão: normais unitárias, dentro do viewBox e ligados a contornos existentes", () => {
    const contourIds = new Set(UPGRADE_ENERGY_CONTOURS.map((c) => c.id));
    const ids = UPGRADE_CONNECTION_POINTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of UPGRADE_CONNECTION_POINTS) {
      expect(Math.hypot(p.nx, p.ny), p.id).toBeCloseTo(1, 3);
      expect(insideBox(p, UPGRADE_LOGO_VIEWBOX), p.id).toBe(true);
      expect(contourIds.has(p.contourId), p.id).toBe(true);
    }
    const zones = new Set(UPGRADE_CONNECTION_POINTS.map((p) => p.zone));
    for (const z of ["left-edge", "right-edge", "base-curve", "top", "cut", "name-left", "name-right"] as const) {
      expect(zones.has(z), z).toBe(true);
    }
  });

  it("toCenteredYUp centraliza e inverte Y", () => {
    expect(toCenteredYUp(...UPGRADE_LOGO_FRAME.logoCenter)).toEqual([0, 0]);
    const [, y] = toCenteredYUp(UPGRADE_LOGO_FRAME.logoCenter[0], UPGRADE_LOGO_FRAME.logoCenter[1] - 10);
    expect(y).toBeCloseTo(10, 6);
  });

  it("os SVGs públicos de fallback usam exatamente os mesmos paths e viewBoxes", () => {
    const dir = path.resolve(__dirname, "../../../../public/assets/brand");
    const logo = readFileSync(path.join(dir, "upgrade-logo.svg"), "utf8");
    const symbol = readFileSync(path.join(dir, "upgrade-symbol.svg"), "utf8");
    expect(logo).toContain(`viewBox="${UPGRADE_LOGO_VIEWBOX.attr}"`);
    expect(symbol).toContain(`viewBox="${UPGRADE_SYMBOL_VIEWBOX.attr}"`);
    for (const r of UPGRADE_LOGO_REGIONS) {
      expect(logo, r.id).toContain(`d="${r.d}"`);
      if (r.kind === "symbol") expect(symbol, r.id).toContain(`d="${r.d}"`);
      else expect(symbol, r.id).not.toContain(`d="${r.d}"`);
    }
  });
});
