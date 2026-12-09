import Link from 'next/link';
import { spySnapshot } from '@/lib/etf/registry';
export default function Methodology() {
  return (
    <main id="main-content" className="document-page">
      <Link href="/">← Back to ExposureGuard AI</Link>
      <h1>Follow the exposure.</h1>
      <p className="document-lead">
        An estimate of underlying economic sensitivity, with every assumption visible.
      </p>
      <h2>One portfolio, separate dimensions</h2>
      <p>
        Token allocation groups entered USD values by CMC crypto_id. Underlying exposure groups
        reviewed products by rwa_id, with partial look-through for SPYon. Issuer allocation groups
        each token’s full position value by issuer_id. Reference asset categories use CMC
        asset_type. These dimensions must never be added together.
      </p>
      <h2>USD values and token quantities</h2>
      <p>
        USD notionals are explicit hypothetical inputs. Quantity mode uses quantity × the individual
        token’s positive USD quote, with both source and retrieval times within fifteen minutes.
        Missing or stale quotes leave quantity positions explicitly unvalued and outside known USD
        totals. Aggregate asset prices and demo prices are never substituted.
      </p>
      <h2>Direct and indirect exposure</h2>
      <p>
        For a supported token, direct exposure equals entered USD position value. For SPYon, each
        disclosed constituent receives position value × constituent weight. When a constituent also
        appears as a direct holding, its verified CMC rwa_id combines both paths. Share classes stay
        separate.
      </p>
      <pre>
        E(asset) = direct USD + Σ(ETF USD × holding weight){'\n'}W(asset) = E(asset) / portfolio USD
        × 100
      </pre>
      <h2>Partial data stays partial</h2>
      <p>
        SPY’s fund top holdings snapshot dated {spySnapshot.asOfDate} discloses 35.79%. The
        remaining 64.21% stays in “Other undisclosed SPY holdings.” Another 3.88% has named fund
        constituents without a verified CMC mapping here, so those contributions remain isolated and
        unresolved. Resolved SPY constituent coverage is 31.91%. No missing value becomes zero.
      </p>
      <h2>The hypothetical example</h2>
      <p>
        $4,000 NVDAx + $4,000 SPYon + $2,000 PAXG = $10,000. NVIDIA exposure is $4,000 + ($4,000 ×
        5.07%) = $4,202.80, or 42.028%. Adding $2,000 NVDAon gives $6,202.80 / $12,000 = 51.69%, a
        +9.66 percentage-point change. Ondo allocation moves from 40% to 50%.
      </p>
      <p>
        Replacing $2,000 NVDAx with NVDAon instead leaves NVIDIA exposure and total value unchanged,
        while Ondo allocation moves from 40% to 60%.
      </p>
      <h2>Simulation boundaries</h2>
      <p>
        Add capital increases portfolio value by the proposed amount. Replacement subtracts the
        amount from the selected position and adds the same amount to the destination. We
        recalculate the complete portfolio, excluding fees, taxes, slippage and currency changes.
      </p>
      <p>
        Ten reviewed token IDs covering NVIDIA, Tesla, SPY, gold, Apple and Microsoft use an
        approximate proportional unleveraged reference sensitivity model. Other
        instruments—including derivative wrappers—remain unresolved. A CMC token-to-asset mapping
        alone does not establish identical units, backing, redemption rights, legal ownership, or a
        linear payoff. This is not a legal or credit analysis.
      </p>
      <h2>Freshness and provenance</h2>
      <p>
        Quotes are cached for at least five minutes. Metadata is cached for 24 hours. The
        application requires real CMC responses and distinguishes live retrievals, cached responses
        and unavailable data. No demo catalog is substituted when CMC fails. Catalog retrieval and
        response times must be within fifteen minutes; the interface refreshes every five minutes.
        CMC source-update timestamps and retrieval timestamps are separate. A recent fetch does not
        guarantee the underlying quote has updated. Market prices are references; quantity
        calculations require a fresh individual token quote.
      </p>
      <h2>Counts and concentration</h2>
      <p>
        Reference counts use distinct verified parent rwa_id values; issuer counts use known
        issuer_id values. HHI sums squared fractional portfolio weights. Known underlying, issuer
        and category HHI exclude unresolved groups without renormalizing their weights. These
        partial concentration measures are not total risk scores.
      </p>
      <h2>AI interpretation and privacy</h2>
      <p>
        DeepSeek Flash receives the relevant hypothetical scenario only after explicit consent.
        Authoritative numbers come from backend calculations. Report metric and evidence IDs must
        belong to the current snapshot; invalid output is rejected. Optional investigation permits
        at most four scoped read-only tool calls. AI failure leaves the deterministic analysis
        usable. Valid citations do not prove every interpretation is correct. No wallet or trading
        access is requested.
      </p>
      <h2>Sources</h2>
      <ul>
        <li>
          <a href={spySnapshot.sourceUrl}>State Street SPY fund and holdings</a>
        </li>
        <li>
          <a href="https://ondo.finance/ondo-stocks">Ondo Stocks and SPYon</a>
        </li>
        <li>
          <a href="https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets/">
            CoinMarketCap RWA API
          </a>
        </li>
        <li>
          <a href="https://syndication.finra.org/content/concentrate-concentration-risk-0">
            FINRA concentration risk
          </a>
        </li>
        <li>
          <a href="https://www.morningstar.com/help-center/portfolio/stock-intersection">
            Morningstar Stock Intersection
          </a>
        </li>
      </ul>
      <p className="disclaimer">
        Exposure Guard provides informational estimates of economic exposure. It does not establish
        legal ownership, evaluate every investment risk, or provide personalized investment advice.
      </p>
    </main>
  );
}
