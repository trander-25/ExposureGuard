'use client';
import { useId, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { Catalog } from '@/lib/exposure/types';
interface Props {
  catalog: Catalog;
  value: number;
  onChange: (id: number) => void;
  label: string;
}
export function TokenPicker({ catalog, value, onChange, label }: Props) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [unreviewed, setUnreviewed] = useState(false);
  const rows = useMemo(
    () =>
      catalog.tokens.filter((t) => {
        const asset = catalog.assets.find((a) => a.rwaId === t.rwaId);
        return (
          (unreviewed || t.exposureSupportStatus !== 'unsupported') &&
          `${t.symbol} ${t.name} ${t.issuerName} ${asset?.symbol} ${asset?.name}`
            .toLowerCase()
            .includes(query.toLowerCase())
        );
      }),
    [catalog, query, unreviewed],
  );
  const visible = rows.some((t) => t.cryptoId === value);
  return (
    <div className="token-picker">
      <label htmlFor={`${id}-search`}>Search underlying asset or token</label>
      <div className="search-field">
        <Search size={16} aria-hidden="true" />
        <input
          id={`${id}-search`}
          type="search"
          placeholder="NVIDIA, gold, SPY…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={80}
        />
      </div>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={visible ? value : ''}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        <option value="" disabled>
          {rows.length ? 'Select a token and issuer' : 'No matching tokens'}
        </option>
        {rows.map((t) => (
          <option key={t.cryptoId} value={t.cryptoId}>
            {t.symbol} · {t.issuerName || 'Unknown issuer'}
            {t.exposureSupportStatus === 'unsupported' ? ' · unreviewed' : ''}
          </option>
        ))}
      </select>
      {!rows.length && (
        <p className="field-help">
          No matches in the five-asset MVP catalog. Try NVIDIA, Apple, Microsoft, SPY or gold.
        </p>
      )}
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={unreviewed}
          onChange={(e) => setUnreviewed(e.target.checked)}
        />{' '}
        Include unreviewed instruments
      </label>
      {query && !visible && (
        <p className="field-help">Select a matching result to change your token.</p>
      )}
    </div>
  );
}
