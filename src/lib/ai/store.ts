import type { generateAnalysis } from './analyst';
type Generated = Awaited<ReturnType<typeof generateAnalysis>>;
export class AnalystStore {
  private saved = new Map<string, { value: Generated; at: number }>();
  private pending = new Map<string, Promise<Generated>>();
  private buckets = new Map<string, { count: number; start: number }>();
  private globalBucket = { count: 0, start: 0 };
  constructor(private now: () => number = Date.now) {}
  private hit(key: string, limit: number) {
    const now = this.now();
    if (key === 'global') {
      if (now - this.globalBucket.start >= 3600000) this.globalBucket = { count: 0, start: now };
      if (this.globalBucket.count >= limit) throw new Error('AI_RATE_LIMIT');
      this.globalBucket.count++;
      return;
    }
    const prior = this.buckets.get(key);
    const bucket = prior && now - prior.start < 3600000 ? prior : { count: 0, start: now };
    if (bucket.count >= limit) throw new Error('AI_RATE_LIMIT');
    bucket.count++;
    if (this.buckets.size >= 400 && !this.buckets.has(key))
      this.buckets.delete(this.buckets.keys().next().value!);
    this.buckets.set(key, bucket);
  }
  async run(
    session: string,
    ip: string,
    snapshot: string,
    objective: string,
    loader: () => Promise<Generated>,
  ) {
    const key = `${session}:${snapshot}:deepseek-flash:analyst-v1:${objective}`;
    const old = this.saved.get(key);
    if (old && this.now() - old.at < 600000)
      return { value: old.value, cached: true, generatedAt: new Date(old.at).toISOString() };
    const ongoing = this.pending.get(key);
    if (ongoing)
      return {
        value: await ongoing,
        cached: true,
        generatedAt: new Date(this.now()).toISOString(),
      };
    this.hit('global', 30);
    this.hit(`ip:${ip}`, 12);
    this.hit(`session:${session}`, 8);
    const promise = loader()
      .then((value) => {
        if (value.state === 'generated') {
          if (this.saved.size >= 100) this.saved.delete(this.saved.keys().next().value!);
          this.saved.set(key, { value, at: this.now() });
        }
        return value;
      })
      .finally(() => this.pending.delete(key));
    this.pending.set(key, promise);
    return { value: await promise, cached: false, generatedAt: new Date(this.now()).toISOString() };
  }
}
