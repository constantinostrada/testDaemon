import { describe, it, expect } from 'vitest';
import { RecordHabitCompletionUseCase } from '../../src/application/use-cases/RecordHabitCompletionUseCase';
import { InMemoryHabitRepository } from '../../src/infrastructure/repositories/InMemoryHabitRepository';
import { Habit } from '../../src/domain/entities/Habit';
import { HabitId } from '../../src/domain/value-objects/HabitId';
import { CheckIn } from '../../src/domain/value-objects/CheckIn';
import { HabitNotFoundError } from '../../src/domain/exceptions/HabitNotFoundError';
import { DomainException } from '../../src/domain/exceptions/DomainException';

const HABIT_UUID = '550e8400-e29b-41d4-a716-446655440000';
const OTHER_UUID = '660e8400-e29b-41d4-a716-446655440001';

function makeHabit(id: string, checkIns: CheckIn[] = []): Habit {
  return new Habit(
    new HabitId(id),
    'Read',
    'Read every day',
    new Date('2026-01-01T00:00:00Z'),
    checkIns
  );
}

describe('RecordHabitCompletionUseCase', () => {
  it('throws HabitNotFoundError when the habit does not exist (step 1)', async () => {
    const repo = new InMemoryHabitRepository();
    const useCase = new RecordHabitCompletionUseCase(repo);

    await expect(
      useCase.execute({
        habit_id: OTHER_UUID,
        user_id: 'user-1',
        completed_at: new Date('2026-05-07T10:00:00Z'),
      })
    ).rejects.toBeInstanceOf(HabitNotFoundError);
  });

  it('throws DomainException when completed_at is in the future (step 2)', async () => {
    const repo = new InMemoryHabitRepository();
    await repo.save(makeHabit(HABIT_UUID));
    const useCase = new RecordHabitCompletionUseCase(repo);

    const future = new Date(Date.now() + 1000 * 60 * 60 * 24 * 365);

    await expect(
      useCase.execute({
        habit_id: HABIT_UUID,
        user_id: 'user-1',
        completed_at: future,
      })
    ).rejects.toBeInstanceOf(DomainException);
  });

  it('persists the CheckIn via the repository (step 3) and returns the DTO shape (step 5)', async () => {
    const repo = new InMemoryHabitRepository();
    await repo.save(makeHabit(HABIT_UUID));
    const useCase = new RecordHabitCompletionUseCase(repo);
    const completedAt = new Date('2026-05-06T10:00:00Z');

    const result = await useCase.execute({
      habit_id: HABIT_UUID,
      user_id: 'user-1',
      completed_at: completedAt,
    });

    expect(result.habit_id).toBe(HABIT_UUID);
    expect(result.current_streak).toBe(1);
    expect(result.last_check_in_date.toISOString()).toBe(
      '2026-05-06T00:00:00.000Z'
    );

    const reloaded = await repo.findById(new HabitId(HABIT_UUID));
    expect(reloaded).not.toBeNull();
    expect(reloaded!.checkIns.length).toBe(1);
    const stored = reloaded!.checkIns[0];
    expect(stored).toBeDefined();
    expect(stored!.equals(new CheckIn(completedAt))).toBe(true);
  });

  it('recalculates the streak across consecutive days (step 4)', async () => {
    const repo = new InMemoryHabitRepository();
    await repo.save(
      makeHabit(HABIT_UUID, [
        new CheckIn(new Date('2026-05-04T10:00:00Z')),
        new CheckIn(new Date('2026-05-05T10:00:00Z')),
      ])
    );
    const useCase = new RecordHabitCompletionUseCase(repo);

    const result = await useCase.execute({
      habit_id: HABIT_UUID,
      user_id: 'user-1',
      completed_at: new Date('2026-05-06T08:00:00Z'),
    });

    expect(result.current_streak).toBe(3);
    expect(result.last_check_in_date.toISOString()).toBe(
      '2026-05-06T00:00:00.000Z'
    );
  });

  it('is idempotent on duplicate same-day calls (no double-counting)', async () => {
    const repo = new InMemoryHabitRepository();
    await repo.save(makeHabit(HABIT_UUID));
    const useCase = new RecordHabitCompletionUseCase(repo);
    const completedAt = new Date('2026-05-06T10:00:00Z');
    const input = {
      habit_id: HABIT_UUID,
      user_id: 'user-1',
      completed_at: completedAt,
    };

    await useCase.execute(input);
    const second = await useCase.execute(input);

    expect(second.current_streak).toBe(1);
    const reloaded = await repo.findById(new HabitId(HABIT_UUID));
    expect(reloaded!.checkIns.length).toBe(1);
  });

  it('takes IHabitRepository via constructor injection (Clean Architecture)', () => {
    const repo = new InMemoryHabitRepository();
    const useCase = new RecordHabitCompletionUseCase(repo);
    expect(useCase).toBeInstanceOf(RecordHabitCompletionUseCase);
  });
});
