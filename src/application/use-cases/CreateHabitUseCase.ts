import { randomUUID } from 'crypto';
import { Habit, HabitFrequency } from '../../domain/entities/Habit';
import { HabitId } from '../../domain/value-objects/HabitId';
import { HabitDomainException } from '../../domain/exceptions/HabitDomainException';
import { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import { CreateHabitInput, HabitDTO, toHabitDTO } from '../dtos/HabitDTO';

const VALID_FREQUENCIES: ReadonlyArray<HabitFrequency> = ['daily', 'weekly'];

export class CreateHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(input: CreateHabitInput): Promise<HabitDTO> {
    if (typeof input.name !== 'string' || input.name.trim().length === 0) {
      throw new HabitDomainException(
        'Invalid habit name: must be a non-empty string',
        'INVALID_HABIT_NAME'
      );
    }
    if (typeof input.user_id !== 'string' || input.user_id.trim().length === 0) {
      throw new HabitDomainException(
        'Invalid user_id: must be a non-empty string',
        'INVALID_HABIT_USER_ID'
      );
    }
    if (!VALID_FREQUENCIES.includes(input.frequency)) {
      throw new HabitDomainException(
        `Invalid frequency: must be one of ${VALID_FREQUENCIES.join(', ')}`,
        'INVALID_HABIT_FREQUENCY'
      );
    }

    const id = new HabitId(randomUUID());
    const habit = new Habit(
      id,
      input.name,
      '',
      new Date(),
      input.user_id,
      input.frequency
    );

    await this.habitRepository.save(habit);

    return toHabitDTO(habit);
  }
}
