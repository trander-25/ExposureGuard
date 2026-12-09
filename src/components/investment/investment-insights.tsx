'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { PortfolioPosition, SimulationResult } from '@/lib/exposure/types';
import type { Trade } from '@/lib/exposure/simulation';
import type { AiReport, Evidence, Metric } from '@/lib/ai/contracts';
import { money, percent, dateTime } from '@/lib/formatting';
export type InsightsResponse = {
  snapshotId: string;
  result: SimulationResult;
  metrics: Metric[];
  evidence: Evidence[];
  limitations: string[];
  generatedAt: string;
  cached: boolean;
  ai: {
    state: string;
    report: AiReport | null;
    reason: string | null;
    execution: { step: string; completedAt: string }[];
    usage: { totalTokens: number | null } | null;
  };
};

export function InvestmentInsights({
  positions,
  trade,
  autoRequestId,
  marketTimestamp,
}: {
  positions: PortfolioPosition[];
  trade: Trade;
  autoRequestId?: number;
  marketTimestamp?: string;
}) {
  const objective = 'trade-offs';
  const investigate = false;
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<InsightsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const started = useRef<number | undefined>(undefined);
  const run = useCallback(
    async (authorized: boolean) => {
      if (!authorized || positions.length > 100) return;
      controller.current?.abort();
      const request = new AbortController();
      controller.current = request;
      setLoading(true);
      setError(null);
      setResult(null);
      try {
        const response = await fetch('/api/analyst', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            positions,
            trade,
            objective,
            investigate,
            consent: true,
            exposureMode: 'reference',
            marketTimestamp,
          }),
          signal: AbortSignal.any([request.signal, AbortSignal.timeout(60000)]),
        });
        const body = await response.json();
        if (request.signal.aborted || controller.current !== request) return;
        if (response.status === 409) {
          setError('Market data changed. Refresh CMC data and simulate again.');
          return;
        }
        if (!response.ok) throw new Error('Insights could not be generated. Please try again.');
        if (!request.signal.aborted && controller.current === request) setResult(body);
      } catch {
        if (!request.signal.aborted && controller.current === request)
          setError('Investment insights are unavailable. Your exposure comparison is still ready.');
      } finally {
        if (!request.signal.aborted && controller.current === request) setLoading(false);
      }
    },
    [positions, trade, objective, investigate, marketTimestamp],
  );
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (!autoRequestId || started.current === autoRequestId) return;
    const task = setTimeout(() => {
      started.current = autoRequestId;
      void run(true);
    }, 0);
    return () => clearTimeout(task);
  }, [autoRequestId, run]);
  const sentenceCount = (text: string) =>
    [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text)].length;
  const report = result?.ai.report;
  // Display whole validated statements. Never cut away a sentence containing a qualification.
  const brief: string[] = report ? [report.summary.description] : [];
  if (report) {
    const uncertainty = report.unknowns[0]?.description;
    const why = [...report.trade_offs, ...report.findings].find(
      (item) =>
        ['issuer', 'underlying'].includes(item.type) &&
        !/\bHHI\b|reference class/i.test(item.description),
    )?.description;
    let used = sentenceCount(report.summary.description);
    if (
      why &&
      why !== report.summary.description &&
      used + sentenceCount(why) + (uncertainty ? sentenceCount(uncertainty) : 0) <= 4
    ) {
      brief.push(why);
      used += sentenceCount(why);
    }
    if (uncertainty && used + sentenceCount(uncertainty) <= 4) brief.push(uncertainty);
  }
  const unavailable = !!error || result?.ai.state === 'unavailable';
  const format = (metric: Metric, value: number) =>
    metric.unit === 'usd'
      ? money(value)
      : metric.unit === 'percent'
        ? percent(value)
        : metric.unit === 'boolean'
          ? value
            ? 'Yes'
            : 'No'
          : metric.unit === 'hhi'
            ? value.toFixed(4)
            : String(value);
  return (
    <section className="investment-insights" id="ai-analyst" aria-labelledby="insights-title">
      <h3 id="insights-title">Investment insights</h3>
      {loading ? (
        <div className="insights-pending" role="status" data-testid="ai-pending">
          <Loader2 className="spin" size={17} />
          <p>
            Reviewing your investment… <span>The comparison above is ready.</span>
          </p>
        </div>
      ) : report ? (
        <div className="insights-copy" data-testid="ai-summary">
          {brief.map((statement, index) => (
            <p key={index}>{statement}</p>
          ))}
        </div>
      ) : unavailable ? (
        <div className="insights-failure" role="status">
          <p>
            {error ||
              'Investment insights are unavailable. Your exposure comparison is still ready.'}
          </p>
          <Button variant="ghost" onClick={() => void run(true)}>
            Retry insights
          </Button>
        </div>
      ) : (
        <p className="secondary-copy" role="status">
          Preparing investment insights…
        </p>
      )}
      {positions.length > 100 && (
        <p className="secondary-copy">
          Insights support up to 100 holdings. The full exposure comparison remains available.
        </p>
      )}
      {result && (
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="link" className="insight-sources" data-testid="insight-sources">
              {report ? 'View sources & insight details' : 'View insight details'}
            </Button>
          </SheetTrigger>
          <SheetContent className="evidence-sheet" aria-describedby="insight-source-description">
            <SheetHeader>
              <SheetTitle>Investment insight details</SheetTitle>
              <SheetDescription id="insight-source-description">
                Calculated figures, cited sources and the actual report for this investment.
              </SheetDescription>
            </SheetHeader>
            <div className="sheet-body" id="ai-evidence-detail">
              <p className="secondary-copy">
                {dateTime(result.generatedAt)} ·{' '}
                {result.cached ? 'Previously generated insights' : 'Current report'}
              </p>
              {report && (
                <>
                  {[...report.findings, ...report.trade_offs, ...report.unknowns].map(
                    (finding, index) => (
                      <article className="source-section" key={`${finding.title}-${index}`}>
                        <h3>{finding.title}</h3>
                        <p>{finding.description}</p>
                        <dl className="source-metrics">
                          {finding.metric_ids.map((id) => {
                            const m = result.metrics.find((m) => m.id === id);
                            return m ? (
                              <div key={id}>
                                <dt>{m.label}</dt>
                                <dd>
                                  {format(m, m.before)} → {format(m, m.after)}
                                </dd>
                              </div>
                            ) : null;
                          })}
                        </dl>
                        <details>
                          <summary>Cited sources</summary>
                          {finding.evidence_ids.map((id) => {
                            const source = result.evidence.find((e) => e.id === id);
                            return source ? (
                              <div key={id}>
                                <h4>{source.provider}</h4>
                                <p>{source.formula}</p>
                                <pre>{JSON.stringify(source, null, 2)}</pre>
                              </div>
                            ) : null;
                          })}
                        </details>
                      </article>
                    ),
                  )}
                  <details>
                    <summary>Verified calculations</summary>
                    <div
                      className="accessible-table"
                      tabIndex={0}
                      role="region"
                      aria-label="All insight calculation values"
                    >
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Measure</TableHead>
                            <TableHead>Before</TableHead>
                            <TableHead>After</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {result.metrics.map((m) => (
                            <TableRow key={m.id}>
                              <TableCell>{m.label}</TableCell>
                              <TableCell>{format(m, m.before)}</TableCell>
                              <TableCell>{format(m, m.after)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </details>
                </>
              )}
              <details>
                <summary>Further questions and limits</summary>
                {report && (
                  <>
                    <ul>
                      {report.research_questions.map((question) => (
                        <li key={question}>{question}</li>
                      ))}
                    </ul>
                    <ul>
                      {report.limitations.map((limit) => (
                        <li key={limit}>{limit}</li>
                      ))}
                    </ul>
                  </>
                )}
              </details>
              <details>
                <summary>Sources and processing details</summary>
                <p>Snapshot {result.snapshotId} · deepseek-flash</p>
                {result.ai.reason && <p>{result.ai.reason}</p>}
                <ul>
                  {result.ai.execution.map((s, i) => (
                    <li key={i}>
                      {s.step} · {dateTime(s.completedAt)}
                    </li>
                  ))}
                </ul>
                <p>
                  Final completion usage: {result.ai.usage?.totalTokens ?? 'Unavailable'} tokens.
                  Investigation and repair usage are not included.
                </p>
                <ul>
                  {result.limitations.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </details>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </section>
  );
}
