import { TaskDTO } from '@/application/dtos/TaskDTO';

/**
 * Presenter for formatting task data for HTTP responses
 * Can be extended to support different response formats (JSON:API, HAL, etc.)
 */
export class TaskPresenter {
  static toJSON(task: TaskDTO): TaskResponse {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status.toLowerCase(),
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }

  static toJSONList(tasks: TaskDTO[]): TaskListResponse {
    return {
      data: tasks.map((task) => this.toJSON(task)),
      meta: {
        total: tasks.length,
      },
    };
  }
}

export interface TaskResponse {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskListResponse {
  data: TaskResponse[];
  meta: {
    total: number;
  };
}
