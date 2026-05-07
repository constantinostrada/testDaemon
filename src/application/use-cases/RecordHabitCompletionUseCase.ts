import { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import { HabitId } from '../../domain/value-objects/HabitId';
import { CheckIn } from '../../domain/value-objects/CheckIn';
import { HabitNotFoundError } from '../../domain/exceptions/HabitNotFoundError';
import { DomainException } from '../../domain/exceptions/DomainException';
import { calculateStreak } from '../../domain/services/HabitStreakService';
import {
  RecordHabitCompletionInput,
  RecordHabitCompletionOutput,
} from '../dtos/HabitDTO';

export class RecordHabitCompletionUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(
    input: RecordHabitCompletionInput
  ): Promise<RecordHabitCompletionOutput> {
    const habitId = new HabitId(input.habit_id);

    const habit = await this.habitRepository.findById(habitId);
    if (habit === null) {
      throw new HabitNotFoundError(input.habit_id);
    }

    if (input.completed_at.getTime() > Date.now()) {
      throw new DomainException(
        `completed_at cannot be in the future: ${input.completed_at.toISOString()}`
      );
    }

    const checkIn = new CheckIn(input.completed_at);

    await this.habitRepository.recordCheckIn(habitId, checkIn);

    const refreshed = await this.habitRepository.findById(habitId);
    if (refreshed === null) {
      throw new HabitNotFoundError(input.habit_id);
    }

    const current_streak = calculateStreak(refreshed, input.completed_at);

    const lastMs = Math.max(
      checkIn.date.getTime(),
      ...refreshed.checkIns.map((c) => c.date.getTime())
    );

    return {
      habit_id: input.habit_id,
      current_streak,
      last_check_in_date: new Date(lastMs),
    };
  }
}
