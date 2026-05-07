import { describe, it, expect } from 'vitest';
import { Habit } from '../../src/domain/entities/Habit';
import { HabitId } from '../../src/domain/value-objects/HabitId';
import { CheckIn } from '../../src/domain/value-objects/CheckIn';
import { HabitDomainException } from '../../src/domain/exceptions/HabitDomainException';

const VALID_UUID = '550e8400-e29b-41d4-a716-446655440000';

const makeHabit = (): Habit =>
  new Habit(
    new HabitId(VALID_UUID),
    'Run',
    'Run every morning',
    new Date('2026-01-01T00:00:00Z'),
    'user-1',
    'daily',
    []
  );

describe('Habit entity (AC 92814c5defb0)', () => {
  it('exposes the required fields and methods', () => {
    const habit = makeHabit();
    expect(habit.id).toBeInstanceOf(HabitId);
    expect(habit.name).toBe('Run');
    expect(habit.description).toBe('Run every morning');
    expect(habit.createdAt).toBeInstanceOf(Date);
    expect(Array.isArray(habit.checkIns)).toBe(true);
    expect(typeof habit.addCheckIn).toBe('function');
    expect(typeof habit.removeCheckIn).toBe('function');
  });

  it('addCheckIn appends a check-in for a new day', () => {
    const habit = makeHabit();
    habit.addCheckIn(new Date('2026-05-05T10:00:00Z'));
    expect(habit.checkIns).toHaveLength(1);
    expect(habit.checkIns[0]).toBeInstanceOf(CheckIn);
  });

  it('removeCheckIn removes a check-in for a matching day', () => {
    const habit = makeHabit();
    habit.addCheckIn(new Date('2026-05-05T10:00:00Z'));
    habit.removeCheckIn(new Date('2026-05-05T23:00:00Z'));
    expect(habit.checkIns).toHaveLength(0);
  });
});

describe('Habit.addCheckIn duplicate-day rule (AC 322086cdf8a1)', () => {
  it('throws HabitDomainException when adding two check-ins for the same calendar day', () => {
    const habit = makeHabit();
    habit.addCheckIn(new Date('2026-05-05T08:00:00Z'));
    expect(() =>
      habit.addCheckIn(new Date('2026-05-05T22:00:00Z'))
    ).toThrowError(HabitDomainException);
  });
});
