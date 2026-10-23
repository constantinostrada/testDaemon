import { describe, it, expect } from 'vitest';
import { CheckIn } from './CheckIn';
import { DomainException } from '../exceptions/DomainException';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

describe('CheckIn', () => {
  describe('construction & UTC midnight normalization', () => {
    it('accepts a valid past date and exposes the normalized UTC midnight', () => {
      const input = new Date('2026-01-15T13:45:30.500Z');
      const checkIn = new CheckIn(input);
      expect(checkIn.date.toISOString()).toBe('2026-01-15T00:00:00.000Z');
    });

    it('normalizes 00:00 and 23:59 of the same UTC day to the same instant', () => {
      const startOfDay = new Date('2026-01-15T00:00:00.000Z');
      const endOfDay = new Date('2026-01-15T23:59:59.999Z');
      const a = new CheckIn(startOfDay);
      const b = new CheckIn(endOfDay);
      expect(a.date.getTime()).toBe(b.date.getTime());
      expect(a.equals(b)).toBe(true);
    });
  });

  describe('future-date rejection', () => {
    it('throws DomainException when constructed with a date strictly after Date.now()', () => {
      const future = new Date(Date.now() + ONE_DAY_MS);
      expect(() => new CheckIn(future)).toThrow(DomainException);
    });

    it('uses a specific message that mentions the offending date', () => {
      const future = new Date('9999-01-01T00:00:00.000Z');
      try {
        new CheckIn(future);
        throw new Error('expected CheckIn ctor to throw');
      } catch (err) {
        expect(err).toBeInstanceOf(DomainException);
        expect((err as DomainException).message).toContain('future');
        expect((err as DomainException).message).toContain(
          '9999-01-01T00:00:00.000Z'
        );
      }
    });
  });

  describe('structural equality', () => {
    it('two separate instances built from the same UTC day are equal', () => {
      const a = new CheckIn(new Date('2025-06-10T08:00:00.000Z'));
      const b = new CheckIn(new Date('2025-06-10T22:30:00.000Z'));
      expect(a).not.toBe(b);
      expect(a.equals(b)).toBe(true);
    });

    it('two instances on different UTC days are not equal', () => {
      const a = new CheckIn(new Date('2025-06-10T12:00:00.000Z'));
      const b = new CheckIn(new Date('2025-06-11T12:00:00.000Z'));
      expect(a.equals(b)).toBe(false);
    });
  });

  describe('toJSON', () => {
    it('returns { date: string } in ISO 8601 UTC format', () => {
      const checkIn = new CheckIn(new Date('2026-02-20T17:23:00.000Z'));
      const json = checkIn.toJSON();
      expect(json).toEqual({ date: '2026-02-20T00:00:00.000Z' });
    });

    it('round-trips through JSON.stringify', () => {
      const checkIn = new CheckIn(new Date('2026-02-20T17:23:00.000Z'));
      const serialized = JSON.stringify(checkIn);
      expect(JSON.parse(serialized)).toEqual({
        date: '2026-02-20T00:00:00.000Z',
      });
    });
  });
});
