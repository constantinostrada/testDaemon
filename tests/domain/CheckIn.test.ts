import { describe, it, expect } from 'vitest';
import { CheckIn } from '../../src/domain/value-objects/CheckIn';

describe('CheckIn (AC f21c277101bb)', () => {
  it('normalizes the date to UTC midnight', () => {
    const c = new CheckIn(new Date('2026-05-05T13:42:17Z'));
    expect(c.date.getUTCFullYear()).toBe(2026);
    expect(c.date.getUTCMonth()).toBe(4);
    expect(c.date.getUTCDate()).toBe(5);
    expect(c.date.getUTCHours()).toBe(0);
    expect(c.date.getUTCMinutes()).toBe(0);
    expect(c.date.getUTCSeconds()).toBe(0);
    expect(c.date.getUTCMilliseconds()).toBe(0);
  });

  it('two CheckIns of the same calendar day are equal', () => {
    const a = new CheckIn(new Date('2026-05-05T01:00:00Z'));
    const b = new CheckIn(new Date('2026-05-05T23:59:00Z'));
    expect(a.equals(b)).toBe(true);
  });

  it('two CheckIns of different calendar days are not equal', () => {
    const a = new CheckIn(new Date('2026-05-05T12:00:00Z'));
    const b = new CheckIn(new Date('2026-05-06T12:00:00Z'));
    expect(a.equals(b)).toBe(false);
  });
});
