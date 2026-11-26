// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HeroCoreStore } from "./heroCoreStore";

describe("heroCoreStore — máquina de estados e persistência em memória", () => {
  let store: HeroCoreStore;
  beforeEach(() => {
    store = new HeroCoreStore();
  });

  it("anda só para frente: dormant → initializing → charging → activated → operational", () => {
    expect(store.phase).toBe("dormant");
    store.markInitializing();
    expect(store.phase).toBe("initializing");
    store.startIntro(1000);
    expect(store.phase).toBe("charging");
    store.advance(1000 + 2500);
    expect(store.phase).toBe("activated");
    store.advance(1000 + 3500);
    expect(store.phase).toBe("operational");
    // Relógio "voltando" (ex.: outra instância consultando com now antigo) não regride a fase.
    store.advance(1000 + 100);
    expect(store.phase).toBe("operational");
    store.markInitializing();
    expect(store.phase).toBe("operational");
  });

  it("a intro começa uma única vez por documento (remount chama startIntro de novo e nada muda)", () => {
    store.startIntro(500);
    store.startIntro(9000); // remount depois de 8,5 s
    expect(store.introTime(9000)).toBeCloseTo(8.5, 5);
    expect(store.phase).toBe("operational");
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

  it("reduced motion entra direto energizado (operacional) e um remount continua energizado", () => {
    store.startEnergized(100);
    expect(store.phase).toBe("operational");
    store.startIntro(200);
    expect(store.phase).toBe("operational");
  });

  it("qualidade só desce, nunca oscila", () => {
    store.initQuality("high");
    store.initQuality("reduced"); // init é idempotente
    expect(store.getSnapshot().quality).toBe("high");
    expect(store.downgradeQuality()).toBe("balanced");
    store.capQuality("high"); // teto maior não sobe
    expect(store.getSnapshot().quality).toBe("balanced");
    expect(store.downgradeQuality()).toBe("reduced");
    expect(store.downgradeQuality()).toBe("reduced");
  });

  it("notifica assinantes só quando o snapshot muda (React não re-renderiza por quadro)", () => {
    const fn = vi.fn();
    store.subscribe(fn);
    store.startIntro(0);
    const calls = fn.mock.calls.length;
    for (let t = 10; t < 2000; t += 16) store.advance(t);
    expect(fn.mock.calls.length).toBe(calls);
    store.advance(2500);
    expect(fn.mock.calls.length).toBe(calls + 1);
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
