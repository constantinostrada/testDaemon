import { describe, it, expect } from 'vitest';
import type { IHabitRepository } from '../../src/domain/repositories/IHabitRepository';
import { Habit } from '../../src/domain/entities/Habit';
import { HabitId } from '../../src/domain/value-objects/HabitId';
import { CheckIn } from '../../src/domain/value-objects/CheckIn';
import { HabitDomainException } from '../../src/domain/exceptions/HabitDomainException';

const VALID_UUID = '550e8400-e29b-41d4-a716-446655440000';

class InMemoryHabitRepository implements IHabitRepository {
  private store = new Map<string, Habit>();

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
    if (!habit) {
      throw new HabitDomainException(
        `Habit ${id.value} not found`,
        'HABIT_NOT_FOUND'
      );
    }
    habit.addCheckIn(checkin.date);
    this.store.set(habit.id.value, habit);
  }
}

describe('IHabitRepository (AC 135eb0186af1)', () => {
  it('declares findById, findAll, save, delete, recordCheckIn', () => {
    const repo: IHabitRepository = new InMemoryHabitRepository();
    expect(typeof repo.findById).toBe('function');
    expect(typeof repo.findAll).toBe('function');
    expect(typeof repo.save).toBe('function');
    expect(typeof repo.delete).toBe('function');
    expect(typeof repo.recordCheckIn).toBe('function');
  });

  it('findById returns null for unknown ids and the saved Habit otherwise', async () => {
    const repo: IHabitRepository = new InMemoryHabitRepository();
    const id = new HabitId(VALID_UUID);
    expect(await repo.findById(id)).toBeNull();

    const habit = new Habit(id, 'Read', 'Read every day', new Date('2026-01-01T00:00:00Z'), 'user-1', 'daily');
    await repo.save(habit);

    const found = await repo.findById(id);
    expect(found).not.toBeNull();
    expect(found!.id.equals(id)).toBe(true);
  });

  it('findAll returns the saved habits and delete removes them', async () => {
    const repo: IHabitRepository = new InMemoryHabitRepository();
    const id = new HabitId(VALID_UUID);
    const habit = new Habit(id, 'Read', 'Read every day', new Date('2026-01-01T00:00:00Z'), 'user-1', 'daily');
    await repo.save(habit);

    const all = await repo.findAll();
    expect(all.length).toBe(1);

    await repo.delete(id);
    expect(await repo.findById(id)).toBeNull();
  });

  it('recordCheckIn appends a CheckIn to the stored habit', async () => {
    const repo: IHabitRepository = new InMemoryHabitRepository();
    const id = new HabitId(VALID_UUID);
    const habit = new Habit(id, 'Read', 'Read every day', new Date('2026-01-01T00:00:00Z'), 'user-1', 'daily');
    await repo.save(habit);

    const checkin = new CheckIn(new Date('2026-05-06T10:00:00Z'));
    await repo.recordCheckIn(id, checkin);

    const found = await repo.findById(id);
    expect(found).not.toBeNull();
    expect(found!.checkIns.length).toBe(1);
    const stored = found!.checkIns[0];
    expect(stored).toBeDefined();
    expect(stored!.equals(checkin)).toBe(true);
  });
});
