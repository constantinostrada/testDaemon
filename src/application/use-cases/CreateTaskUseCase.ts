import { ITaskRepository } from '@/domain/repositories/ITaskRepository';
import { Task } from '@/domain/entities/Task';
import { TaskId } from '@/domain/value-objects/TaskId';
import { CreateTaskDTO, TaskDTO } from '../dtos/TaskDTO';

export class CreateTaskUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(dto: CreateTaskDTO): Promise<TaskDTO> {
    // Create domain entity
    const taskId = TaskId.generate();
    const task = Task.create(taskId, dto.title, dto.description);

    // Persist
    await this.taskRepository.save(task);

    // Return DTO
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
