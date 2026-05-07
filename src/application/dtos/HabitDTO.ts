import { Habit, HabitFrequency } from '../../domain/entities/Habit';

export interface CreateHabitInput {
  name: string;
  user_id: string;
  frequency: HabitFrequency;
}

export interface HabitDTO {
  id: string;
  name: string;
  user_id: string;
  frequency: HabitFrequency;
  created_at: string;
}

export function toHabitDTO(habit: Habit): HabitDTO {
  return {
    id: habit.id.value,
    name: habit.name,
    user_id: habit.userId,
    frequency: habit.frequency,
    created_at: habit.createdAt.toISOString(),
  };
}
