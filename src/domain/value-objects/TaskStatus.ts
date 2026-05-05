export class TaskStatus {
  private static readonly PENDING = 'PENDING';
  private static readonly IN_PROGRESS = 'IN_PROGRESS';
  private static readonly COMPLETED = 'COMPLETED';

  private constructor(private readonly value: string) {
    if (!this.isValid(value)) {
      throw new Error(`Invalid task status: ${value}`);
    }
  }

  private isValid(value: string): boolean {
    return [
      TaskStatus.PENDING,
      TaskStatus.IN_PROGRESS,
      TaskStatus.COMPLETED,
    ].includes(value);
  }

  static pending(): TaskStatus {
    return new TaskStatus(TaskStatus.PENDING);
  }

  static inProgress(): TaskStatus {
    return new TaskStatus(TaskStatus.IN_PROGRESS);
  }

  static completed(): TaskStatus {
    return new TaskStatus(TaskStatus.COMPLETED);
  }

  static fromString(value: string): TaskStatus {
    return new TaskStatus(value.toUpperCase());
  }

  isPending(): boolean {
    return this.value === TaskStatus.PENDING;
  }

  isInProgress(): boolean {
    return this.value === TaskStatus.IN_PROGRESS;
  }

  isCompleted(): boolean {
    return this.value === TaskStatus.COMPLETED;
  }

  getValue(): string {
    return this.value;
  }

  equals(other: TaskStatus): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
