export interface TaskDTO {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDTO {
  title: string;
  description: string;
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  status?: string;
}

export interface TaskListDTO {
  tasks: TaskDTO[];
  total: number;
}
