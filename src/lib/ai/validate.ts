import { aiReportSchema } from './contracts';
import type { EvidenceBundle } from './bundle';
export class GroundingError extends Error {}
export function validateAiReport(input: unknown, bundle: EvidenceBundle) {
  const report = aiReportSchema.parse(input);
  const metricMap = new Map(bundle.metrics.map((m) => [m.id, m]));
  const evidenceMap = new Map(bundle.evidence.map((e) => [e.id, e]));
  const blocks = [report.summary, ...report.findings, ...report.trade_offs, ...report.unknowns];
  for (const block of blocks) {
    for (const id of block.metric_ids)
      if (!metricMap.has(id)) throw new GroundingError('UNKNOWN_METRIC');
    const allowed = new Set(block.metric_ids.flatMap((id) => metricMap.get(id)!.evidenceIds));
    for (const id of block.evidence_ids)
      if (!allowed.has(id) || evidenceMap.get(id)?.snapshotId !== bundle.snapshotId)
        throw new GroundingError('UNRELATED_OR_FOREIGN_EVIDENCE');
    // Every quantitative fact must cite its deterministic calculation, not merely a provider identity.
    for (const id of block.metric_ids)
      if (!block.evidence_ids.includes(`calc-${id}`))
        throw new GroundingError('MISSING_CALCULATION_EVIDENCE');
    if (
      'type' in block &&
      !block.metric_ids.some((id) => metricMap.get(id)!.dimension === block.type)
    )
      throw new GroundingError('UNRELATED_DIMENSION');
    if (
      /\bhhi\b/i.test(block.description) &&
      !block.metric_ids.some((id) => metricMap.get(id)!.unit === 'hhi')
    )
      throw new GroundingError('HHI_CITATION_REQUIRED');
  }
  const text = [
    report.summary.description,
    ...[...report.findings, ...report.trade_offs, ...report.unknowns].flatMap((f) => [
      f.title,
      f.description,
    ]),
    ...report.research_questions,
    ...report.limitations,
  ].join(' ');
  if (/\d|[%$]|sk-[a-z0-9_-]{16,}/i.test(text))
    throw new GroundingError('NUMERICAL_OR_SECRET_TEXT');
  if (
    /you should (buy|sell)|recommend (buying|selling)|guaranteed|risk.free|safe investment|probability of default/i.test(
      text,
    )
  )
    throw new GroundingError('UNSUPPORTED_ADVICE');
  return report;
}
