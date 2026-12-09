import type { AiReport } from '@/lib/ai/contracts';
export function validReport(): AiReport {
  return {
    summary: {
      description: 'A new issuer is introduced while the existing underlying exposure increases.',
      metric_ids: ['new-issuer', 'new-underlying'],
      evidence_ids: ['calc-new-issuer', 'calc-new-underlying'],
    },
    findings: [
      {
        type: 'underlying',
        title: 'Existing underlying exposure',
        description: 'The proposed wrapper references an underlying already held.',
        metric_ids: ['new-underlying'],
        evidence_ids: ['calc-new-underlying'],
      },
    ],
    trade_offs: [
      {
        type: 'issuer',
        title: 'Another issuer',
        description: 'Issuer diversity increases without a new reference asset.',
        metric_ids: ['issuer-count'],
        evidence_ids: ['calc-issuer-count'],
      },
    ],
    unknowns: [],
    research_questions: ['What redemption terms apply?'],
    limitations: ['This is not an assessment of every investment risk.'],
  };
}
