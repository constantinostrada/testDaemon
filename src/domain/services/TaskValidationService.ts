import { Task } from '../entities/Task';

/**
 * Domain service for complex task validation rules
 * that don't naturally belong to a single entity
 */
export class TaskValidationService {
  /**
   * Validates if a task can be deleted based on business rules
   */
  canDelete(task: Task): boolean {
    // Business rule: Completed tasks cannot be deleted
    // They must remain for audit purposes
    if (task.isCompleted()) {
      return false;
    }
    return true;
  }

  /**
   * Validates if a task can be edited
   */
  canEdit(task: Task): boolean {
    // Business rule: Once completed, tasks are immutable
    return !task.isCompleted();
  }

  /**
   * Validates if multiple tasks have conflicting requirements
   */
  validateTaskCollection(tasks: Task[]): ValidationResult {
    const errors: string[] = [];

    // Business rule: Check for duplicate titles in active tasks
    const activeTasks = tasks.filter((t) => !t.isCompleted());
    const titles = new Set<string>();

    for (const task of activeTasks) {
      const title = task.getTitle().toLowerCase().trim();
      if (titles.has(title)) {
        errors.push(`Duplicate active task title: "${task.getTitle()}"`);
      }
      titles.add(title);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
