import { ITaskRepository } from '@/domain/repositories/ITaskRepository';
import { Task } from '@/domain/entities/Task';
import { TaskId } from '@/domain/value-objects/TaskId';
import { TaskStatus } from '@/domain/value-objects/TaskStatus';

/**
 * In-memory implementation of ITaskRepository
 * For production, replace with a real database implementation
 */
export class InMemoryTaskRepository implements ITaskRepository {
  private tasks: Map<string, TaskData> = new Map();

  async findById(id: TaskId): Promise<Task | null> {
    const data = this.tasks.get(id.getValue());
    if (!data) {
      return null;
    }
    return this.toDomain(data);
  }

  async findAll(): Promise<Task[]> {
    const tasks: Task[] = [];
    for (const data of this.tasks.values()) {
      tasks.push(this.toDomain(data));
    }
    // Sort by creation date, newest first
    return tasks.sort(
      (a, b) => b.getCreatedAt().getTime() - a.getCreatedAt().getTime()
    );
  }

  async save(task: Task): Promise<void> {
    const data = this.toData(task);
    this.tasks.set(task.getId().getValue(), data);
  }

  async delete(id: TaskId): Promise<void> {
    this.tasks.delete(id.getValue());
  }

  async exists(id: TaskId): Promise<boolean> {
    return this.tasks.has(id.getValue());
  }

  // Helper methods to convert between domain and data models
  private toDomain(data: TaskData): Task {
    return Task.reconstitute(
      TaskId.create(data.id),
      data.title,
      data.description,
      TaskStatus.fromString(data.status),
      new Date(data.createdAt),
      new Date(data.updatedAt)
    );
  }

  private toData(task: Task): TaskData {
    return {
      id: task.getId().getValue(),
      title: task.getTitle(),
      description: task.getDescription(),
      status: task.getStatus().getValue(),
      createdAt: task.getCreatedAt().toISOString(),
      updatedAt: task.getUpdatedAt().toISOString(),
    };
  }

  // Test helper methods (useful for development)
  clear(): void {
    this.tasks.clear();
  }

  size(): number {
    return this.tasks.size;
  }
}

interface TaskData {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}
