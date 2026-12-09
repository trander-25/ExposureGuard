import type { Catalog } from '@/lib/exposure/types';
const names: Record<string, string> = {
  NVDA: 'NVIDIA',
  TSLA: 'Tesla',
  AAPL: 'Apple',
  MSFT: 'Microsoft',
  GOLD: 'Gold',
  SPY: 'S&P 500 fund',
};
const colors: Record<string, string> = {
  NVDA: '#2563eb',
  TSLA: '#7c3aed',
  AAPL: '#047857',
  MSFT: '#0e7490',
  GOLD: '#835500',
  SPY: '#c2410c',
};
export function assetName(symbol: string, fallback = symbol) {
  return names[symbol] || fallback;
}
export function assetColor(symbol: string) {
  return colors[symbol] || '#64748b';
}
export function AssetIdentity({ catalog, cryptoId }: { catalog: Catalog; cryptoId: number }) {
  const token = catalog.tokens.find((t) => t.cryptoId === cryptoId);
  const asset = catalog.assets.find((a) => a.rwaId === token?.rwaId);
  const name = asset ? assetName(asset.symbol, asset.name) : 'Unresolved holding';
  return (
    <div className="asset-identity">
      <span
        className="asset-initial"
        aria-hidden="true"
        style={{
          color: assetColor(asset?.symbol || ''),
          backgroundColor: `${assetColor(asset?.symbol || '')}12`,
        }}
      >
        {name.slice(0, 1)}
      </span>
      <span>
        <strong>{name}</strong>
        <small>
          {token?.symbol || 'Identity unavailable'} ·{' '}
          <span title={token?.issuerName || undefined}>
            {token?.issuerName?.replace(/ Assets$/, '') || 'Unknown issuer'}
          </span>
        </small>
      </span>
    </div>
  );
}
