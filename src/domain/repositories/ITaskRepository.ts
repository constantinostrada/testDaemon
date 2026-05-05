import { Task } from '../entities/Task';
import { TaskId } from '../value-objects/TaskId';

export interface ITaskRepository {
  /**
   * Find a task by its unique identifier
   */
  findById(id: TaskId): Promise<Task | null>;

  /**
   * Find all tasks
   */
  findAll(): Promise<Task[]>;

  /**
   * Save a task (create or update)
   */
  save(task: Task): Promise<void>;

  /**
   * Delete a task by its identifier
   */
  delete(id: TaskId): Promise<void>;

  /**
   * Check if a task exists
   */
  exists(id: TaskId): Promise<boolean>;
}
