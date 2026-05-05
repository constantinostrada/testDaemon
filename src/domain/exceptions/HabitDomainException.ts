export class HabitDomainException extends Error {
  public readonly code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = 'HabitDomainException';
    this.code = code;
    Object.setPrototypeOf(this, HabitDomainException.prototype);
  }
}
