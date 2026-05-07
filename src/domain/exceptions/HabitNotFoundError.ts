import { HabitDomainException } from './HabitDomainException';

export class HabitNotFoundError extends HabitDomainException {
  constructor(id: string) {
    super(`Habit with id "${id}" not found`, 'HABIT_NOT_FOUND');
    this.name = 'HabitNotFoundError';
    Object.setPrototypeOf(this, HabitNotFoundError.prototype);
  }
}
