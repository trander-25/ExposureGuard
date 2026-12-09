'use client';
import { money } from '@/lib/formatting';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const compact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 2,
});
export function FinancialValue({ value }: { value: number }) {
  const exact = money(value, 2);
  if (Math.abs(value) < 1_000_000) return <>{money(value, 0)}</>;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="financial-value" aria-label={`${exact}; rounded display`}>
          {compact.format(value)}
        </span>
      </TooltipTrigger>
      <TooltipContent className="exact-financial-value">{exact}</TooltipContent>
    </Tooltip>
  );
}
