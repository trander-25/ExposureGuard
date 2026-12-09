'use client';
import { useRef, useState } from 'react';
import { Plus, Pencil, Trash2, RotateCcw, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { TokenPicker } from '@/components/ui/token-picker';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { FinancialValue } from '@/components/investment/financial-value';
import { AssetIdentity } from '@/components/investment/asset-identity';
import type { InvestmentWorkspace } from '@/hooks/use-investment-workspace';
import { useVisualViewport } from '@/hooks/use-visual-viewport';
import { money } from '@/lib/formatting';
export function Holdings({
  workspace: w,
  addToken,
}: {
  workspace: InvestmentWorkspace;
  addToken?: number;
}) {
  const viewport = useVisualViewport();
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const addTrigger = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(!!addToken),
    [editing, setEditing] = useState<string | null>(null),
    [token, setToken] = useState(addToken || 4705),
    [amount, setAmount] = useState('1000'),
    [inputMode, setInputMode] = useState<'usd' | 'quantity'>('usd'),
    [error, setError] = useState<string | null>(null);
  function add(event: React.MouseEvent<HTMLButtonElement>) {
    lastTrigger.current = event.currentTarget;
    setEditing(null);
    setToken(w.selectedToken);
    setAmount('1000');
    setInputMode('usd');
    setError(null);
    setOpen(true);
  }
  return (
    <section className="panel holdings-panel" aria-labelledby="holdings-title">
      <div className="panel-heading">
        <div className="heading-with-info">
          <h2 id="holdings-title">Your holdings</h2>
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="info-button" aria-label="About this portfolio">
                <Info size={15} />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              Initial allocations are hypothetical. Edit them to match your holdings. Saved in this
              browser; no wallet is connected.
            </TooltipContent>
          </Tooltip>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={add}
          ref={addTrigger}
          disabled={!w.marketReady}
          data-testid="build-portfolio"
        >
          <Plus size={15} aria-hidden="true" />
          Add asset
        </Button>
      </div>
      <div
        className="holdings-list"
        role="region"
        aria-label="Your portfolio holdings"
        tabIndex={w.positions.length ? 0 : undefined}
      >
        {w.positions.length ? (
          <table className="portfolio-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Position value</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {w.positions.map((p) => {
                const t = w.catalog.tokens.find((t) => t.cryptoId === p.cryptoId);
                const value = w.valuation.positions.find((v) => v.positionId === p.positionId);
                return (
                  <tr key={p.positionId} data-testid="holding-row">
                    <td>
                      <AssetIdentity tokenName catalog={w.catalog} cryptoId={p.cryptoId} />
                      <details className="holding-details">
                        <summary>Details</summary>
                        <dl>
                          <div>
                            <dt>Quantity</dt>
                            <dd>
                              {p.inputMode === 'quantity'
                                ? new Intl.NumberFormat('en-US', {
                                    maximumFractionDigits: 8,
                                  }).format(p.quantity!)
                                : 'Entered USD value'}
                            </dd>
                          </div>
                          <div>
                            <dt>Individual token price</dt>
                            <dd>
                              {t?.marketPriceUsd != null ? money(t.marketPriceUsd) : 'Unavailable'}
                            </dd>
                          </div>
                          <div>
                            <dt>CMC crypto_id / rwa_id</dt>
                            <dd>
                              {p.cryptoId} / {p.rwaId}
                            </dd>
                          </div>
                        </dl>
                      </details>
                    </td>
                    <td className="numeric">
                      {!w.marketReady ? (
                        'Unavailable'
                      ) : value ? (
                        <FinancialValue value={value.valueUsd} />
                      ) : (
                        <span className="missing-value">Quote unavailable</span>
                      )}
                    </td>
                    <td className="row-actions">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${t?.symbol || p.cryptoId}`}
                        onClick={(event) => {
                          lastTrigger.current = event.currentTarget;
                          setEditing(p.positionId);
                          setToken(p.cryptoId);
                          setAmount(String(p.inputMode === 'quantity' ? p.quantity : p.valueUsd));
                          setInputMode(p.inputMode === 'quantity' ? 'quantity' : 'usd');
                          setError(null);
                          setOpen(true);
                        }}
                      >
                        <Pencil size={15} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${t?.symbol || p.cryptoId}`}
                        onClick={() => w.remove(p.positionId)}
                      >
                        <Trash2 size={15} />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="empty-holdings">
            <h3>{w.loading && !w.marketReady ? 'Loading your holdings…' : 'No holdings yet'}</h3>
            <p>
              {w.loading && !w.marketReady
                ? 'Waiting for verified market data.'
                : 'Add an asset or simulate your first investment.'}
            </p>
          </div>
        )}
      </div>
      <div className="holdings-footer">
        <div>
          {w.canUndo && (
            <button className="text-button" onClick={w.undo}>
              Undo
            </button>
          )}
          <button className="text-button" onClick={() => w.reset()} disabled={!w.marketReady}>
            <RotateCcw size={13} aria-hidden="true" />
            Reset
          </button>
          {w.positions.length > 0 && (
            <button className="text-button" onClick={w.clear}>
              Clear
            </button>
          )}
        </div>
      </div>
      {w.error && !open && (
        <p className="field-error" role="alert">
          {w.error}
        </p>
      )}
      {w.message && (
        <p className="portfolio-feedback" role="status">
          {w.message}
        </p>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="holding-dialog"
          style={
            viewport.mobile
              ? { top: viewport.top + viewport.height / 2, maxHeight: viewport.height - 24 }
              : undefined
          }
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            (lastTrigger.current?.isConnected ? lastTrigger.current : addTrigger.current)?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit holding' : 'Add asset'}</DialogTitle>
            <DialogDescription>
              {editing
                ? 'Update the amount you hold. Changes are saved on this device.'
                : 'Choose a real token and enter your position. The portfolio is stored on this device.'}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              try {
                if (editing) w.edit(editing, amount);
                else w.add(token, amount, inputMode);
                setOpen(false);
              } catch (e) {
                setError(e instanceof Error ? e.message : 'Check the holding amount.');
              }
            }}
          >
            {editing ? (
              <AssetIdentity tokenName catalog={w.catalog} cryptoId={token} />
            ) : (
              <TokenPicker
                catalog={w.catalog}
                value={token}
                onChange={setToken}
                label="Token you own"
              />
            )}
            <div className="form-pair">
              <div>
                <Label htmlFor="holding-input-mode">Enter as</Label>
                <select
                  id="holding-input-mode"
                  value={inputMode}
                  disabled={!!editing}
                  onChange={(e) => setInputMode(e.target.value as 'usd' | 'quantity')}
                >
                  <option value="usd">Position value (USD)</option>
                  <option value="quantity">Token quantity</option>
                </select>
              </div>
              <div>
                <Label htmlFor="holding-amount">
                  {inputMode === 'quantity' ? 'Token quantity' : 'Position value (USD)'}
                </Label>
                <Input
                  id="holding-amount"
                  name="holding-amount"
                  autoComplete="off"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min={inputMode === 'quantity' || !editing ? '0.000001' : '0'}
                  max="1000000000000"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>
            {inputMode === 'quantity' && (
              <p className="secondary-copy">
                Enter the displayed, tradable token quantity matching the quote. Raw on-chain
                balances may use a scaling multiplier.
              </p>
            )}
            {inputMode === 'usd' && !editing && (
              <p className="secondary-copy">
                Converted to quantity at the current individual token quote.
              </p>
            )}
            {(error || w.error) && (
              <p role="alert" className="field-error">
                {error || w.error}
              </p>
            )}
            <div className="button-row">
              <Button type="submit" data-testid="save-holding">
                Save holding
              </Button>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
