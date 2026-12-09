import { describe, expect, it } from 'vitest';
import { percent, pp } from '../../src/lib/formatting';
describe('Exposure display precision', () => {
  it('keeps small positive weights distinguishable from zero at both display precisions', () => {
    expect(percent(0.000001, 1)).toBe('<0.1%');
    expect(percent(0.000001, 2)).toBe('<0.01%');
    expect(percent(0, 1)).toBe('0.0%');
    expect(percent(46.666666, 1)).toBe('46.7%');
  });
  it('shows the direction and bound of sub-precision deltas, reserving zero for zero', () => {
    expect(pp(0.000001)).toBe('+<0.01 pp');
    expect(pp(-0.000001)).toBe('−<0.01 pp');
    expect(pp(0)).toBe('0.00 pp');
    expect(pp(-0)).toBe('0.00 pp');
    expect(pp(26.666666)).toBe('+26.67 pp');
  });
});
