import { ITaskRepository } from '@/domain/repositories/ITaskRepository';
import { TaskId } from '@/domain/value-objects/TaskId';
import { Task } from '@/domain/entities/Task';
import { TaskDTO } from '../dtos/TaskDTO';
import { TaskNotFoundException } from '@/domain/exceptions/DomainException';

export class GetTaskUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(id: string): Promise<TaskDTO> {
    const taskId = TaskId.create(id);
    const task = await this.taskRepository.findById(taskId);

    if (!task) {
      throw new TaskNotFoundException(id);
    }

    return this.toDTO(task);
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
