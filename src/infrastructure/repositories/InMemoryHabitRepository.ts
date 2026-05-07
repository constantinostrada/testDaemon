import { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import { Habit } from '../../domain/entities/Habit';
import { HabitId } from '../../domain/value-objects/HabitId';
import { CheckIn } from '../../domain/value-objects/CheckIn';
import { HabitNotFoundError } from '../../domain/exceptions/HabitNotFoundError';

export class InMemoryHabitRepository implements IHabitRepository {
  private readonly habits: Map<string, Habit> = new Map();

  async findById(id: HabitId): Promise<Habit | null> {
    return this.habits.get(id.value) ?? null;
  }

  async findAll(): Promise<Habit[]> {
    return Array.from(this.habits.values());
  }

  async save(habit: Habit): Promise<void> {
    this.habits.set(habit.id.value, habit);
  }

  async delete(id: HabitId): Promise<void> {
    this.habits.delete(id.value);
  }

  async recordCheckIn(id: HabitId, checkin: CheckIn): Promise<void> {
    const habit = this.habits.get(id.value);
    if (!habit) {
      throw new HabitNotFoundError(id.value);
    }
    const alreadyCheckedIn = habit.checkIns.some((c) => c.equals(checkin));
    if (!alreadyCheckedIn) {
      habit.addCheckIn(checkin.date);
    }
    this.habits.set(habit.id.value, habit);
  }
}
