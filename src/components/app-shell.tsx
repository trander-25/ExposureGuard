'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, ArrowUpRight } from 'lucide-react';
import { useMarketCatalog } from './market-provider';
import { dateTime } from '@/lib/formatting';

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const m = useMarketCatalog();
  const cached =
    m.catalog.state === 'cached' || !!m.error || !!m.catalog.message?.includes('refresh failed');
  return (
    <>
      <header className="product-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="Exposure Guard home">
            <ShieldCheck size={24} aria-hidden="true" />
            <span>Exposure Guard</span>
          </Link>
          <nav aria-label="Main navigation">
            {[
              ['/', 'Portfolio'],
              ['/explore', 'Explore'],
              ['/methodology', 'Methodology'],
            ].map(([href, label]) => (
              <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </nav>
          <Link
            className="cmc-status"
            href="/data"
            title={
              m.catalog.retrievedAt
                ? `Last successful CMC retrieval: ${dateTime(m.catalog.retrievedAt)}`
                : 'Check CMC connection and data sources'
            }
          >
            <i
              data-state={
                m.loading
                  ? 'loading'
                  : !m.marketReady
                    ? 'unavailable'
                    : cached
                      ? 'cached'
                      : 'recent'
              }
            />
            <span>
              {m.loading
                ? 'Checking CMC'
                : !m.marketReady
                  ? 'CMC unavailable'
                  : cached
                    ? 'CMC · Cached'
                    : 'CMC · Updated'}
            </span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </header>
      {children}
      <footer className="product-footer">
        <p>Exposure estimates for information only. No trades are placed.</p>
        <div>
          <Link href="/data">Data &amp; API</Link>
          <Link href="/guide">Help</Link>
          <a href="https://coinmarketcap.com/" target="_blank" rel="noreferrer">
            Data by CoinMarketCap <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </div>
      </footer>
    </>
  );
}
export function MarketNotice() {
  const m = useMarketCatalog();
  if (m.marketReady && !m.error && !m.catalog.message?.includes('refresh failed')) return null;
  return (
    <div className={`market-notice ${m.loading ? 'is-loading' : ''}`} role="status">
      <div>
        <strong>
          {m.loading
            ? 'Loading verified CMC data…'
            : m.marketReady
              ? 'Using a recent CMC snapshot'
              : 'Current market data is unavailable'}
        </strong>
        <p>
          {m.loading
            ? 'Your saved holdings stay on this device.'
            : m.marketReady
              ? 'Calculations use the last successful response and its original timestamp.'
              : 'We could not verify current token quotes. Saved holdings are preserved; no sample prices are substituted.'}
        </p>
      </div>
      {!m.loading && (
        <button className="plain-button" onClick={m.refresh}>
          Retry market data
        </button>
      )}
    </div>
  );
}
