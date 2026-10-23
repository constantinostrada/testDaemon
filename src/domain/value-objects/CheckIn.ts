import { DomainException } from '../exceptions/DomainException';

export class CheckIn {
  public readonly date: Date;

  constructor(date: Date) {
    const normalized = new Date(
      Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
        0,
        0,
        0,
        0
      )
    );

    if (date.getTime() > Date.now()) {
      throw new DomainException(
        `CheckIn date cannot be in the future: ${date.toISOString()}`
      );
    }

    this.date = normalized;
  }

  equals(other: CheckIn): boolean {
    return this.date.getTime() === other.date.getTime();
  }

  toJSON(): { date: string } {
    return { date: this.date.toISOString() };
  }
}
