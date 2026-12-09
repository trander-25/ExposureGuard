'use client';
import { useId, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ChevronsUpDown } from 'lucide-react';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from './dialog';
import { useVisualViewport } from '@/hooks/use-visual-viewport';
import type { Catalog } from '@/lib/exposure/types';
import { compositions } from '@/lib/etf/registry';
import { assetName } from '@/components/investment/asset-identity';
const pageSize = 40;
export function TokenPicker({
  catalog,
  value,
  onChange,
  label,
  showTokenName = false,
}: {
  catalog: Catalog;
  value: number;
  onChange: (id: number) => void;
  label: string;
  showTokenName?: boolean;
}) {
  const [open, setOpen] = useState(false),
    [all, setAll] = useState(false),
    [query, setQuery] = useState(''),
    [page, setPage] = useState(0);
  const viewport = useVisualViewport();
  const compact = viewport.mobile || (viewport.height > 0 && viewport.height < 560);
  const id = useId();
  const token = catalog.tokens.find((t) => t.cryptoId === value);
  const asset = catalog.assets.find((a) => a.rwaId === token?.rwaId);
  const terms = query.trim().toLocaleLowerCase('en').split(/\s+/).filter(Boolean);
  const assets = new Map(catalog.assets.map((a) => [a.rwaId, a]));
  const rows = catalog.tokens
    .filter((t) => all || t.exposureSupportStatus !== 'unsupported')
    .filter((t) => {
      const a = assets.get(t.rwaId);
      const text =
        `${t.symbol} ${t.name} ${a?.name} ${a?.symbol} ${a ? assetName(a.symbol, a.name) : ''} ${t.issuerName}`.toLocaleLowerCase(
          'en',
        );
      return terms.every((term) => text.includes(term));
    });
  const start = page * pageSize,
    visible = rows.slice(start, start + pageSize);
  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) {
      setQuery('');
      setPage(0);
    }
  }
  const trigger = (
    <Button
      id={id}
      variant="outline"
      role="combobox"
      aria-expanded={open}
      aria-controls={`${id}-options`}
      aria-haspopup="dialog"
      aria-labelledby={`${id}-label`}
      disabled={!catalog.tokens.length}
      className="token-combobox"
    >
      <span>
        {token ? (
          <>
            <strong>
              {showTokenName
                ? token.name
                : asset
                  ? assetName(asset.symbol, asset.name)
                  : token.name}
            </strong>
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
  );
  const options = (
    <Command loop shouldFilter={false}>
      <CommandInput
        placeholder="Search tokens…"
        aria-label="Search asset, token or issuer"
        name="token-search"
        autoComplete="off"
        spellCheck={false}
        maxLength={80}
        value={query}
        onValueChange={(text) => {
          setQuery(text);
          setPage(0);
        }}
      />
      <CommandList aria-label="Matching tokens">
        <CommandEmpty>No matches. Try another asset, token or issuer.</CommandEmpty>
        {catalog.assets
          .filter((a) => visible.some((t) => t.rwaId === a.rwaId))
          .map((a) => (
            <CommandGroup key={a.rwaId} heading={assetName(a.symbol, a.name)}>
              {visible
                .filter((t) => t.rwaId === a.rwaId)
                .map((t) => (
                  <CommandItem
                    key={t.cryptoId}
                    value={String(t.cryptoId)}
                    onSelect={() => {
                      onChange(t.cryptoId);
                      setOpen(false);
                      setQuery('');
                      setPage(0);
                    }}
                  >
                    <span className="token-option">
                      <strong>{t.symbol}</strong>
                      <small>{t.issuerName || 'Unknown issuer'}</small>
                      {t.exposureSupportStatus === 'unsupported' && (
                        <small className="instrument-coverage">Exposure not reviewed</small>
                      )}
                      {t.exposureSupportStatus === 'etf' &&
                        !compositions.some((c) => c.rwaId === t.rwaId) && (
                          <small className="instrument-coverage">Fund holdings unavailable</small>
                        )}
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
      <div className="search-pagination">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Previous tokens"
          disabled={page === 0}
          onClick={() => setPage((n) => n - 1)}
        >
          <ChevronLeft aria-hidden="true" size={16} />
        </Button>
        <span role="status">
          {rows.length
            ? `${start + 1}–${Math.min(start + pageSize, rows.length)} of ${rows.length} tokens`
            : 'No matching tokens'}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Next tokens"
          disabled={start + pageSize >= rows.length}
          onClick={() => setPage((n) => n + 1)}
        >
          <ChevronRight aria-hidden="true" size={16} />
        </Button>
      </div>
      <details className="other-instruments">
        <summary>More instruments</summary>
        <label>
          <input
            type="checkbox"
            checked={all}
            onChange={(e) => {
              setAll(e.target.checked);
              setPage(0);
            }}
          />
          <span>Include CMC tokens with unreviewed exposure</span>
        </label>
      </details>
    </Command>
  );
  return (
    <div className="token-picker">
      <Label htmlFor={id} id={`${id}-label`}>
        {label}
      </Label>
      {compact ? (
        <Dialog open={open} onOpenChange={changeOpen}>
          <DialogTrigger asChild>{trigger}</DialogTrigger>
          <DialogContent
            id={`${id}-options`}
            className="asset-popover token-search-dialog"
            style={{
              top: viewport.top + viewport.height / 2,
              height: Math.min(620, viewport.height - 24),
              maxHeight: viewport.height - 24,
            }}
          >
            <DialogHeader className="token-search-heading">
              <DialogTitle>Choose a token</DialogTitle>
              <DialogDescription className="sr-only">
                Search by asset, token symbol or issuer. Selecting a result returns to the form.
              </DialogDescription>
            </DialogHeader>
            {options}
          </DialogContent>
        </Dialog>
      ) : (
        <Popover open={open} onOpenChange={changeOpen}>
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          <PopoverContent
            id={`${id}-options`}
            className="asset-popover p-0"
            align="start"
            collisionPadding={12}
            aria-label={`${label} selection`}
          >
            {options}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
