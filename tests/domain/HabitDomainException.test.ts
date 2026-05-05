import { describe, it, expect } from 'vitest';
import { HabitDomainException } from '../../src/domain/exceptions/HabitDomainException';

describe('HabitDomainException (AC 0bb4e9c4b4f1)', () => {
  it('extends Error and exposes a code field', () => {
    const e = new HabitDomainException('something went wrong', 'SOME_CODE');
    expect(e).toBeInstanceOf(Error);
    expect(e.message).toBe('something went wrong');
    expect(e.code).toBe('SOME_CODE');
    expect(typeof e.code).toBe('string');
  });

  it('preserves prototype chain (instanceof works after throw)', () => {
    try {
      throw new HabitDomainException('boom', 'BOOM');
    } catch (err) {
      expect(err).toBeInstanceOf(HabitDomainException);
      expect(err).toBeInstanceOf(Error);
    }
  });
});
