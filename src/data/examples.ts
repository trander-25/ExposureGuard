import type { PortfolioPosition } from '@/lib/exposure/types';

// Hypothetical user inputs only. Asset, issuer and quote data must come from CMC.
export const examplePositions: PortfolioPosition[] = [
  { positionId: 'example-nvidia', cryptoId: 36992, rwaId: 2, valueUsd: 4000 },
  { positionId: 'example-spy', cryptoId: 38067, rwaId: 86, valueUsd: 4000 },
  { positionId: 'example-gold', cryptoId: 4705, rwaId: 1, valueUsd: 2000 },
];
export const aiExamplePositions: PortfolioPosition[] = [
  { positionId: 'ai-nvidia', cryptoId: 36992, rwaId: 2, valueUsd: 3000 },
  { positionId: 'ai-tesla', cryptoId: 37004, rwaId: 14, valueUsd: 2000 },
  { positionId: 'ai-gold', cryptoId: 4705, rwaId: 1, valueUsd: 5000 },
];
