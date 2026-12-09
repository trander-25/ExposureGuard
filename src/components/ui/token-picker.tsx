'use client';
import { useId, useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './command';
import { Button } from './button';
import { Label } from './label';
import type { Catalog } from '@/lib/exposure/types';
import { assetName } from '@/components/investment/asset-identity';

export function TokenPicker({
  catalog,
  value,
  onChange,
  label,
}: {
  catalog: Catalog;
  value: number;
  onChange: (id: number) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const id = useId();
  const token = catalog.tokens.find((t) => t.cryptoId === value);
  const asset = catalog.assets.find((a) => a.rwaId === token?.rwaId);
  const rows = catalog.tokens.filter((t) => all || t.exposureSupportStatus !== 'unsupported');
  return (
    <div className="token-picker">
      <Label htmlFor={id} id={`${id}-label`}>
        {label}
      </Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-options`}
            aria-haspopup="dialog"
            aria-labelledby={`${id}-label`}
            disabled={!rows.length}
            className="token-combobox"
          >
            <span>
              {token ? (
                <>
                  <strong>{asset ? assetName(asset.symbol, asset.name) : token.name}</strong>
                  <small>
                    {token.symbol} · {token.issuerName?.replace(/ Assets$/, '') || 'Unknown issuer'}
                  </small>
                </>
              ) : (
                'Choose an asset or token'
              )}
            </span>
            <ChevronsUpDown aria-hidden="true" size={16} />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          id={`${id}-options`}
          className="asset-popover p-0"
          align="start"
          collisionPadding={12}
          aria-label={`${label} selection`}
        >
          <Command loop>
            <CommandInput
              placeholder="Search token, asset or issuer…"
              aria-label="Search asset or token"
              maxLength={80}
            />
            <CommandList aria-label="Matching tokens">
              <CommandEmpty>
                No matches. Try NVIDIA, Tesla, Apple, Microsoft, SPY or gold.
              </CommandEmpty>
              {catalog.assets
                .filter((a) => rows.some((t) => t.rwaId === a.rwaId))
                .map((a) => (
                  <CommandGroup key={a.rwaId} heading={assetName(a.symbol, a.name)}>
                    {rows
                      .filter((t) => t.rwaId === a.rwaId)
                      .map((t) => (
                        <CommandItem
                          key={t.cryptoId}
                          value={`${t.symbol} ${t.name} ${a.name} ${assetName(a.symbol, a.name)} ${t.issuerName}`}
                          onSelect={() => {
                            onChange(t.cryptoId);
                            setOpen(false);
                          }}
                        >
                          <span className="token-option">
                            <strong>{t.symbol}</strong>
                            <small>
                              {t.issuerName || 'Unknown issuer'}
                              {t.exposureSupportStatus === 'unsupported'
                                ? ' · Unresolved exposure'
                                : ''}
                            </small>
                          </span>
                          <Check
                            className="ml-auto"
                            size={16}
                            aria-hidden="true"
                            style={{ opacity: t.cryptoId === value ? 1 : 0 }}
                          />
                        </CommandItem>
                      ))}
                  </CommandGroup>
                ))}
            </CommandList>
            <details className="other-instruments">
              <summary>More instruments</summary>
              <label>
                <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} />{' '}
                Include instruments with unresolved exposure
              </label>
            </details>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
