'use client';
import { useRef, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { TokenPicker } from '@/components/ui/token-picker';
import type { InvestmentWorkspace } from '@/hooks/use-investment-workspace';
import { AssetIdentity, assetColor, assetName } from './asset-identity';
import { FinancialValue } from './financial-value';
import { percent } from '@/lib/formatting';

export function PortfolioCard({ workspace: w }: { workspace: InvestmentWorkspace }) {
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const [adding, setAdding] = useState(false);
  const [token, setToken] = useState(36992);
  const [amount, setAmount] = useState('1000');
  const [inputMode, setInputMode] = useState<'usd' | 'quantity'>('usd');
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog>
      <section className="portfolio-card surface" aria-labelledby="portfolio-title">
        <div className="portfolio-heading">
          <h2 id="portfolio-title">Current portfolio</h2>
          <span className="portfolio-name">{w.portfolioName}</span>
        </div>
        {(w.portfolioName === 'Starter portfolio' || w.portfolioName === 'ETF portfolio') && (
          <p className="portfolio-input-note">
            Example amounts. Edit these to match your holdings.
          </p>
        )}
        <div className="portfolio-total">
          <strong data-testid="portfolio-total">
            {w.loading && !w.positions.length ? (
              <Skeleton className="h-11 w-36" role="status" aria-label="Loading portfolio value" />
            ) : (
              <FinancialValue value={w.report.totalValueUsd} />
            )}
          </strong>
          <div className="portfolio-actions">
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                data-testid="build-portfolio"
                onClick={(event) => {
                  returnFocus.current = event.currentTarget;
                  setAdding(true);
                  setError(null);
                }}
                disabled={!w.marketReady}
              >
                <Plus size={16} /> Add holding
              </Button>
            </DialogTrigger>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                onClick={(event) => {
                  returnFocus.current = event.currentTarget;
                  setAdding(false);
                  setError(null);
                }}
                aria-label="Edit portfolio"
              >
                <Pencil size={15} />
                Edit
              </Button>
            </DialogTrigger>
          </div>
        </div>
        <div
          className="allocation-strip"
          role="img"
          aria-label={
            w.marketReady
              ? `Current allocation: ${w.report.underlyingAllocation.map((r) => `${assetName(r.symbol, r.name)} ${percent(r.weightPercent)}`).join(', ')}`
              : 'Allocation unavailable until market data is verified'
          }
        >
          {w.marketReady &&
            w.report.underlyingAllocation.map((row) => (
              <span
                key={row.id}
                style={{ width: `${row.weightPercent}%`, background: assetColor(row.symbol) }}
              />
            ))}
        </div>
        {w.loading && !w.positions.length ? (
          <div className="holdings-loading" aria-label="Loading verified holdings">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : w.positions.length ? (
          <div
            className="holdings-scroll"
            role="region"
            aria-label="Your portfolio holdings"
            tabIndex={w.positions.length > 3 ? 0 : undefined}
          >
            <Table aria-label="Portfolio holdings" className="holdings-table">
              <TableBody>
                {w.positions.map((p) => (
                  <TableRow key={p.positionId} data-testid="holding-row">
                    <TableCell>
                      <AssetIdentity catalog={w.catalog} cryptoId={p.cryptoId} />
                    </TableCell>
                    <TableCell className="holding-value">
                      {p.inputMode === 'quantity' ? (
                        w.valuation.positions.find((v) => v.positionId === p.positionId) ? (
                          <FinancialValue
                            value={
                              w.valuation.positions.find((v) => v.positionId === p.positionId)!
                                .valueUsd
                            }
                          />
                        ) : (
                          'Unvalued'
                        )
                      ) : (
                        <FinancialValue value={p.valueUsd} />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {w.positions.length > 3 && (
              <p className="holdings-scroll-note">
                {w.positions.length} holdings · Scroll to view all
              </p>
            )}
          </div>
        ) : (
          <p className="empty-holdings">Add your holdings to compare an investment.</p>
        )}
        <DialogContent
          className="portfolio-dialog"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocus.current?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>{adding ? 'Add holding' : 'Edit portfolio'}</DialogTitle>
            <DialogDescription>
              Holdings are saved on this device. Changes can be undone.
            </DialogDescription>
          </DialogHeader>
          {!adding && (
            <div
              className="managed-holdings"
              role="region"
              aria-label="Manage all holdings"
              tabIndex={w.positions.length > 3 ? 0 : undefined}
            >
              {w.positions.map((p) => {
                const t = w.catalog.tokens.find((t) => t.cryptoId === p.cryptoId);
                return (
                  <div className="managed-row" key={p.positionId}>
                    <AssetIdentity catalog={w.catalog} cryptoId={p.cryptoId} />
                    <div className="managed-amount">
                      <Label
                        className="sr-only"
                        htmlFor={`holding-${p.positionId}`}
                      >{`${p.inputMode === 'quantity' ? 'Quantity' : 'USD value'} for ${t?.symbol || p.cryptoId}`}</Label>
                      <Input
                        key={`${p.positionId}:${p.quantity}:${p.valueUsd}`}
                        id={`holding-${p.positionId}`}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="1000000000000"
                        step="any"
                        defaultValue={p.inputMode === 'quantity' ? p.quantity : p.valueUsd}
                        onBlur={(e) => w.edit(p.positionId, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') e.currentTarget.blur();
                        }}
                      />
                      <span>{p.inputMode === 'quantity' ? 'tokens' : 'USD'}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${t?.symbol || p.cryptoId}`}
                      onClick={() => w.remove(p.positionId)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
          {w.error && (
            <p className="field-error" role="alert">
              {w.error}
            </p>
          )}
          {adding ? (
            <form
              className="holding-form"
              onSubmit={(e) => {
                e.preventDefault();
                try {
                  w.add(token, amount, inputMode);
                  setAdding(false);
                  setError(null);
                } catch (e) {
                  setError(
                    e instanceof Error && !e.message.startsWith('[')
                      ? e.message
                      : 'Enter a valid holding amount.',
                  );
                }
              }}
            >
              <TokenPicker
                catalog={w.catalog}
                value={token}
                onChange={setToken}
                label="Token you own"
              />
              <div className="form-pair">
                <div>
                  <Label htmlFor="holding-input-mode">Value or quantity</Label>
                  <select
                    id="holding-input-mode"
                    value={inputMode}
                    onChange={(e) => setInputMode(e.target.value as 'usd' | 'quantity')}
                  >
                    <option value="usd">Total value (USD)</option>
                    <option value="quantity">Number of tokens</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="new-holding-amount">
                    {inputMode === 'usd' ? 'Holding value (USD)' : 'Number of tokens'}
                  </Label>
                  <Input
                    id="new-holding-amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    type="number"
                    inputMode="decimal"
                    min="0.000001"
                    max="1000000000000"
                    step="any"
                    required
                  />
                </div>
              </div>
              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}
              <div className="button-row">
                <Button variant="secondary" type="submit" data-testid="save-holding">
                  Save holding
                </Button>
                <Button variant="ghost" type="button" onClick={() => setAdding(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <Button variant="outline" onClick={() => setAdding(true)} disabled={!w.marketReady}>
              <Plus size={16} /> Add holding
            </Button>
          )}
          {!adding && (
            <div className="management-actions">
              <Button
                variant="outline"
                data-testid="try-example"
                onClick={() => w.reset()}
                disabled={!w.marketReady}
              >
                Reset portfolio
              </Button>
              <Button variant="ghost" onClick={w.clear} disabled={!w.positions.length}>
                Clear portfolio
              </Button>
              {w.canUndo && (
                <Button variant="outline" onClick={w.undo}>
                  Undo
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </section>
    </Dialog>
  );
}
