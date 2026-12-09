'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, ArrowUpRight, LoaderCircle } from 'lucide-react';
import { useMarketCatalog } from './market-provider';
import { dateTime } from '@/lib/formatting';
import { marketFreshness } from '@/lib/cmc/freshness';

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const m = useMarketCatalog();
  const freshness = marketFreshness(m.catalog, m.clock);
  const delayed = freshness.delayed || !!m.error || !!m.catalog.message?.includes('refresh failed');
  const initialLoading = m.loading && !m.catalog.retrievedAt;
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
              m.catalog.responseTimestamp
                ? `CMC response: ${dateTime(m.catalog.responseTimestamp)}. ${delayed ? 'Update delayed.' : 'Checks for updates every minute while open.'}`
                : 'Check CMC connection and data sources'
            }
          >
            <i
              data-state={
                initialLoading
                  ? 'loading'
                  : !m.marketReady
                    ? 'unavailable'
                    : delayed
                      ? 'cached'
                      : 'recent'
              }
            />
            <span>
              {initialLoading
                ? 'Checking CMC'
                : !m.marketReady
                  ? 'CMC unavailable'
                  : delayed
                    ? 'CMC · Update delayed'
                    : `CMC · ${freshness.label}`}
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
  const freshness = marketFreshness(m.catalog, m.clock);
  const starting = m.loading && !m.catalog.retrievedAt;
  if (
    m.marketReady &&
    !freshness.delayed &&
    !m.error &&
    !m.catalog.message?.includes('refresh failed')
  )
    return null;
  return (
    <div
      className={`market-notice ${m.loading ? 'is-loading' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="market-notice-content">
        {m.loading && <LoaderCircle className="market-loading-icon" size={20} aria-hidden="true" />}
        <div>
          <strong>
            {starting
              ? 'Preparing your workspace'
              : m.loading
                ? 'Loading verified CMC data…'
                : m.marketReady
                  ? 'Market data update is delayed'
                  : 'Current market data is unavailable'}
          </strong>
          <p>
            {starting
              ? 'The market service may take a minute to start. Your portfolio will appear automatically.'
              : m.loading
                ? 'Checking for updated quotes. Your saved holdings stay on this device.'
                : m.marketReady
                  ? `Last CMC response: ${dateTime(m.catalog.responseTimestamp)}. Calculations retain that timestamp while we retry.`
                  : 'We could not verify current token quotes. Saved holdings are preserved; no sample prices are substituted.'}
          </p>
        </div>
      </div>
      {!m.loading && (
        <button className="plain-button" onClick={m.refresh}>
          Retry market data
        </button>
      )}
    </div>
  );
}
