import spy from '@/data/etf/spy.json' with { type: 'json' };
import type { ETFComposition } from '@/lib/exposure/types';
export const compositions: ETFComposition[] = [spy];
export const spySnapshot = spy;
