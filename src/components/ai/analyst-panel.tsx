'use client';
import { useState } from 'react';
import { BrainCircuit, ArrowRight, Check, FileSearch, Loader2 } from 'lucide-react';
import type { PortfolioPosition, SimulationResult } from '@/lib/exposure/types';
import type { Trade } from '@/lib/exposure/simulation';
import type { AiReport, Evidence, Finding, Metric } from '@/lib/ai/contracts';
import { money, percent, pp, dateTime } from '@/lib/formatting';
type Response = {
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
  ['trade-offs', 'What changes across exposure dimensions?'],
  ['underlying-overlap', 'Does this purchase add a new underlying?'],
  ['issuer-dependence', 'How does issuer dependence change?'],
  ['token-versus-asset', 'Why do different tokens share exposure?'],
  ['missing-data', 'What is missing from this analysis?'],
] as const;
export function AnalystPanel({
  positions,
  trade,
}: {
  positions: PortfolioPosition[];
  trade: Trade;
}) {
  const [objective, setObjective] = useState('trade-offs');
  const [consent, setConsent] = useState(false);
  const [investigate, setInvestigate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Response | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  async function analyze(event: React.FormEvent) {
    event.preventDefault();
    if (!consent || loading) return;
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
      if (!response.ok) throw new Error(body.error || 'AI analysis is unavailable.');
      setResult(body);
    } catch (e) {
      setError(
        e instanceof Error && !/timeout|abort/i.test(e.name)
          ? e.message
          : 'The AI request timed out. The deterministic comparison above remains available.',
      );
    } finally {
      setLoading(false);
    }
  }
  function showEvidence(ids: string[]) {
    setEvidenceIds(ids);
    setTimeout(
      () =>
        document
          .getElementById('ai-evidence-detail')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
      20,
    );
  }
  function block(finding: Finding, index: number) {
    return (
      <article key={`${finding.title}-${index}`} className="ai-finding">
        <span className="badge neutral">{finding.type.replaceAll('_', ' ')}</span>
        <h4>{finding.title}</h4>
        <p>{finding.description}</p>
        <div className="ai-metric-chips">
          {finding.metric_ids.map((id) => {
            const metric = result!.metrics.find((m) => m.id === id)!;
            return (
              <div key={id}>
                <span>{metric.label}</span>
                <strong>
                  {formatMetric(metric, metric.before)} <ArrowRight size={12} />{' '}
                  {formatMetric(metric, metric.after)}
                </strong>
                {metric.unit === 'percent' && <small>{pp(metric.change)}</small>}
              </div>
            );
          })}
        </div>
        <button
          className="button quiet evidence-action"
          onClick={() => showEvidence(finding.evidence_ids)}
        >
          <FileSearch size={14} /> Inspect supporting evidence
        </button>
      </article>
    );
  }
  return (
    <section id="ai-analyst" className="analyst-section" aria-labelledby="analyst-title">
      <div className="section-heading">
        <div>
          <h2 id="analyst-title">
            <BrainCircuit size={23} /> AI Exposure Analyst
          </h2>
          <p>Research your scenario. Every number comes from backend calculations.</p>
        </div>
        <span className="badge neutral">deepseek-flash</span>
      </div>
      <div className="panel">
        <form className="analyst-form" onSubmit={analyze}>
          <div>
            <label htmlFor="research-objective">Research objective</label>
            <select
              id="research-objective"
              value={objective}
              onChange={(e) => {
                setObjective(e.target.value);
                setResult(null);
              }}
            >
              {questions.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <label className="ai-consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              required
            />
            Send the relevant hypothetical portfolio, token identities, calculated metrics and
            evidence to DeepSeek. No wallet data or API credentials are included.
          </label>
          <button
            type="submit"
            className="button primary"
            disabled={loading || positions.length > 30}
          >
            {loading ? <Loader2 size={17} className="spin" /> : <BrainCircuit size={17} />}{' '}
            {loading ? 'Generating grounded report…' : 'Analyze with AI'}{' '}
            {!loading && <ArrowRight size={17} />}
          </button>
          {positions.length > 30 && (
            <p className="field-help">
              AI reports support up to thirty positions. Your full deterministic portfolio remains
              available.
            </p>
          )}
        </form>
        <label className="ai-investigate">
          <input
            type="checkbox"
            checked={investigate}
            onChange={(e) => {
              setInvestigate(e.target.checked);
              setResult(null);
            }}
          />{' '}
          Investigate relationships with read-only tools (one additional bounded AI request)
        </label>
        {loading && (
          <p className="analyst-loading" role="status">
            The server is validating this scenario and awaiting a bounded DeepSeek response. The
            comparison above stays usable.
          </p>
        )}
        {error && (
          <p className="error-message analyst-message" role="alert">
            {error}
          </p>
        )}
        {result && (
          <div className="analyst-results">
            <div className="analyst-meta">
              <span className={`badge ${result.ai.state === 'generated' ? 'neutral' : 'amber'}`}>
                {result.ai.state === 'generated'
                  ? result.cached
                    ? 'Cached AI report'
                    : 'Generated by DeepSeek Flash'
                  : 'AI unavailable · deterministic results'}
              </span>
              <span>
                {dateTime(result.generatedAt)} · CMC {result.dataState}
              </span>
              <span>
                Snapshot <code>{result.snapshotId}</code>
              </span>
            </div>
            {result.ai.report ? (
              <>
                <div className="ai-summary">
                  <h3>Decision summary</h3>
                  <p>{result.ai.report.summary.description}</p>
                  <button
                    className="button quiet evidence-action"
                    onClick={() => showEvidence(result.ai.report!.summary.evidence_ids)}
                  >
                    <FileSearch size={14} /> Inspect summary evidence
                  </button>
                </div>
                <div className="ai-findings">{result.ai.report.findings.map(block)}</div>
                {result.ai.report.trade_offs.length > 0 && (
                  <>
                    <h3 className="ai-section-title">Diversification trade-offs</h3>
                    <div className="ai-findings">{result.ai.report.trade_offs.map(block)}</div>
                  </>
                )}
                {result.ai.report.unknowns.length > 0 && (
                  <>
                    <h3 className="ai-section-title">Information gaps</h3>
                    <div className="ai-findings">{result.ai.report.unknowns.map(block)}</div>
                  </>
                )}
                <div className="ai-research">
                  <h3>Further research</h3>
                  <ul>
                    {result.ai.report.research_questions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                  <p>{result.ai.report.limitations.join(' ')}</p>
                </div>
              </>
            ) : (
              <div className="notice">
                <p>
                  DeepSeek analysis is unavailable ({result.ai.reason}). No generated narrative is
                  substituted. Server-validated result: {result.result.explanation}
                </p>
              </div>
            )}
            <details className="ai-trusted-metrics">
              <summary>Inspect all trusted backend metrics</summary>
              <div className="table-scroll" tabIndex={0} role="region" aria-label="Backend metrics">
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
                            <FileSearch size={14} /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
            {evidenceIds.length > 0 && (
              <div id="ai-evidence-detail" className="ai-evidence-detail" tabIndex={-1}>
                <div className="form-heading">
                  <h3>Evidence for this finding</h3>
                  <button className="button quiet" onClick={() => setEvidenceIds([])}>
                    Close evidence
                  </button>
                </div>
                {result.evidence
                  .filter((e) => evidenceIds.includes(e.id))
                  .map((e) => (
                    <article key={e.id}>
                      <strong>{e.provider}</strong>
                      <code>
                        {e.id} · snapshot {e.snapshotId}
                      </code>
                      <p>
                        {e.endpoint || 'Deterministic calculation / dated source'} · HTTP{' '}
                        {e.httpStatus ?? 'not a current request'} · {e.cacheState}
                      </p>
                      {e.formula && <p>{e.formula}</p>}
                      <pre>
                        {JSON.stringify(
                          {
                            params: e.params,
                            sourceTimestamp: e.responseTimestamp,
                            retrievedAt: e.retrievedAt,
                            fields: e.fields,
                          },
                          null,
                          2,
                        )}
                      </pre>
                    </article>
                  ))}
                <p className="field-help">
                  These references verify lineage and calculation relevance. They do not certify
                  every model interpretation.
                </p>
              </div>
            )}
            <details className="ai-execution">
              <summary>Actual execution record & limitations</summary>
              <ul>
                {result.ai.execution.map((e, i) => (
                  <li key={i}>
                    <Check size={13} />
                    <span>{e.step}</span>
                    <time>{dateTime(e.completedAt)}</time>
                  </li>
                ))}
              </ul>
              <p>
                {result.ai.usage?.totalTokens != null
                  ? `Final report completion usage: ${result.ai.usage.totalTokens} provider-reported tokens. Investigation and earlier repair calls are not included in this figure.`
                  : 'No successful usage summary is available.'}
              </p>
              <ul>
                {result.limitations.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </details>
          </div>
        )}
      </div>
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
