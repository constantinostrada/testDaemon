export class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainException';
    Object.setPrototypeOf(this, DomainException.prototype);
  }
}

export class TaskNotFoundException extends DomainException {
  constructor(taskId: string) {
    super(`Task with id ${taskId} not found`);
    this.name = 'TaskNotFoundException';
  }
}

export class InvalidTaskOperationException extends DomainException {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidTaskOperationException';
  }
}
