import { describe, it, expect } from 'vitest';
import { HabitId } from '../../src/domain/value-objects/HabitId';
import { HabitDomainException } from '../../src/domain/exceptions/HabitDomainException';

const VALID_UUID = '550e8400-e29b-41d4-a716-446655440000';

describe('HabitId (AC c3e6fe5bc582)', () => {
  it('accepts a valid UUID v4 string', () => {
    const id = new HabitId(VALID_UUID);
    expect(id.value).toBe(VALID_UUID);
  });

  it('throws HabitDomainException when given a non-UUID string', () => {
    expect(() => new HabitId('not-a-uuid')).toThrowError(HabitDomainException);
  });

  it('throws HabitDomainException when given an empty string', () => {
    expect(() => new HabitId('')).toThrowError(HabitDomainException);
  });

  it('throws HabitDomainException when given a v1 UUID (wrong version)', () => {
    expect(
      () => new HabitId('550e8400-e29b-11d4-a716-446655440000')
    ).toThrowError(HabitDomainException);
  });

  it('two HabitIds with the same value are equal', () => {
    const a = new HabitId(VALID_UUID);
    const b = new HabitId(VALID_UUID);
    expect(a.equals(b)).toBe(true);
  });
});
