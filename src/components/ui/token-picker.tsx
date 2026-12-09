'use client';
import { useId, useMemo, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Command } from 'cmdk';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import type { Catalog } from '@/lib/exposure/types';

interface Props {
  catalog: Catalog;
  value: number;
  onChange: (id: number) => void;
  label: string;
}
// Radix Popover + cmdk composition follows the shadcn Command/Popover approach.
// Primitives own focus, keyboard navigation, dismissal and listbox behavior.
export function TokenPicker({ catalog, value, onChange, label }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [unreviewed, setUnreviewed] = useState(false);
  const selected = catalog.tokens.find((t) => t.cryptoId === value);
  const selectedAsset = catalog.assets.find((a) => a.rwaId === selected?.rwaId);
  const rows = useMemo(
    () => catalog.tokens.filter((t) => unreviewed || t.exposureSupportStatus !== 'unsupported'),
    [catalog.tokens, unreviewed],
  );
  return (
    <div className="token-picker">
      <label id={`${id}-label`} htmlFor={id}>
        {label}
      </label>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery('');
        }}
      >
        <Popover.Trigger asChild>
          <button
            id={id}
            type="button"
            className="token-combobox"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-popover`}
            aria-haspopup="dialog"
            aria-labelledby={`${id}-label`}
            disabled={!catalog.tokens.length}
          >
            <span>
              {selected ? (
                <>
                  <strong>{selected.symbol}</strong>
                  <small>
                    {selectedAsset?.name} · {selected.issuerName || 'Unknown issuer'}
                  </small>
                </>
              ) : (
                'Choose a token'
              )}{' '}
            </span>
            <ChevronsUpDown size={18} />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            id={`${id}-popover`}
            aria-label={`${label} selection`}
            className="token-popover"
            align="start"
            sideOffset={6}
            collisionPadding={16}
          >
            <Command label={`Choose ${label.toLowerCase()}`} loop>
              <div className="token-search">
                <Search size={18} />
                <Command.Input
                  aria-label="Search underlying asset or token"
                  placeholder="Search token, asset or issuer…"
                  value={query}
                  onValueChange={setQuery}
                  maxLength={80}
                />
              </div>
              <Command.List className="token-results" aria-label="Matching tokens">
                <Command.Empty>
                  No matches. Try NVIDIA, Tesla, Apple, Microsoft, SPY or gold.
                </Command.Empty>
                <Command.Group heading={unreviewed ? 'CMC instruments' : 'Reviewed tokens'}>
                  {rows.map((token) => {
                    const asset = catalog.assets.find((a) => a.rwaId === token.rwaId);
                    return (
                      <Command.Item
                        key={token.cryptoId}
                        value={`${token.symbol} ${token.name} ${asset?.name} ${asset?.symbol} ${token.issuerName} ${token.cryptoId}`}
                        onSelect={() => {
                          onChange(token.cryptoId);
                          setOpen(false);
                          setQuery('');
                        }}
                      >
                        <Check
                          size={17}
                          aria-hidden="true"
                          style={{ opacity: value === token.cryptoId ? 1 : 0 }}
                        />
                        <span>
                          <strong>{token.symbol}</strong>
                          <small>
                            {asset?.name} · {token.issuerName || 'Unknown issuer'}
                          </small>
                          {token.exposureSupportStatus === 'unsupported' && (
                            <small>Unreviewed exposure</small>
                          )}
                        </span>
                      </Command.Item>
                    );
                  })}
                </Command.Group>
              </Command.List>
              <details className="token-options">
                <summary>More instruments</summary>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={unreviewed}
                    onChange={(e) => setUnreviewed(e.target.checked)}
                  />
                  Include unreviewed instruments
                </label>
                <p>These are real CMC instruments whose underlying exposure remains unresolved.</p>
              </details>
            </Command>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
