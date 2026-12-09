export interface CacheValue<T> {
  value: T;
  storedAt: number;
}
export class RequestCache {
  private values = new Map<string, CacheValue<unknown>>();
  private pending = new Map<string, Promise<unknown>>();
  constructor(private now: () => number = Date.now) {}
  peek<T>(key: string): CacheValue<T> | undefined {
    return this.values.get(key) as CacheValue<T> | undefined;
  }
  async get<T>(
    key: string,
    ttl: number,
    loader: () => Promise<T>,
  ): Promise<{ value: T; cached: boolean }> {
    const saved = this.peek<T>(key);
    if (saved && this.now() - saved.storedAt < ttl) return { value: saved.value, cached: true };
    const ongoing = this.pending.get(key) as Promise<T> | undefined;
    if (ongoing) return { value: await ongoing, cached: true };
    const promise = loader()
      .then((value) => {
        this.values.set(key, { value, storedAt: this.now() });
        return value;
      })
      .finally(() => this.pending.delete(key));
    this.pending.set(key, promise);
    return { value: await promise, cached: false };
  }
}
