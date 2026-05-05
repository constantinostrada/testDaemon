import { ITaskRepository } from '@/domain/repositories/ITaskRepository';
import { TaskId } from '@/domain/value-objects/TaskId';
import { TaskStatus } from '@/domain/value-objects/TaskStatus';
import { UpdateTaskDTO, TaskDTO } from '../dtos/TaskDTO';
import { Task } from '@/domain/entities/Task';
import {
  TaskNotFoundException,
  InvalidTaskOperationException,
} from '@/domain/exceptions/DomainException';
import { TaskValidationService } from '@/domain/services/TaskValidationService';

export class UpdateTaskUseCase {
  private readonly validationService: TaskValidationService;

  constructor(private readonly taskRepository: ITaskRepository) {
    this.validationService = new TaskValidationService();
  }

  async execute(id: string, dto: UpdateTaskDTO): Promise<TaskDTO> {
    const taskId = TaskId.create(id);
    const task = await this.taskRepository.findById(taskId);

    if (!task) {
      throw new TaskNotFoundException(id);
    }

    // Check if task can be edited using domain service
    if (!this.validationService.canEdit(task)) {
      throw new InvalidTaskOperationException(
        'Cannot edit a completed task'
      );
    }

    // Update fields if provided
    if (dto.title !== undefined) {
      task.updateTitle(dto.title);
    }

    if (dto.description !== undefined) {
      task.updateDescription(dto.description);
    }

    if (dto.status !== undefined) {
      this.updateStatus(task, dto.status);
    }

    // Persist
    await this.taskRepository.save(task);

    return this.toDTO(task);
  }

  private updateStatus(task: Task, statusString: string): void {
    const newStatus = TaskStatus.fromString(statusString);

    if (newStatus.isPending()) {
      task.markAsPending();
    } else if (newStatus.isInProgress()) {
      task.markAsInProgress();
    } else if (newStatus.isCompleted()) {
      task.markAsCompleted();
    }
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
