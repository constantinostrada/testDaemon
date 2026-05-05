import { ITaskRepository } from '@/domain/repositories/ITaskRepository';
import { TaskId } from '@/domain/value-objects/TaskId';
import {
  TaskNotFoundException,
  InvalidTaskOperationException,
} from '@/domain/exceptions/DomainException';
import { TaskValidationService } from '@/domain/services/TaskValidationService';

export class DeleteTaskUseCase {
  private readonly validationService: TaskValidationService;

  constructor(private readonly taskRepository: ITaskRepository) {
    this.validationService = new TaskValidationService();
  }

  async execute(id: string): Promise<void> {
    const taskId = TaskId.create(id);
    const task = await this.taskRepository.findById(taskId);

    if (!task) {
      throw new TaskNotFoundException(id);
    }

    // Check if task can be deleted using domain service
    if (!this.validationService.canDelete(task)) {
      throw new InvalidTaskOperationException(
        'Cannot delete a completed task - archive it instead'
      );
    }

    await this.taskRepository.delete(taskId);
  }
}
