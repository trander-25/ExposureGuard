'use client';
import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { ExposureReport } from '@/lib/exposure/types';
import { money, percent } from '@/lib/formatting';
const views = ['By token', 'By underlying asset', 'By issuer', 'By asset class'] as const;
export function Explorer({ report }: { report: ExposureReport }) {
  const [view, setView] = useState<(typeof views)[number]>('By underlying asset');
  const rows =
    view === 'By token'
      ? report.tokenAllocation
      : view === 'By issuer'
        ? report.issuerAllocation
        : view === 'By asset class'
          ? report.assetClassAllocation
          : report.underlyingAllocation;
  const chartRows = rows.slice(0, 6).map((r) => ({
    name:
      r.symbol === '?' || !r.symbol
        ? r.name.length > 22
          ? r.name.slice(0, 20) + '…'
          : r.name
        : r.symbol,
    value: r.weightPercent,
  }));
  return (
    <section id="explorer" className="explorer-section" aria-labelledby="explorer-title">
      <div className="section-heading">
        <div>
          <h2 id="explorer-title">Exposure explorer</h2>
          <p>Trace every dollar in your current portfolio.</p>
        </div>
        <span className="badge neutral">Current portfolio</span>
      </div>
      <div className="panel">
        <div className="tabs" role="tablist" aria-label="Exposure dimension">
          {views.map((v) => (
            <button
              key={v}
              id={`tab-${v.replaceAll(' ', '-')}`}
              role="tab"
              aria-controls="allocation-view"
              aria-selected={view === v}
              tabIndex={view === v ? 0 : -1}
              onClick={() => setView(v)}
              onKeyDown={(e) => {
                const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                if (step) {
                  e.preventDefault();
                  const next = views[(views.indexOf(view) + step + views.length) % views.length];
                  setView(next);
                  document.getElementById(`tab-${next.replaceAll(' ', '-')}`)?.focus();
                }
              }}
            >
              {v}
            </button>
          ))}
        </div>
        <div
          id="allocation-view"
          role="tabpanel"
          aria-labelledby={`tab-${view.replaceAll(' ', '-')}`}
          className="explorer-grid"
        >
          <div
            className="chart-area"
            aria-label={`${view} allocation chart. Exact values are in the adjacent table.`}
          >
            {rows.length ? (
              <ResponsiveContainer width="100%" height={260} minWidth={0}>
                <BarChart
                  data={chartRows}
                  layout="vertical"
                  margin={{ top: 10, right: 25, bottom: 0, left: 10 }}
                >
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: '#a7b6bf', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={114}
                    tick={{ fill: '#edf3f4', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#1c2c36' }}
                    contentStyle={{
                      background: '#111a21',
                      border: '1px solid #2b3944',
                      color: '#edf3f4',
                    }}
                    formatter={(value) => [`${Number(value).toFixed(2)}%`, 'Allocation']}
                  />
                  <Bar
                    dataKey="value"
                    fill="#65d9c0"
                    radius={[0, 3, 3, 0]}
                    barSize={16}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="empty-copy">Add a position to explore your exposure.</p>
            )}
            <p className="field-help">
              {view === 'By underlying asset'
                ? 'ETF values are allocated to disclosed constituents. Unresolved amounts remain visible.'
                : view === 'By issuer'
                  ? 'Groups use issuer IDs, never token names.'
                  : 'Token wrappers are grouped by their CMC crypto IDs.'}
            </p>
          </div>
          <div className="allocation-list">
            {rows.map((r) => (
              <details key={r.id} className="allocation-item">
                <summary>
                  <span>
                    <strong>{r.symbol !== '?' && r.symbol ? r.symbol : r.name}</strong>
                    {r.unresolved && <span className="inline-note">Unresolved</span>}
                  </span>
                  <span>
                    {money(r.valueUsd)}
                    <small>{percent(r.weightPercent)}</small>
                  </span>
                </summary>
                <div className="contribution-detail">
                  <p>{r.name}</p>
                  {r.contributions.map((c, i) => (
                    <div key={`${c.positionId}-${i}`}>
                      <span>
                        {c.tokenSymbol} · {c.type}
                      </span>
                      <strong>{money(c.valueUsd)}</strong>
                    </div>
                  ))}
                  {r.contributions.length > 0 && (
                    <p className="field-help">
                      Direct {money(r.directUsd)} · Indirect {money(r.indirectUsd)}
                      {r.unresolved ? ' · excluded from resolved coverage' : ''}
                    </p>
                  )}
                  <code>{r.id}</code>
                </div>
              </details>
            ))}
            {!rows.length && <p className="empty-copy">Your portfolio is empty.</p>}
          </div>
        </div>
        {report.duplicateExposureGroups.length > 0 && (
          <div className="overlap-note">
            <strong>
              {report.duplicateExposureGroups.length} overlapping underlying{' '}
              {report.duplicateExposureGroups.length === 1 ? 'asset' : 'assets'}
            </strong>
            <span>
              {report.duplicateExposureGroups.map((r) => r.symbol).join(', ')} receive exposure
              through more than one token.
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
