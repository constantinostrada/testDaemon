import { describe, it, expect } from 'vitest';
import { HabitStreakService, calculateStreak } from './HabitStreakService';
import { Habit } from '../entities/Habit';
import { HabitId } from '../value-objects/HabitId';
import { CheckIn } from '../value-objects/CheckIn';

const VALID_UUID = '550e8400-e29b-41d4-a716-446655440000';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function makeHabit(checkInDates: Date[]): Habit {
  const id = new HabitId(VALID_UUID);
  const checkIns = checkInDates.map((d) => new CheckIn(d));
  return new Habit(id, 'Read', 'Read every day', new Date('2026-01-01T00:00:00Z'), 'user-1', 'daily', checkIns);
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

  it('STRICT mode: returns 0 when no check-in today even if yesterday + N prior days were checked, because a "streak" represents commitment up-to-and-including today (UI badge "streak: N" must imply "I have N consecutive completion days RIGHT NOW", not "as of the most recent day I happened to check in")', () => {
    const yesterday = new Date(today.getTime() - ONE_DAY_MS);
    const dayBefore = new Date(today.getTime() - 2 * ONE_DAY_MS);
    const habit = makeHabit([yesterday, dayBefore]);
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

  it('5 check-ins with internal gap (day 0,1,3,4,5 present, day 2 missing) returns 2 — counts only from today backward to the first gap', () => {
    const dates: Date[] = [
      today,
      new Date(today.getTime() - 1 * ONE_DAY_MS),
      new Date(today.getTime() - 3 * ONE_DAY_MS),
      new Date(today.getTime() - 4 * ONE_DAY_MS),
      new Date(today.getTime() - 5 * ONE_DAY_MS),
    ];
    const habit = makeHabit(dates);
    expect(HabitStreakService.calculateStreak(habit, today)).toBe(2);
  });

  it('exports a top-level function `calculateStreak` with the same signature and behavior as HabitStreakService.calculateStreak', () => {
    const habit = makeHabit([today, new Date(today.getTime() - ONE_DAY_MS)]);
    expect(calculateStreak(habit, today)).toBe(2);
    expect(calculateStreak(habit, today)).toBe(
      HabitStreakService.calculateStreak(habit, today)
    );
  });
});
