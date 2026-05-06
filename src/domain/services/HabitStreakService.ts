import { Habit } from '../entities/Habit';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function utcMidnightMs(date: Date): number {
  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    0,
    0,
    0,
    0
  );
}

export function calculateStreak(habit: Habit, today: Date): number {
  if (habit.checkIns.length === 0) {
    return 0;
  }

  const checkInDays = new Set<number>(
    habit.checkIns.map((c) => c.date.getTime())
  );

  const todayMs = utcMidnightMs(today);

  if (!checkInDays.has(todayMs)) {
    return 0;
  }

  let streak = 0;
  let cursor = todayMs;
  while (checkInDays.has(cursor)) {
    streak++;
    cursor -= ONE_DAY_MS;
  }
  return streak;
}

export class HabitStreakService {
  static calculateStreak(habit: Habit, today: Date): number {
    return calculateStreak(habit, today);
  }
}
