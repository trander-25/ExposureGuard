import { z } from 'zod';
export const valueSchema = z.number().finite().min(0).max(1_000_000_000_000);
export const positionSchema = z
  .object({
    positionId: z.string().min(1).max(100),
    cryptoId: z.number().int().positive(),
    rwaId: z.number().int().positive(),
    valueUsd: valueSchema,
    inputMode: z.enum(['usd', 'quantity']).optional(),
    quantity: z.number().finite().positive().max(1_000_000_000_000).optional(),
  })
  .superRefine((position, ctx) => {
    if (position.inputMode === 'quantity' && position.quantity === undefined)
      ctx.addIssue({
        code: 'custom',
        message: 'Quantity positions require a positive token quantity.',
      });
  });
export const portfolioSchema = z
  .array(positionSchema)
  .max(100)
  .superRefine((rows, ctx) => {
    if (new Set(rows.map((p) => p.positionId)).size !== rows.length)
      ctx.addIssue({ code: 'custom', message: 'Position identifiers must be unique.' });
  });
export function readUsd(input: string, positive = false): number {
  if (!input.trim()) throw new Error('Enter a USD amount.');
  const value = valueSchema.parse(Number(input));
  if (positive && value <= 0) throw new Error('Enter an amount greater than zero.');
  return value;
}
