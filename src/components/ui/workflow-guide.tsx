'use client';
import { Check, ArrowRight, CircleHelp } from 'lucide-react';

export function WorkflowGuide({
  hasHoldings,
  hasComparison,
  marketReady,
}: {
  hasHoldings: boolean;
  hasComparison: boolean;
  marketReady: boolean;
}) {
  const current = !hasHoldings ? 0 : !hasComparison ? 1 : 2;
  const steps = [
    {
      title: 'Add your holdings',
      text: 'Choose each token and enter its value or quantity.',
      target: 'workspace',
    },
    {
      title: 'Try a trade',
      text: 'Add new money or move value between tokens.',
      target: 'trade-panel',
    },
    {
      title: 'Compare the result',
      text: 'See which assets and issuers you would depend on.',
      target: 'impact',
    },
  ];
  return (
    <section id="how-it-works" className="workflow-guide" aria-labelledby="guide-title">
      <div className="guide-heading">
        <h2 id="guide-title">How to use ExposureGuard</h2>
        <span>Holdings → proposed trade → comparison</span>
      </div>
      <ol className="workflow-steps">
        {steps.map((step, index) => (
          <li key={step.target}>
            <button
              type="button"
              aria-current={current === index ? 'step' : undefined}
              disabled={
                index === 1 ? !hasHoldings || !marketReady : index === 2 ? !hasComparison : false
              }
              onClick={() =>
                document
                  .getElementById(step.target)
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              <span className="workflow-number">
                {index < current ? <Check size={17} /> : index + 1}
              </span>
              <span>
                <strong>{step.title}</strong>
                <small>{step.text}</small>
              </span>
              <ArrowRight size={16} />
            </button>
          </li>
        ))}
      </ol>
      <div className="guide-bottom">
        <p role="status">
          {hasComparison
            ? 'Your comparison is ready. Start with the summary, then explore the details.'
            : hasHoldings
              ? 'Your holdings are ready. Choose a trade to see what would change.'
              : 'Start with a sample portfolio, or add the tokens you already hold.'}
        </p>
        <details className="plain-glossary">
          <summary>
            <CircleHelp size={16} /> What do these terms mean?
          </summary>
          <dl>
            <div>
              <dt>Token</dt>
              <dd>The product you hold, such as NVDAx or PAXG.</dd>
            </div>
            <div>
              <dt>Underlying asset</dt>
              <dd>
                The stock, fund or commodity a token is linked to. Two tokens can track the same
                asset.
              </dd>
            </div>
            <div>
              <dt>Issuer</dt>
              <dd>
                The company identified as providing the token. Different assets can share an issuer.
              </dd>
            </div>
            <div>
              <dt>Exposure</dt>
              <dd>
                How much of your portfolio depends on an asset or issuer, estimated from the values
                you enter.
              </dd>
            </div>
          </dl>
          <p>
            This is a hypothetical comparison. No wallet connection or trade execution is involved.
          </p>
          <a className="button quiet" href="/guide" target="_blank" rel="noreferrer">
            Read the step-by-step guide <ArrowRight size={14} />
          </a>
        </details>
      </div>
    </section>
  );
}
