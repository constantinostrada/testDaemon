import { HabitId } from '../value-objects/HabitId';
import { CheckIn } from '../value-objects/CheckIn';
import { HabitDomainException } from '../exceptions/HabitDomainException';

export class Habit {
  public readonly id: HabitId;
  public name: string;
  public description: string;
  public readonly createdAt: Date;
  public readonly checkIns: CheckIn[];

  constructor(
    id: HabitId,
    name: string,
    description: string,
    createdAt: Date,
    checkIns: CheckIn[] = []
  ) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.createdAt = createdAt;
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
