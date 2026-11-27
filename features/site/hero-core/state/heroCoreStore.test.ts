// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HeroCoreStore } from "./heroCoreStore";
import { HERO_CORE_CONFIG } from "../config/heroCoreConfig";

// Marcos da intro em ms (seguem a escala de tempo da config, não números fixos).
const TL = HERO_CORE_CONFIG.timeline;
const MS = (s: number) => Math.round(s * 1000);

describe("heroCoreStore — máquina de estados e persistência em memória", () => {
  let store: HeroCoreStore;
  beforeEach(() => {
    store = new HeroCoreStore();
  });

  it("anda só para frente: dormant → initializing → charging → activated → operational", () => {
    expect(store.advance(0)).toBe("dormant");
    store.markInitializing();
    expect(store.advance(0)).toBe("initializing");
    store.startIntro(1000);
    expect(store.advance(1000)).toBe("charging");
    expect(store.advance(1000 + MS((TL.activate + TL.operationStart) / 2))).toBe("activated");
    expect(store.advance(1000 + MS(TL.operationStart) + 100)).toBe("operational");
    // Relógio "voltando" (ex.: outra instância consultando com now antigo) não regride a fase.
    expect(store.advance(1000 + 100)).toBe("operational");
    store.markInitializing();
    expect(store.advance(1000 + 100)).toBe("operational");
  });

  it("a fase é derivada do relógio — vale com o palco fora da tela (sem quadro rodando)", () => {
    const now = vi.spyOn(performance, "now");
    now.mockReturnValue(10_000);
    store.startIntro(10_000);
    now.mockReturnValue(10_000 + MS(TL.operationStart) + 500);
    expect(store.phase).toBe("operational");
    now.mockRestore();
  });

  it("a intro começa uma única vez por documento (remount chama startIntro de novo e nada muda)", () => {
    store.startIntro(500);
    store.startIntro(9000); // remount depois de 8,5 s
    expect(store.introTime(9000)).toBeCloseTo(8.5, 5);
    expect(store.advance(9000)).toBe("operational");
  });

  it("rolar para fora não para o relógio; aba oculta pausa", () => {
    store.startIntro(0);
    store.stageVisible = false; // fora da tela: o tempo continua
    expect(store.introTime(1500)).toBeCloseTo(1.5, 5);
    store.setDocumentHidden(true, 1500);
    expect(store.introTime(10_000)).toBeCloseTo(1.5, 5);
    store.setDocumentHidden(false, 10_000);
    expect(store.introTime(10_500)).toBeCloseTo(2.0, 5);
  });

  it("aba oculta ANTES da intro começar não congela a intro (revisão técnica, item 1)", () => {
    // recarregou rolado para baixo (palco fora da tela) → trocou de aba por 20 s → voltou e subiu
    store.setDocumentHidden(true, 1000);
    store.setDocumentHidden(false, 21_000);
    store.startIntro(30_000);
    expect(store.introTime(30_000)).toBe(0);
    expect(store.introTime(31_000)).toBeCloseTo(1, 5);
    expect(store.advance(30_000 + MS((TL.activate + TL.operationStart) / 2))).toBe("activated");
  });

  it("aba oculta no momento em que a intro começa: só conta o tempo oculto depois do início", () => {
    store.setDocumentHidden(true, 1000);
    store.startIntro(5000);
    store.setDocumentHidden(false, 8000);
    expect(store.introTime(9000)).toBeCloseTo(1, 5);
  });

  it("reduced motion entra direto energizado (operacional) — sem tempo oculto anterior atrapalhar", () => {
    store.setDocumentHidden(true, 0);
    store.setDocumentHidden(false, 50_000);
    store.startEnergized(60_000);
    expect(store.advance(60_000)).toBe("operational");
    expect(store.introTime(60_000)).toBeGreaterThanOrEqual(TL.end);
    store.startIntro(61_000);
    expect(store.advance(61_000)).toBe("operational");
  });

  it("qualidade só desce, nunca oscila", () => {
    store.initQuality("high");
    store.initQuality("reduced"); // init é idempotente
    expect(store.quality).toBe("high");
    expect(store.downgradeQuality()).toBe("balanced");
    store.capQuality("high"); // teto maior não sobe
    expect(store.quality).toBe("balanced");
    expect(store.downgradeQuality()).toBe("reduced");
    expect(store.downgradeQuality()).toBe("reduced");
  });

  it("respiração da energia fica entre 0,92 e 1,0 e nunca descarrega", () => {
    for (let t = 0; t < 600; t += 0.37) {
      const e = store.breath(t);
      expect(e).toBeGreaterThanOrEqual(0.92);
      expect(e).toBeLessThanOrEqual(1.0);
    }
  });

  it("não usa Web Storage", () => {
    const set = vi.spyOn(Storage.prototype, "setItem");
    store.startIntro(0);
    store.advance(5000);
    expect(set).not.toHaveBeenCalled();
  });
});
