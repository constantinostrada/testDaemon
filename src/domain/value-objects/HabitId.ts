import { HabitDomainException } from '../exceptions/HabitDomainException';

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class HabitId {
  public readonly value: string;

  constructor(value: string) {
    if (!UUID_V4_REGEX.test(value)) {
      throw new HabitDomainException(
        `Invalid HabitId: "${value}" is not a valid UUID v4`,
        'INVALID_HABIT_ID'
      );
    }
    this.value = value;
  }

  equals(other: HabitId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
