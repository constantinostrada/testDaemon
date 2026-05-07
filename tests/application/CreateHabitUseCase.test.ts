import { describe, it, expect, beforeEach } from 'vitest';
import { CreateHabitUseCase } from '../../src/application/use-cases/CreateHabitUseCase';
import { HabitDomainException } from '../../src/domain/exceptions/HabitDomainException';
import { Habit } from '../../src/domain/entities/Habit';
import { HabitId } from '../../src/domain/value-objects/HabitId';
import { CheckIn } from '../../src/domain/value-objects/CheckIn';
import type { IHabitRepository } from '../../src/domain/repositories/IHabitRepository';

class FakeHabitRepository implements IHabitRepository {
  public store = new Map<string, Habit>();

  async findById(id: HabitId): Promise<Habit | null> {
    return this.store.get(id.value) ?? null;
  }
  async findAll(): Promise<Habit[]> {
    return Array.from(this.store.values());
  }
  async save(habit: Habit): Promise<void> {
    this.store.set(habit.id.value, habit);
  }
  async delete(id: HabitId): Promise<void> {
    this.store.delete(id.value);
  }
  async recordCheckIn(id: HabitId, checkin: CheckIn): Promise<void> {
    const habit = this.store.get(id.value);
    if (!habit) throw new Error('not found');
    habit.addCheckIn(checkin.date);
  }
}

describe('CreateHabitUseCase', () => {
  let repo: FakeHabitRepository;
  let useCase: CreateHabitUseCase;

  beforeEach(() => {
    repo = new FakeHabitRepository();
    useCase = new CreateHabitUseCase(repo);
  });

  it('creates a habit and returns a DTO with snake_case fields', async () => {
    const result = await useCase.execute({
      name: 'Read 30 minutes',
      user_id: 'user-1',
      frequency: 'daily',
    });

    expect(result.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
    expect(result.name).toBe('Read 30 minutes');
    expect(result.user_id).toBe('user-1');
    expect(result.frequency).toBe('daily');
    expect(typeof result.created_at).toBe('string');
    expect(() => new Date(result.created_at).toISOString()).not.toThrow();
    expect(new Date(result.created_at).toISOString()).toBe(result.created_at);
  });

  it('persists the habit via the repository', async () => {
    const result = await useCase.execute({
      name: 'Meditate',
      user_id: 'user-2',
      frequency: 'weekly',
    });

    const stored = await repo.findById(new HabitId(result.id));
    expect(stored).not.toBeNull();
    expect(stored!.name).toBe('Meditate');
    expect(stored!.userId).toBe('user-2');
    expect(stored!.frequency).toBe('weekly');
  });

  it('throws HabitDomainException when name is empty', async () => {
    await expect(
      useCase.execute({ name: '   ', user_id: 'user-1', frequency: 'daily' })
    ).rejects.toBeInstanceOf(HabitDomainException);
    await expect(
      useCase.execute({ name: '   ', user_id: 'user-1', frequency: 'daily' })
    ).rejects.toMatchObject({ code: 'INVALID_HABIT_NAME' });
  });

  it('throws HabitDomainException when user_id is empty', async () => {
    await expect(
      useCase.execute({ name: 'Read', user_id: '', frequency: 'daily' })
    ).rejects.toMatchObject({ code: 'INVALID_HABIT_USER_ID' });
  });

  it('throws HabitDomainException when frequency is invalid', async () => {
    await expect(
      useCase.execute({
        name: 'Read',
        user_id: 'user-1',
        frequency: 'monthly' as never,
      })
    ).rejects.toMatchObject({ code: 'INVALID_HABIT_FREQUENCY' });
  });

  it('throws HabitDomainException when name is not a string', async () => {
    await expect(
      useCase.execute({
        name: 42 as unknown as string,
        user_id: 'user-1',
        frequency: 'daily',
      })
    ).rejects.toMatchObject({ code: 'INVALID_HABIT_NAME' });
  });
});
