const names: Record<string, string> = {
  NVDA: 'NVIDIA',
  TSLA: 'Tesla',
  AAPL: 'Apple',
  MSFT: 'Microsoft',
  GOLD: 'Gold',
  SPY: 'S&P 500 fund',
  CRCL: 'Circle',
};
export const assetName = (symbol: string, fallback = symbol) => names[symbol] || fallback;
export const assetClassName = (type: string) =>
  ({
    stock: 'Equities',
    commodity: 'Commodities',
    etf: 'ETFs',
    currency: 'Currencies',
    government_security: 'Government securities',
    real_estate: 'Real estate',
    unknown: 'Unclassified',
  })[type] || type.replaceAll('_', ' ');
