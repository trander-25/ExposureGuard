import Link from 'next/link';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'How to use ExposureGuard AI' };

export default function Guide() {
  return (
    <main id="main-content" className="document-page help-page">
      <Link href="/#workspace">← Back to your portfolio</Link>
      <h1>Understand what your next trade would change.</h1>
      <p className="document-lead">
        ExposureGuard compares the assets and token providers behind your holdings before and after
        a hypothetical trade. You enter the holdings; CoinMarketCap supplies the token relationships
        and available prices.
      </p>
      <p>
        Two different tokens can track the same stock. Two different assets can share an issuer.
        ExposureGuard shows these connections so you can see what a proposed trade adds to your
        existing portfolio.
      </p>
      <h2>Your portfolio</h2>
      <p>
        On your first visit, a Starter portfolio is created after market data is verified: NVIDIA
        xStock $3,000, Tesla xStock $2,000 and PAX Gold $5,000. These are preconfigured hypothetical
        holdings, not imported personal investments. Existing saved portfolios are never replaced
        automatically.
      </p>
      <p>
        Choose <strong>Add holding</strong> to enter your own positions, or edit the values already
        shown. Choose a token by name, asset or issuer, enter its value, then select{' '}
        <strong>Save holding</strong>.
      </p>
      <ul>
        <li>
          <strong>Total value in USD:</strong> enter the value of the whole position. If your tokens
          are worth $1,000 in total, enter 1000.
        </li>
        <li>
          <strong>Number of tokens:</strong> enter how many you hold. The app multiplies this by
          that individual token’s current CMC quote. A missing or old quote cannot be used.
        </li>
      </ul>
      <p>
        Repeat for each holding. Your entries are saved in this browser. Use <strong>Edit</strong>{' '}
        to manage existing positions. Use <strong>Undo</strong> after adding, editing, removing,
        clearing or resetting the portfolio to restore the previous holdings.
      </p>
      <h2>Your next investment</h2>
      <ul>
        <li>
          <strong>Add new money:</strong> choose the token and amount you would add. The portfolio
          total increases by that amount.
        </li>
        <li>
          <strong>Switch a holding:</strong> choose an existing holding to reduce, a destination
          token and an amount. The amount cannot exceed the source holding’s known USD value. The
          portfolio total stays the same.
        </li>
      </ul>
      <p>
        Read the preview, then choose <strong>Analyze impact</strong>. Nothing is bought or sold.
        Fees, tax and slippage are not included.
      </p>
      <h2>Reading the analysis</h2>
      <p>
        Start with the summary. It tells you whether the proposal adds a verified underlying asset,
        adds an issuer and changes the known portfolio value. The charts then show the percentage
        linked to each asset and issuer.
      </p>
      <p>
        A NVIDIA allocation changing from 30% to 41.67% rises by{' '}
        <strong>11.67 percentage points</strong>. This describes the portfolio mix, not an
        investment return or price forecast. More issuers and more exposure to an existing asset can
        happen at the same time.
      </p>
      <p>
        Coverage tells you how much underlying exposure the app can explain. Missing mappings and
        undisclosed ETF holdings stay unresolved. Advanced counts and concentration measures are
        available in Data sources → Calculations.
      </p>
      <h2>Investment insights</h2>
      <p>
        Before analyzing, select <strong>Include investment insights</strong> and review the
        disclosure. Choosing <strong>Analyze impact</strong> then sends this hypothetical portfolio
        and comparison to DeepSeek. The calculated results appear immediately while AI is pending.
        No wallet is connected.
      </p>
      <p>
        You can also choose <strong>Generate insights</strong> from the results. The default
        explanation has three sections: what changed, why it matters and what remains unknown.
        Additional questions, research and the complete findings are available through expandable
        sections.
      </p>
      <p>
        The explanation discusses trade-offs and uncertainties. Its figures come from the calculated
        exposure analysis. Choose <strong>View sources &amp; insight details</strong> to follow a
        finding to its sources. A source reference does not guarantee every AI interpretation is
        correct.
      </p>
      <p>
        AI is optional. If an explanation is unavailable, the verified comparison remains usable.
        Editing an investment updates the calculated preview immediately and removes previous
        insights. Select Analyze impact to request new insights; edits never make an automatic AI
        request.
      </p>
      <h2>Common questions</h2>
      <details>
        <summary>Why can’t I compare right now?</summary>
        <p>
          The app needs a current verified CMC response and at least one valued holding. If market
          data is unavailable, use <strong>Retry market data</strong>. Your entered holdings remain
          saved. Analysis resumes when a current verified response is available.
        </p>
      </details>
      <details>
        <summary>Why is a quantity position unvalued?</summary>
        <p>
          Its individual token quote may be missing, too old or invalid. It is excluded from known
          USD totals and shown as unvalued. You can enter a USD position value that you know, or
          retry when a usable quote is available.
        </p>
      </details>
      <details>
        <summary>Does “cached” mean fake data?</summary>
        <p>
          No. It means a real previously retrieved CMC response. The original source and retrieval
          timestamps remain visible. Catalogs older than the permitted fifteen-minute window are
          blocked, and the interface refreshes every five minutes.
        </p>
      </details>
      <details>
        <summary>Is the ETF breakdown complete?</summary>
        <p>
          No. SPY uses a real, dated State Street top-holdings snapshot. Undisclosed holdings and
          constituents without a verified CMC mapping remain unresolved. The source and date are
          shown in Data sources.
        </p>
      </details>
      <details>
        <summary>Where is my portfolio stored?</summary>
        <p>
          In this browser’s local storage. Clearing browser data removes it; it does not
          automatically sync to another device. Requesting an AI explanation sends the relevant
          scenario to the application server and DeepSeek after your consent.
        </p>
      </details>
      <details>
        <summary>Can I save the result?</summary>
        <p>
          In <strong>Data sources → Calculations</strong>, choose <strong>Download report</strong>{' '}
          to save the comparison as a JSON file, including calculation results, assumptions and
          source provenance. This is a report download; there is no portfolio import feature.
        </p>
      </details>
      <p className="disclaimer">
        ExposureGuard estimates economic exposure. It does not execute trades, establish legal
        ownership or evaluate every investment risk.
      </p>
      <Link className="button primary" href="/">
        Start a comparison →
      </Link>
    </main>
  );
}
