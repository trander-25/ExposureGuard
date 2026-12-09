'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, FileSearch, Loader2 } from 'lucide-react';
import type { PortfolioPosition, SimulationResult } from '@/lib/exposure/types';
import type { Trade } from '@/lib/exposure/simulation';
import type { AiReport, Evidence, Finding, Metric } from '@/lib/ai/contracts';
import { money, percent, pp, dateTime } from '@/lib/formatting';

type AnalysisResponse = {
  snapshotId: string;
  result: SimulationResult;
  metrics: Metric[];
  evidence: Evidence[];
  limitations: string[];
  dataState: string;
  generatedAt: string;
  cached: boolean;
  ai: {
    state: string;
    report: AiReport | null;
    reason: string | null;
    usage: { totalTokens: number | null } | null;
    execution: { step: string; completedAt: string }[];
  };
};
const questions = [
  ['trade-offs', 'Explain the main trade-offs'],
  ['underlying-overlap', 'Does this add a new underlying asset?'],
  ['issuer-dependence', 'How does issuer dependence change?'],
  ['token-versus-asset', 'Why can different tokens track the same asset?'],
  ['missing-data', 'What is missing from this analysis?'],
] as const;

export function AnalystPanel({
  positions,
  trade,
  autoRequestId,
}: {
  positions: PortfolioPosition[];
  trade: Trade;
  autoRequestId?: number;
}) {
  const [objective, setObjective] = useState('trade-offs');
  const [consent, setConsent] = useState(!!autoRequestId);
  const [investigate, setInvestigate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  const pending = useRef(false);
  const started = useRef<number | undefined>(undefined);
  const runAnalysis = useCallback(
    async (authorized: boolean) => {
      if (!authorized || pending.current) return;
      pending.current = true;
      setLoading(true);
      setError(null);
      setResult(null);
      setEvidenceIds([]);
      try {
        const response = await fetch('/api/analyst', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ positions, trade, objective, consent: true, investigate }),
          signal: AbortSignal.timeout(60000),
        });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || 'The explanation is unavailable.');
        setResult(body);
      } catch (e) {
        setError(
          e instanceof Error && !/timeout|abort/i.test(e.name)
            ? e.message
            : 'The AI request timed out. Your comparison above is still available.',
        );
      } finally {
        pending.current = false;
        setLoading(false);
      }
    },
    [positions, trade, objective, investigate],
  );
  useEffect(() => {
    // A one-shot authorization is created only by the user's Analyze exposure action.
    if (autoRequestId && started.current !== autoRequestId) {
      started.current = autoRequestId;
      void runAnalysis(true);
    }
  }, [autoRequestId, runAnalysis]);

  function showEvidence(ids: string[]) {
    setEvidenceIds(ids);
    setTimeout(
      () =>
        document
          .getElementById('ai-evidence-detail')
          ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
      20,
    );
  }
  function citations(ids: string[], summary = false) {
    return (
      <button
        type="button"
        className="button quiet evidence-action"
        data-testid={summary ? 'insight-sources' : undefined}
        onClick={() => showEvidence(ids)}
      >
        <FileSearch size={14} /> View sources
      </button>
    );
  }
  function metrics(ids: string[]) {
    return (
      <div className="ai-metric-chips">
        {ids.map((id) => {
          const metric = result?.metrics.find((m) => m.id === id);
          return metric ? (
            <div key={id}>
              <span>
                {metric.id === 'new-underlying'
                  ? 'New underlying asset'
                  : metric.id === 'new-issuer'
                    ? 'New issuer'
                    : metric.label}
              </span>
              <strong>
                {metric.unit !== 'boolean' && (
                  <>
                    {formatMetric(metric, metric.before)} <ArrowRight size={12} />{' '}
                  </>
                )}
                {formatMetric(metric, metric.after)}
              </strong>
              {metric.unit === 'percent' && <small>{pp(metric.change)}</small>}
            </div>
          ) : null;
        })}
      </div>
    );
  }
  function finding(item: Finding, index: number) {
    return (
      <article key={`${item.title}-${index}`} className="ai-finding">
        <h4>{item.title}</h4>
        <p>{item.description}</p>
        {metrics(item.metric_ids)}
        {citations(item.evidence_ids)}
      </article>
    );
  }
  const controls = (
    <form
      className="analyst-form"
      onSubmit={(e) => {
        e.preventDefault();
        void runAnalysis(consent);
      }}
    >
      <label className="ai-consent">
        <input
          data-testid="ai-consent"
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        Send this hypothetical portfolio and investment to DeepSeek to generate insights.
      </label>
      <button
        data-testid="ai-explain"
        type="submit"
        className="button secondary"
        disabled={loading || positions.length > 30}
      >
        {loading ? <Loader2 className="spin" size={17} /> : <FileSearch size={17} />} Generate
        insights
      </button>
      <details className="ai-options" data-testid="ai-options">
        <summary>Additional questions</summary>
        <label htmlFor="research-objective">What would you like to understand?</label>
        <select
          id="research-objective"
          value={objective}
          onChange={(e) => setObjective(e.target.value)}
        >
          {questions.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <label className="ai-investigate">
          <input
            data-testid="ai-investigate"
            type="checkbox"
            checked={investigate}
            onChange={(e) => setInvestigate(e.target.checked)}
          />
          Inspect related token relationships first (one extra AI request).
        </label>
      </details>
      {positions.length > 30 && (
        <p className="field-help">
          AI supports up to thirty holdings. Your full deterministic comparison remains available.
        </p>
      )}
    </form>
  );
  const report = result?.ai.report;
  const why = report?.trade_offs[0] || report?.findings[0];
  const unknown = report?.unknowns[0];
  return (
    <section id="ai-analyst" className="analyst-section" aria-labelledby="analyst-title">
      <div className="section-heading">
        <div>
          <h2 id="analyst-title">Investment insights</h2>
        </div>
      </div>
      {loading && (
        <div className="ai-pending" role="status">
          <Loader2 className="spin" size={19} />
          <p>Generating investment insights. Your exposure analysis is ready.</p>
        </div>
      )}
      {error && (
        <div className="notice" role="alert">
          <p>Investment insights are unavailable. Your exposure analysis is still available.</p>
          <details>
            <summary>Explanation details</summary>
            <p>{error}</p>
          </details>
        </div>
      )}
      {!result && !loading && controls}
      {result && (
        <div className="analyst-results">
          <div className="analyst-meta">
            <span className="insight-status">
              {report
                ? result.cached
                  ? 'Insights reused'
                  : 'Insights ready'
                : 'Insights unavailable'}
            </span>
            <span>{dateTime(result.generatedAt)}</span>
          </div>
          {report ? (
            <div className="ai-brief">
              <section className="ai-summary" data-testid="ai-summary">
                <h3>What changed?</h3>
                <p>{report.summary.description}</p>
                {metrics(report.summary.metric_ids)}
                {citations(report.summary.evidence_ids, true)}
              </section>
              <section className="ai-brief-section">
                <h3>Why does it matter?</h3>
                {why && (
                  <>
                    <p>{why.description}</p>
                    {citations(why.evidence_ids)}
                  </>
                )}
              </section>
              <section className="ai-brief-section">
                <h3>What remains unknown?</h3>
                <p>{unknown?.description || report.limitations[0]}</p>
                {unknown && citations(unknown.evidence_ids)}
              </section>
            </div>
          ) : (
            <div className="notice">
              <p>Investment insights are unavailable. Your exposure analysis is still available.</p>
              <button
                type="button"
                className="button secondary"
                onClick={() => void runAnalysis(consent || !!autoRequestId)}
                disabled={loading || (!consent && !autoRequestId)}
              >
                Retry insights
              </button>
              <details>
                <summary>Explanation details</summary>
                <p>{result.ai.reason}</p>
              </details>
            </div>
          )}
          <details className="ai-report-details">
            <summary>Insight details</summary>
            {report && (
              <>
                <div className="ai-findings">{report.findings.map(finding)}</div>
                {!!report.trade_offs.length && (
                  <>
                    <h3>Diversification trade-offs</h3>
                    <div className="ai-findings">{report.trade_offs.map(finding)}</div>
                  </>
                )}
                {!!report.unknowns.length && (
                  <>
                    <h3>Information gaps</h3>
                    <div className="ai-findings">{report.unknowns.map(finding)}</div>
                  </>
                )}
                <div className="ai-research">
                  <h3>Questions to research</h3>
                  <ul>
                    {report.research_questions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                  <p>{report.limitations.join(' ')}</p>
                </div>
              </>
            )}
            <details className="ai-trusted-metrics">
              <summary>Verified calculations</summary>
              <div
                className="table-scroll"
                tabIndex={0}
                role="region"
                aria-label="Verified calculations"
              >
                <table>
                  <thead>
                    <tr>
                      <th>Metric</th>
                      <th>Before</th>
                      <th>After</th>
                      <th>Change</th>
                      <th>Evidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.metrics.map((m) => (
                      <tr key={m.id}>
                        <td>{m.label}</td>
                        <td>{formatMetric(m, m.before)}</td>
                        <td>{formatMetric(m, m.after)}</td>
                        <td>
                          {m.unit === 'percent'
                            ? pp(m.change)
                            : m.unit === 'boolean'
                              ? '—'
                              : formatMetric(m, m.change)}
                        </td>
                        <td>
                          <button
                            className="button quiet evidence-action"
                            onClick={() => showEvidence(m.evidenceIds)}
                            aria-label={`Evidence for ${m.label}`}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
            <details className="ai-execution">
              <summary>Sources and processing details</summary>
              <p>
                Snapshot <code>{result.snapshotId}</code> · model deepseek-flash
              </p>
              <ul>
                {result.ai.execution.map((step, i) => (
                  <li key={i}>
                    <span>{step.step}</span>
                    <time>{dateTime(step.completedAt)}</time>
                  </li>
                ))}
              </ul>
              <p>
                {result.ai.usage?.totalTokens != null
                  ? `Final report completion usage: ${result.ai.usage.totalTokens} provider-reported tokens. Investigation and earlier repair calls are not included in this figure.`
                  : 'No successful usage summary is available.'}
              </p>
              <ul>
                {result.limitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
          </details>
          <details className="ai-followup">
            <summary>Ask a question</summary>
            {controls}
          </details>
          {evidenceIds.length > 0 && (
            <div id="ai-evidence-detail" className="ai-evidence-detail" tabIndex={-1}>
              <div className="form-heading">
                <h3>Sources</h3>
                <button className="button quiet" onClick={() => setEvidenceIds([])}>
                  Close sources
                </button>
              </div>
              {result.evidence
                .filter((e) => evidenceIds.includes(e.id))
                .map((e) => (
                  <article key={e.id}>
                    <strong>{e.provider}</strong>
                    {e.formula && <p>{e.formula}</p>}
                    <p>
                      {e.endpoint || 'Calculation / dated source'} · {e.cacheState}
                    </p>
                    <details>
                      <summary>View source fields and identifiers</summary>
                      <pre>
                        {JSON.stringify(
                          {
                            id: e.id,
                            snapshot: e.snapshotId,
                            httpStatus: e.httpStatus,
                            params: e.params,
                            sourceTimestamp: e.responseTimestamp,
                            retrievedAt: e.retrievedAt,
                            fields: e.fields,
                          },
                          null,
                          2,
                        )}
                      </pre>
                    </details>
                  </article>
                ))}
              <p className="field-help">
                Source references verify lineage and calculation relevance. They do not certify
                every model interpretation.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
function formatMetric(metric: Metric, value: number) {
  if (metric.unit === 'usd') return money(value);
  if (metric.unit === 'percent') return percent(value);
  if (metric.unit === 'boolean') return value ? 'Yes' : 'No';
  if (metric.unit === 'hhi') return value.toFixed(4);
  return String(value);
}
