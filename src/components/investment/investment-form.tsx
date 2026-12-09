'use client';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TokenPicker } from '@/components/ui/token-picker';
import type { InvestmentWorkspace } from '@/hooks/use-investment-workspace';
export function InvestmentForm({ workspace: w }: { workspace: InvestmentWorkspace }) {
  return (
    <section className="investment-form surface" aria-labelledby="investment-title">
      <div className="form-heading">
        <h2 id="investment-title">Next investment</h2>
        <button
          className="text-action funding-toggle"
          aria-label={w.mode === 'add' ? 'Switch a holding' : 'Add new money'}
          onClick={() => w.changeMode(w.mode === 'add' ? 'replace' : 'add')}
        >
          <span className="full-funding-label">
            {w.mode === 'add' ? 'Switch a holding' : 'Add new money'}
          </span>
          <span className="compact-funding-label">{w.mode === 'add' ? 'Switch' : 'Buy'}</span>
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          w.submit();
          if (window.innerWidth < 1024)
            requestAnimationFrame(() =>
              document.getElementById('impact')?.scrollIntoView({
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'auto'
                  : 'smooth',
                block: 'start',
              }),
            );
        }}
      >
        {w.mode === 'replace' && (
          <div className="source-field">
            <Label htmlFor="source-position">Position to reduce</Label>
            <select
              id="source-position"
              value={
                w.valuation.positions.some((p) => p.positionId === w.sourceId)
                  ? w.sourceId
                  : w.valuation.positions[0]?.positionId || ''
              }
              onChange={(e) => w.changeSource(e.target.value)}
            >
              {w.valuation.positions.map((p) => (
                <option key={p.positionId} value={p.positionId}>
                  {w.catalog.tokens.find((t) => t.cryptoId === p.cryptoId)?.symbol ||
                    'Saved holding'}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="investment-fields">
          <TokenPicker
            catalog={w.catalog}
            value={w.selectedToken}
            onChange={w.changeToken}
            label="Asset or token"
          />
          <div>
            <Label htmlFor="trade-amount">
              {w.mode === 'add' ? 'Investment amount' : 'Amount to switch'}
            </Label>
            <div className="currency-input">
              <span aria-hidden="true">$</span>
              <Input
                id="trade-amount"
                aria-label={w.mode === 'add' ? 'Investment amount (USD)' : 'Amount to switch (USD)'}
                type="number"
                inputMode="decimal"
                min="0.000001"
                max="1000000000000"
                step="any"
                required
                value={w.amount}
                onChange={(e) => w.changeAmount(e.target.value)}
              />
            </div>
          </div>
        </div>
        <label className="insights-opt-in">
          <input
            type="checkbox"
            data-testid="include-ai"
            checked={w.includeAi}
            onChange={(e) => w.setIncludeAi(e.target.checked)}
          />{' '}
          Include investment insights{' '}
          <span title="Sends this hypothetical portfolio and comparison to DeepSeek when you analyze.">
            using DeepSeek
          </span>
        </label>
        {w.includeAi && (
          <p className="consent-note">
            Analyzing sends this hypothetical portfolio and comparison to DeepSeek.
          </p>
        )}
        {w.proposal.error && (
          <p className="field-error" role="alert">
            {w.proposal.error}
          </p>
        )}
        <Button
          className="analyze-button"
          type="submit"
          data-testid="compare-trade"
          disabled={!w.marketReady || !w.proposal.result}
        >
          Analyze impact <ArrowRight size={17} />
        </Button>
        <p className="hypothetical-note">
          {w.mode === 'add'
            ? 'Hypothetical purchase with new money.'
            : 'Hypothetical switch within your portfolio.'}{' '}
          No trade is placed.
        </p>
      </form>
    </section>
  );
}
