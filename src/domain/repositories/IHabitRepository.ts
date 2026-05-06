import { Habit } from '../entities/Habit';
import { HabitId } from '../value-objects/HabitId';
import { CheckIn } from '../value-objects/CheckIn';

export interface IHabitRepository {
  findById(id: HabitId): Promise<Habit | null>;
  findAll(): Promise<Habit[]>;
  save(habit: Habit): Promise<void>;
  delete(id: HabitId): Promise<void>;
  recordCheckIn(id: HabitId, checkin: CheckIn): Promise<void>;
}
