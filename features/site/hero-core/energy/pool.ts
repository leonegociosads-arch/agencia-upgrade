/**
 * Pool fixo de objetos (Seção 3.2): capacidade = máximo de pulsos simultâneos. Cheio → `acquire()`
 * devolve null (nunca rouba um pulso em trânsito). Nenhuma alocação por quadro: os objetos são
 * criados uma vez e reutilizados.
 */
export class ObjectPool<T> {
  private readonly items: T[] = [];
  private readonly free: T[] = [];
  private readonly live: T[] = [];
  private cap: number;

  constructor(
    capacity: number,
    private readonly factory: () => T,
    private readonly resetItem: (item: T) => void,
  ) {
    this.cap = capacity;
    for (let i = 0; i < capacity; i++) {
      const item = factory();
      this.items.push(item);
      this.free.push(item);
    }
  }

  get capacity(): number {
    return this.cap;
  }

  get activeCount(): number {
    return this.live.length;
  }

  /** Total de objetos já criados (não cresce em operação — usado no teste de vazamento). */
  get allocated(): number {
    return this.items.length;
  }

  acquire(): T | null {
    if (this.live.length >= this.cap) return null;
    const item = this.free.pop();
    if (!item) return null;
    this.live.push(item);
    return item;
  }

  release(item: T): void {
    const i = this.live.indexOf(item);
    if (i < 0) return;
    const last = this.live.pop()!;
    if (i < this.live.length) this.live[i] = last;
    this.resetItem(item);
    this.free.push(item);
  }

  /** Itera os ativos; o callback pode liberar o item atual com segurança. */
  forEachActive(fn: (item: T) => void): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const item = this.live[i];
      if (item) fn(item);
    }
  }

  /** Muda o limite (ex.: qualidade reduzida). Não interrompe pulsos em trânsito; só limita novos. */
  setCapacity(capacity: number): void {
    while (this.items.length < capacity) {
      const item = this.factory();
      this.items.push(item);
      this.free.push(item);
    }
    this.cap = capacity;
  }

  clear(): void {
    for (let i = this.live.length - 1; i >= 0; i--) this.release(this.live[i]);
  }
}
