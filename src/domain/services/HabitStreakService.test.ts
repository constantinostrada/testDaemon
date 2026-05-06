import { describe, it, expect } from 'vitest';
import { HabitStreakService } from './HabitStreakService';
import { Habit } from '../entities/Habit';
import { HabitId } from '../value-objects/HabitId';
import { CheckIn } from '../value-objects/CheckIn';

const VALID_UUID = '550e8400-e29b-41d4-a716-446655440000';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function makeHabit(checkInDates: Date[]): Habit {
  const id = new HabitId(VALID_UUID);
  const checkIns = checkInDates.map((d) => new CheckIn(d));
  return new Habit(id, 'Read', 'Read every day', new Date('2026-01-01T00:00:00Z'), checkIns);
}

function utcMidnight(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
}

describe('HabitStreakService.calculateStreak', () => {
  const today = utcMidnight(2026, 5, 5);

  it('AC 1bbe09934e20 — returns 0 when habit has no check-ins', () => {
    const habit = makeHabit([]);
    expect(HabitStreakService.calculateStreak(habit, today)).toBe(0);
  });

  it('AC 5b5d58899497 — returns 0 when there is a check-in yesterday but not today', () => {
    const yesterday = new Date(today.getTime() - ONE_DAY_MS);
    const habit = makeHabit([yesterday]);
    expect(HabitStreakService.calculateStreak(habit, today)).toBe(0);
  });

  it('AC d3d3ae05d660 — returns 3 for check-ins on today and the previous 2 days', () => {
    const day0 = today;
    const day1 = new Date(today.getTime() - ONE_DAY_MS);
    const day2 = new Date(today.getTime() - 2 * ONE_DAY_MS);
    const habit = makeHabit([day0, day1, day2]);
    expect(HabitStreakService.calculateStreak(habit, today)).toBe(3);
  });

  it('returns the consecutive count and stops at the first gap (broken-in-middle)', () => {
    // today + yesterday present, day-2 missing, day-3 present → streak = 2
    const day0 = today;
    const day1 = new Date(today.getTime() - ONE_DAY_MS);
    const day3 = new Date(today.getTime() - 3 * ONE_DAY_MS);
    const habit = makeHabit([day0, day1, day3]);
    expect(HabitStreakService.calculateStreak(habit, today)).toBe(2);
  });

  it('returns the full consecutive run when 5 days in a row include today', () => {
    const dates: Date[] = [];
    for (let i = 0; i < 5; i++) {
      dates.push(new Date(today.getTime() - i * ONE_DAY_MS));
    }
    const habit = makeHabit(dates);
    expect(HabitStreakService.calculateStreak(habit, today)).toBe(5);
  });

  it('returns a non-negative integer', () => {
    const habit = makeHabit([today]);
    const result = HabitStreakService.calculateStreak(habit, today);
    expect(Number.isInteger(result)).toBe(true);
    expect(result).toBeGreaterThanOrEqual(0);
  });

  it('normalizes `today` to UTC midnight (any time-of-day on the same UTC day yields the same streak)', () => {
    const habit = makeHabit([today]);
    const noonToday = new Date(today.getTime() + 12 * 60 * 60 * 1000);
    expect(HabitStreakService.calculateStreak(habit, noonToday)).toBe(1);
  });
});
