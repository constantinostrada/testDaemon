import { ITaskRepository } from '@/domain/repositories/ITaskRepository';
import { InMemoryTaskRepository } from '../persistence/InMemoryTaskRepository';
import { CreateTaskUseCase } from '@/application/use-cases/CreateTaskUseCase';
import { GetTaskUseCase } from '@/application/use-cases/GetTaskUseCase';
import { ListTasksUseCase } from '@/application/use-cases/ListTasksUseCase';
import { UpdateTaskUseCase } from '@/application/use-cases/UpdateTaskUseCase';
import { DeleteTaskUseCase } from '@/application/use-cases/DeleteTaskUseCase';
import { IHabitRepository } from '../../domain/repositories/IHabitRepository';
import { InMemoryHabitRepository } from '../repositories/InMemoryHabitRepository';
import { CreateHabitUseCase } from '../../application/use-cases/CreateHabitUseCase';

/**
 * Dependency Injection Container
 * Manages object creation and dependency wiring
 */
export class Container {
  private static taskRepository: ITaskRepository | null = null;
  private static habitRepository: IHabitRepository | null = null;

  // Repository factories
  static getTaskRepository(): ITaskRepository {
    if (!this.taskRepository) {
      // In production, this would be configured based on environment
      // For now, using in-memory implementation
      this.taskRepository = new InMemoryTaskRepository();
    }
    return this.taskRepository;
  }

  static getHabitRepository(): IHabitRepository {
    if (!this.habitRepository) {
      this.habitRepository = new InMemoryHabitRepository();
    }
    return this.habitRepository;
  }

  // Use case factories
  static getCreateTaskUseCase(): CreateTaskUseCase {
    return new CreateTaskUseCase(this.getTaskRepository());
  }

  static getGetTaskUseCase(): GetTaskUseCase {
    return new GetTaskUseCase(this.getTaskRepository());
  }

  static getListTasksUseCase(): ListTasksUseCase {
    return new ListTasksUseCase(this.getTaskRepository());
  }

  static getUpdateTaskUseCase(): UpdateTaskUseCase {
    return new UpdateTaskUseCase(this.getTaskRepository());
  }

  static getDeleteTaskUseCase(): DeleteTaskUseCase {
    return new DeleteTaskUseCase(this.getTaskRepository());
  }

  static getCreateHabitUseCase(): CreateHabitUseCase {
    return new CreateHabitUseCase(this.getHabitRepository());
  }

  // Reset container (useful for testing)
  static reset(): void {
    this.taskRepository = null;
    this.habitRepository = null;
  }
}
