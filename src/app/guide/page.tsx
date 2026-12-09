import type { Metadata } from 'next';
import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
export const metadata: Metadata = { title: 'How to use Exposure Guard' };
export default function Guide() {
  return (
    <AppShell>
      <main id="main-content" className="document-page">
        <h1>Before you buy another token</h1>
        <p className="document-lead">
          Exposure Guard shows whether an RWA investment adds a new asset or repeats exposure you
          already hold.
        </p>
        <h2>1. Set your holdings</h2>
        <p>
          The first visit opens My portfolio with hypothetical allocations using real token
          identities and prices. Select <strong>Add asset</strong> to enter a token and its value or
          quantity. A USD amount is converted to quantity using that token’s current individual
          quote. Use the pencil to edit a holding or the bin to remove it. Undo restores the last
          change.
        </p>
        <p>
          Your quantities are saved in this browser. Price refreshes update values without changing
          the quantities. Reset explicitly restores the initial allocations; existing saved holdings
          are never replaced automatically.
        </p>
        <h2>2. Choose your investment</h2>
        <p>
          In <strong>Simulate investment</strong>, choose an RWA token and enter how much new money
          you would add. The selected underlying asset and issuer appear below the fields. The
          initial result is already calculated; changing inputs updates the preview.
        </p>
        <p>
          Select <strong>Simulate investment</strong> to calculate the comparison and request
          additional investment insights together. Your hypothetical portfolio and proposed
          investment are sent to DeepSeek for this explanation. No trade is placed and saved
          holdings stay unchanged.
        </p>
        <h2>3. Read what changes</h2>
        <p>
          Paired bars compare the selected underlying asset, issuer and asset class before and after
          the purchase. The last pair shows the largest known underlying concentration. A change
          marked <strong>pp</strong> is a percentage-point change.
        </p>
        <p>
          Different tokens may track the same asset. Adding an existing asset can still reduce the
          largest concentration elsewhere. Read the explanation and the unknown-data labels
          together; lower concentration does not guarantee lower overall risk.
        </p>
        <h2>Find more tokens</h2>
        <p>
          Use <Link href="/explore">Explore</Link> to search by name or symbol, filter by asset
          class or issuer, and send a token to the simulator. Tokens whose payoffs have not been
          reviewed remain unresolved in the underlying view.
        </p>
        <h2>Check the evidence</h2>
        <p>
          <Link href="/data">Data &amp; API</Link> shows the implemented CMC endpoints, current
          timestamps, a small genuine response excerpt and observed limitations.{' '}
          <Link href="/methodology">Methodology</Link> explains valuation, grouping, HHI and
          assumptions.
        </p>
        <p>
          Missing or stale token prices are shown as unavailable. Refresh CMC data and retry; no
          sample price replaces a missing quote. If DeepSeek is unavailable, the calculated exposure
          comparison remains usable.
        </p>
        <Link href="/">Return to your portfolio</Link>
      </main>
    </AppShell>
  );
}
