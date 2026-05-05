import { ITaskRepository } from '@/domain/repositories/ITaskRepository';
import { Task } from '@/domain/entities/Task';
import { TaskDTO, TaskListDTO } from '../dtos/TaskDTO';

export class ListTasksUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(): Promise<TaskListDTO> {
    const tasks = await this.taskRepository.findAll();

    return {
      tasks: tasks.map((task) => this.toDTO(task)),
      total: tasks.length,
    };
  }

  private toDTO(task: Task): TaskDTO {
    return {
      id: task.getId().getValue(),
      title: task.getTitle(),
      description: task.getDescription(),
      status: task.getStatus().getValue(),
      createdAt: task.getCreatedAt().toISOString(),
      updatedAt: task.getUpdatedAt().toISOString(),
    };
  }
}
