import { TokenLogo } from '@/components/portfolio/token-logo';
import type { Catalog } from '@/lib/exposure/types';
export { assetName } from '@/lib/exposure/labels';
import { assetName } from '@/lib/exposure/labels';
const colors: Record<string, string> = {
  NVDA: '#2563eb',
  TSLA: '#7c3aed',
  AAPL: '#047857',
  MSFT: '#0e7490',
  GOLD: '#835500',
  SPY: '#c2410c',
};
export function assetColor(symbol: string) {
  return colors[symbol] || '#64748b';
}
export function AssetIdentity({
  catalog,
  cryptoId,
  tokenName = false,
}: {
  catalog: Catalog;
  cryptoId: number;
  tokenName?: boolean;
}) {
  const token = catalog.tokens.find((t) => t.cryptoId === cryptoId);
  const asset = catalog.assets.find((a) => a.rwaId === token?.rwaId);
  const name =
    tokenName && token
      ? token.name
      : asset
        ? assetName(asset.symbol, asset.name)
        : 'Unresolved holding';
  return (
    <div className="asset-identity">
      <TokenLogo cryptoId={cryptoId} name={name} />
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
