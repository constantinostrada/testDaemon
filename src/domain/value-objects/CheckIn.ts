export class CheckIn {
  public readonly date: Date;

  constructor(date: Date) {
    this.date = new Date(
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
  }

  equals(other: CheckIn): boolean {
    return this.date.getTime() === other.date.getTime();
  }
}
