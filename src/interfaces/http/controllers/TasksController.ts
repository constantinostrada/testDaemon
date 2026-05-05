import { NextRequest, NextResponse } from 'next/server';
import { Container } from '@/infrastructure/di/Container';
import { CreateTaskDTO, UpdateTaskDTO } from '@/application/dtos/TaskDTO';
import {
  TaskNotFoundException,
  InvalidTaskOperationException,
} from '@/domain/exceptions/DomainException';

/**
 * HTTP Controller for Task operations
 * Thin layer that validates input, calls use cases, and formats responses
 */
export class TasksController {
  async list(): Promise<NextResponse> {
    try {
      const useCase = Container.getListTasksUseCase();
      const result = await useCase.execute();

      return NextResponse.json(result, { status: 200 });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async get(id: string): Promise<NextResponse> {
    try {
      const useCase = Container.getGetTaskUseCase();
      const result = await useCase.execute(id);

      return NextResponse.json(result, { status: 200 });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async create(request: NextRequest): Promise<NextResponse> {
    try {
      const body = await request.json();

      // Input validation
      const validation = this.validateCreateTaskInput(body);
      if (!validation.isValid) {
        return NextResponse.json(
          { error: 'Validation failed', details: validation.errors },
          { status: 400 }
        );
      }

      const dto: CreateTaskDTO = {
        title: body.title,
        description: body.description || '',
      };

      const useCase = Container.getCreateTaskUseCase();
      const result = await useCase.execute(dto);

      return NextResponse.json(result, { status: 201 });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async update(id: string, request: NextRequest): Promise<NextResponse> {
    try {
      const body = await request.json();

      // Input validation
      const validation = this.validateUpdateTaskInput(body);
      if (!validation.isValid) {
        return NextResponse.json(
          { error: 'Validation failed', details: validation.errors },
          { status: 400 }
        );
      }

      const dto: UpdateTaskDTO = {
        title: body.title,
        description: body.description,
        status: body.status,
      };

      const useCase = Container.getUpdateTaskUseCase();
      const result = await useCase.execute(id, dto);

      return NextResponse.json(result, { status: 200 });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async delete(id: string): Promise<NextResponse> {
    try {
      const useCase = Container.getDeleteTaskUseCase();
      await useCase.execute(id);

      return NextResponse.json(
        { message: 'Task deleted successfully' },
        { status: 200 }
      );
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Input validation (schema validation only, not business rules)
  private validateCreateTaskInput(body: unknown): ValidationResult {
    const errors: string[] = [];

    if (typeof body !== 'object' || body === null) {
      errors.push('Request body must be an object');
      return { isValid: false, errors };
    }

    const data = body as Record<string, unknown>;

    if (!data.title || typeof data.title !== 'string') {
      errors.push('Title is required and must be a string');
    }

    if (data.description !== undefined && typeof data.description !== 'string') {
      errors.push('Description must be a string');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  private validateUpdateTaskInput(body: unknown): ValidationResult {
    const errors: string[] = [];

    if (typeof body !== 'object' || body === null) {
      errors.push('Request body must be an object');
      return { isValid: false, errors };
    }

    const data = body as Record<string, unknown>;

    if (data.title !== undefined && typeof data.title !== 'string') {
      errors.push('Title must be a string');
    }

    if (data.description !== undefined && typeof data.description !== 'string') {
      errors.push('Description must be a string');
    }

    if (data.status !== undefined && typeof data.status !== 'string') {
      errors.push('Status must be a string');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Error handling - maps domain exceptions to HTTP responses
  private handleError(error: unknown): NextResponse {
    if (error instanceof TaskNotFoundException) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    if (error instanceof InvalidTaskOperationException) {
      return NextResponse.json(
        { error: error.message },
        { status: 422 }
      );
    }

    if (error instanceof Error) {
      // Domain validation errors
      if (error.message.includes('cannot') || error.message.includes('invalid')) {
        return NextResponse.json(
          { error: error.message },
          { status: 400 }
        );
      }

      // Generic error
      return NextResponse.json(
        { error: 'Internal server error', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Unknown error occurred' },
      { status: 500 }
    );
  }
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
