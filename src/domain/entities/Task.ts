import { TaskStatus } from '../value-objects/TaskStatus';
import { TaskId } from '../value-objects/TaskId';

export class Task {
  private constructor(
    private readonly id: TaskId,
    private title: string,
    private description: string,
    private status: TaskStatus,
    private readonly createdAt: Date,
    private updatedAt: Date
  ) {
    this.validateTitle(title);
    this.validateDescription(description);
  }

  static create(
    id: TaskId,
    title: string,
    description: string,
    status?: TaskStatus
  ): Task {
    const now = new Date();
    return new Task(
      id,
      title,
      description,
      status || TaskStatus.pending(),
      now,
      now
    );
  }

  static reconstitute(
    id: TaskId,
    title: string,
    description: string,
    status: TaskStatus,
    createdAt: Date,
    updatedAt: Date
  ): Task {
    return new Task(id, title, description, status, createdAt, updatedAt);
  }

  private validateTitle(title: string): void {
    if (!title || title.trim().length === 0) {
      throw new Error('Task title cannot be empty');
    }
    if (title.length > 200) {
      throw new Error('Task title cannot exceed 200 characters');
    }
  }

  private validateDescription(description: string): void {
    if (description.length > 2000) {
      throw new Error('Task description cannot exceed 2000 characters');
    }
  }

  updateTitle(newTitle: string): void {
    this.validateTitle(newTitle);
    this.title = newTitle;
    this.updatedAt = new Date();
  }

  updateDescription(newDescription: string): void {
    this.validateDescription(newDescription);
    this.description = newDescription;
    this.updatedAt = new Date();
  }

  markAsInProgress(): void {
    if (this.status.isCompleted()) {
      throw new Error('Cannot mark a completed task as in progress');
    }
    this.status = TaskStatus.inProgress();
    this.updatedAt = new Date();
  }

  markAsCompleted(): void {
    this.status = TaskStatus.completed();
    this.updatedAt = new Date();
  }

  markAsPending(): void {
    if (this.status.isCompleted()) {
      throw new Error('Cannot revert a completed task to pending');
    }
    this.status = TaskStatus.pending();
    this.updatedAt = new Date();
  }

  // Getters
  getId(): TaskId {
    return this.id;
  }

  getTitle(): string {
    return this.title;
  }

  getDescription(): string {
    return this.description;
  }

  getStatus(): TaskStatus {
    return this.status;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }

  isCompleted(): boolean {
    return this.status.isCompleted();
  }

  isPending(): boolean {
    return this.status.isPending();
  }

  isInProgress(): boolean {
    return this.status.isInProgress();
  }
}
