'use client';
import { useState } from 'react';
import { Pie, PieChart, Cell } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import type { ExposureReport, Allocation } from '@/lib/exposure/types';
import { assetName, assetClassName } from '@/lib/exposure/labels';
import { FinancialValue } from '@/components/investment/financial-value';
import { percent } from '@/lib/formatting';
export const exposureColors = [
  '#b18416',
  '#2563eb',
  '#7c3aed',
  '#128264',
  '#cf5b36',
  '#0e7490',
  '#775f9c',
  '#667085',
];
const namedColors: Record<string, string> = {
  GOLD: '#b18416',
  NVDA: '#2563eb',
  CRCL: '#7c3aed',
  TSLA: '#128264',
  AAPL: '#cf5b36',
  MSFT: '#0e7490',
  stock: '#128264',
  commodity: '#b18416',
  etf: '#2563eb',
  currency: '#7c3aed',
  government_security: '#0e7490',
  real_estate: '#cf5b36',
};
export function exposureColor(row: Pick<Allocation, 'symbol' | 'id' | 'unresolved'>) {
  if (row.unresolved || row.id === 'unknown') return '#718096';
  const named = namedColors[row.symbol] || namedColors[row.id];
  if (named) return named;
  const hash = [...row.id].reduce((value, c) => (value * 31 + c.charCodeAt(0)) >>> 0, 0);
  return exposureColors[hash % exposureColors.length];
}
export function CurrentExposure({ report, ready }: { report: ExposureReport; ready: boolean }) {
  const [tab, setTab] = useState('underlying');
  const rows =
    tab === 'underlying'
      ? report.underlyingAllocation
      : tab === 'issuer'
        ? report.issuerAllocation
        : report.assetClassAllocation;
  const label = (r: Allocation) =>
    tab === 'underlying'
      ? assetName(r.symbol, r.name)
      : tab === 'class'
        ? assetClassName(r.id)
        : r.name;
  const top = rows[0];
  return (
    <section className="panel exposure-panel" aria-labelledby="current-exposure-title">
      <div className="panel-heading">
        <h2 id="current-exposure-title">Current exposure</h2>
        <span className="quiet-label">Portfolio allocation</span>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList aria-label="Current exposure dimension">
          <TabsTrigger value="underlying">Underlying asset</TabsTrigger>
          <TabsTrigger value="issuer">Issuer</TabsTrigger>
          <TabsTrigger value="class">Asset class</TabsTrigger>
        </TabsList>
        <TabsContent value={tab}>
          {ready && report.totalValueUsd > 0 ? (
            <>
              <div className="exposure-visual">
                <div className="donut-wrap">
                  <ChartContainer
                    config={{ value: { label: 'Portfolio allocation', color: '#2563eb' } }}
                    className="exposure-donut"
                    role="img"
                    aria-label={`${tab} allocation: ${rows.map((r) => `${label(r)} ${percent(r.weightPercent)}`).join(', ')}`}
                  >
                    <PieChart>
                      <Pie
                        data={rows}
                        dataKey="valueUsd"
                        nameKey="name"
                        innerRadius="73%"
                        outerRadius="94%"
                        startAngle={90}
                        endAngle={-270}
                        stroke="#fff"
                        strokeWidth={2}
                        isAnimationActive={false}
                      >
                        {rows.map((r) => (
                          <Cell key={r.id} fill={exposureColor(r)} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ChartContainer>
                  <div className="donut-center" aria-hidden="true">
                    <strong>{percent(top?.weightPercent || 0, 1)}</strong>
                    <span>{top ? label(top) : 'No holdings'}</span>
                  </div>
                </div>
                <ul
                  className="exposure-legend"
                  aria-label="Exposure allocation values"
                  tabIndex={rows.length > 4 ? 0 : undefined}
                >
                  {rows.map((r) => (
                    <li key={r.id}>
                      <span className="legend-dot" style={{ background: exposureColor(r) }} />
                      <span className="legend-name">{label(r)}</span>
                      <span className="legend-values">
                        <strong>{percent(r.weightPercent, 1)}</strong>
                        <small>
                          <FinancialValue value={r.valueUsd} />
                        </small>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="chart-note">
                {tab === 'underlying'
                  ? 'Different tokens tracking the same asset are combined.'
                  : tab === 'issuer'
                    ? 'Companies identified by CMC issuer metadata. Unknown issuers remain visible.'
                    : 'Classes describe the reference asset. ETF constituents are not included.'}
              </p>
            </>
          ) : (
            <div className="chart-empty">
              {ready
                ? 'Add holdings to see their exposure.'
                : 'Exposure will appear when verified data is available.'}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
}
