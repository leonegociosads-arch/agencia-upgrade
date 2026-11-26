import { describe, expect, it } from "vitest";
import { ObjectPool } from "./pool";

describe("ObjectPool (pulsos)", () => {
  const make = (cap: number) => new ObjectPool(cap, () => ({ used: false, n: 0 }), (o) => (o.used = false));

  it("nunca passa da capacidade e não rouba itens em trânsito", () => {
    const pool = make(3);
    const a = pool.acquire();
    const b = pool.acquire();
    const c = pool.acquire();
    expect([a, b, c].every(Boolean)).toBe(true);
    expect(pool.acquire()).toBeNull();
    expect(pool.activeCount).toBe(3);
    pool.release(b!);
    expect(pool.activeCount).toBe(2);
    expect(pool.acquire()).toBe(b);
  });

  it("reutiliza objetos: milhares de ciclos sem alocar mais", () => {
    const pool = make(14);
    for (let i = 0; i < 10_000; i++) {
      const it = pool.acquire();
      if (it) it.n++;
      if (i % 3 === 0) pool.forEachActive((o) => pool.release(o));
    }
    expect(pool.allocated).toBe(14);
    pool.clear();
    expect(pool.activeCount).toBe(0);
  });

  it("liberar durante a iteração é seguro", () => {
    const pool = make(5);
    for (let i = 0; i < 5; i++) pool.acquire();
    let visited = 0;
    pool.forEachActive((o) => {
      visited++;
      pool.release(o);
    });
    expect(visited).toBe(5);
    expect(pool.activeCount).toBe(0);
  });

  it("reduzir a capacidade só limita novos pulsos", () => {
    const pool = make(6);
    for (let i = 0; i < 6; i++) pool.acquire();
    pool.setCapacity(4);
    expect(pool.activeCount).toBe(6);
    expect(pool.acquire()).toBeNull();
    pool.forEachActive((o) => pool.release(o));
    for (let i = 0; i < 6; i++) pool.acquire();
    expect(pool.activeCount).toBe(4);
  });
});
