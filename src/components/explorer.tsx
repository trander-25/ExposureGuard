'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ChevronLeft, ChevronRight, ArrowRight, Plus } from 'lucide-react';
import { AppShell, MarketNotice } from './app-shell';
import { useMarketCatalog } from './market-provider';
import { assetClassName, assetName } from '@/lib/exposure/labels';
import { FinancialValue } from './investment/financial-value';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { money, dateTime } from '@/lib/formatting';
export function Explorer() {
  const m = useMarketCatalog();
  const [query, setQuery] = useState(''),
    [category, setCategory] = useState('all'),
    [issuer, setIssuer] = useState('all'),
    [page, setPage] = useState(0);
  const assets = new Map(m.catalog.assets.map((a) => [a.rwaId, a]));
  const classes = [...new Set(m.catalog.assets.map((a) => a.assetType))].sort();
  const issuers = useMemo(
    () =>
      [
        ...new Map(
          m.catalog.tokens
            .filter((t) => t.issuerId)
            .map((t) => [t.issuerId!, t.issuerName || t.issuerId!]),
        ).entries(),
      ].sort((a, b) => a[1].localeCompare(b[1])),
    [m.catalog],
  );
  const terms = query.toLocaleLowerCase('en').split(/\s+/).filter(Boolean);
  const filtered = m.catalog.tokens.filter((t) => {
    const a = assets.get(t.rwaId);
    return (
      (category === 'all' || a?.assetType === category) &&
      (issuer === 'all' || t.issuerId === issuer) &&
      terms.every((word) =>
        `${t.name} ${t.symbol} ${a?.name} ${a?.symbol} ${t.issuerName}`
          .toLocaleLowerCase('en')
          .includes(word),
      )
    );
  });
  const limit = 20;
  const current = Math.min(page, Math.max(0, Math.ceil(filtered.length / limit) - 1));
  const rows = filtered.slice(current * limit, (current + 1) * limit);
  return (
    <AppShell>
      <main id="main-content" className="dashboard-shell explorer-page">
        <header className="page-heading">
          <div>
            <h1>Explore RWA tokens</h1>
            <p>Find the assets and issuers behind your next investment.</p>
          </div>
          <span className="quiet-label">
            {m.catalog.tokens.length} named tokens · {m.catalog.assets.length} reference assets
          </span>
        </header>
        <MarketNotice />
        <section className="panel">
          <div className="explorer-filters">
            <div>
              <Label htmlFor="explorer-search">Search tokens and assets</Label>
              <div className="search-input">
                <Search size={17} aria-hidden="true" />
                <Input
                  id="explorer-search"
                  name="rwa-search"
                  autoComplete="off"
                  placeholder="Name, symbol or underlying asset"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(0);
                  }}
                  maxLength={80}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="asset-class-filter">Asset class</Label>
              <select
                id="asset-class-filter"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(0);
                }}
              >
                <option value="all">All asset classes</option>
                {classes.map((c) => (
                  <option key={c} value={c}>
                    {assetClassName(c)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="issuer-filter">Issuer</Label>
              <select
                id="issuer-filter"
                value={issuer}
                onChange={(e) => {
                  setIssuer(e.target.value);
                  setPage(0);
                }}
              >
                <option value="all">All issuers</option>
                {issuers.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="explorer-results-heading">
            <span role="status">{filtered.length} matching tokens</span>
            <span>
              USD · {m.catalog.retrievedAt ? dateTime(m.catalog.retrievedAt) : 'Not yet retrieved'}
            </span>
          </div>
          <div className="explorer-table-wrap">
            <table className="explorer-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Underlying / Class</th>
                  <th>Issuer</th>
                  <th>Token price</th>
                  <th>Market cap / 24h volume</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => {
                  const a = assets.get(t.rwaId);
                  return (
                    <tr key={t.cryptoId}>
                      <td data-label="Token">
                        <strong>{t.name}</strong>
                        <small>
                          {t.symbol} · ID {t.cryptoId}
                        </small>
                        {t.exposureSupportStatus === 'unsupported' && (
                          <small className="unreviewed-label">Underlying payoff not reviewed</small>
                        )}
                      </td>
                      <td data-label="Underlying / Class">
                        <strong>{a ? assetName(a.symbol, a.name) : 'Unknown asset'}</strong>
                        <small>{assetClassName(a?.assetType || 'unknown')}</small>
                      </td>
                      <td data-label="Issuer">{t.issuerName || 'Unknown issuer'}</td>
                      <td data-label="Token price" className="numeric">
                        {t.marketPriceUsd == null
                          ? 'Unavailable'
                          : money(t.marketPriceUsd, t.marketPriceUsd < 1 ? 6 : 2)}
                      </td>
                      <td data-label="Market cap / Volume" className="numeric">
                        <span>
                          {t.marketCap == null ? (
                            'Unavailable'
                          ) : (
                            <FinancialValue value={t.marketCap} />
                          )}
                        </span>
                        <small>
                          {t.volume24h == null ? (
                            'Volume unavailable'
                          ) : (
                            <FinancialValue value={t.volume24h} />
                          )}
                        </small>
                      </td>
                      <td className="explorer-actions">
                        <Button variant="outline" asChild>
                          <Link href={`/?token=${t.cryptoId}`}>
                            Simulate <ArrowRight size={13} aria-hidden="true" />
                          </Link>
                        </Button>
                        {t.marketPriceUsd != null && t.marketPriceUsd > 0 && (
                          <Button variant="ghost" size="icon" asChild>
                            <Link
                              href={`/?token=${t.cryptoId}&action=add`}
                              aria-label={`Add ${t.symbol} to portfolio`}
                            >
                              <Plus size={16} />
                            </Link>
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!rows.length && (
              <div className="empty-holdings">
                <h2>{m.loading ? 'Loading RWA tokens…' : 'No tokens match these filters'}</h2>
                <p>
                  {m.loading
                    ? 'Reading actual CMC relationships and available quotes.'
                    : 'Try another search, asset class or issuer.'}
                </p>
                {!m.loading && (
                  <button
                    className="text-button"
                    onClick={() => {
                      setQuery('');
                      setCategory('all');
                      setIssuer('all');
                      setPage(0);
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="explorer-pagination">
            <span>
              {filtered.length
                ? `${current * limit + 1}–${Math.min((current + 1) * limit, filtered.length)} of ${filtered.length}`
                : '0 results'}
            </span>
            <div>
              <Button
                variant="outline"
                aria-label="Previous page"
                disabled={current === 0}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft size={15} />
                Previous
              </Button>
              <Button
                variant="outline"
                aria-label="Next page"
                disabled={(current + 1) * limit >= filtered.length}
                onClick={() => setPage(current + 1)}
              >
                Next
                <ChevronRight size={15} />
              </Button>
            </div>
          </div>
        </section>
        <p className="explorer-limit">
          CMC reference relationships do not verify legal ownership or issuer solvency. Unreviewed
          instruments remain unresolved in the underlying exposure view.
        </p>
      </main>
    </AppShell>
  );
}
