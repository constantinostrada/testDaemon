import { HabitId } from '../value-objects/HabitId';
import { CheckIn } from '../value-objects/CheckIn';
import { HabitDomainException } from '../exceptions/HabitDomainException';

export type HabitFrequency = 'daily' | 'weekly';

const VALID_FREQUENCIES: ReadonlyArray<HabitFrequency> = ['daily', 'weekly'];

export class Habit {
  public readonly id: HabitId;
  public name: string;
  public description: string;
  public readonly createdAt: Date;
  public readonly userId: string;
  public readonly frequency: HabitFrequency;
  public readonly checkIns: CheckIn[];

  constructor(
    id: HabitId,
    name: string,
    description: string,
    createdAt: Date,
    userId: string,
    frequency: HabitFrequency,
    checkIns: CheckIn[] = []
  ) {
    if (typeof name !== 'string' || name.trim().length === 0) {
      throw new HabitDomainException(
        'Invalid habit name: must be a non-empty string',
        'INVALID_HABIT_NAME'
      );
    }
    if (typeof userId !== 'string' || userId.trim().length === 0) {
      throw new HabitDomainException(
        'Invalid user_id: must be a non-empty string',
        'INVALID_HABIT_USER_ID'
      );
    }
    if (!VALID_FREQUENCIES.includes(frequency)) {
      throw new HabitDomainException(
        `Invalid frequency: must be one of ${VALID_FREQUENCIES.join(', ')}`,
        'INVALID_HABIT_FREQUENCY'
      );
    }

    this.id = id;
    this.name = name;
    this.description = description;
    this.createdAt = createdAt;
    this.userId = userId;
    this.frequency = frequency;
    this.checkIns = [...checkIns];
  }

  addCheckIn(date: Date): void {
    const candidate = new CheckIn(date);
    const exists = this.checkIns.some((c) => c.equals(candidate));
    if (exists) {
      throw new HabitDomainException(
        `A check-in already exists for ${candidate.date.toISOString()}`,
        'DUPLICATE_CHECKIN'
      );
    }
    this.checkIns.push(candidate);
  }

  removeCheckIn(date: Date): void {
    const candidate = new CheckIn(date);
    const idx = this.checkIns.findIndex((c) => c.equals(candidate));
    if (idx !== -1) {
      this.checkIns.splice(idx, 1);
    }
  }
}
