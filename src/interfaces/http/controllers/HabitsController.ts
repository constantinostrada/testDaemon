import { NextRequest, NextResponse } from 'next/server';
import { Container } from '../../../infrastructure/di/Container';
import { HabitDomainException } from '../../../domain/exceptions/HabitDomainException';
import type { CreateHabitInput } from '../../../application/dtos/HabitDTO';

export class HabitsController {
  async create(request: NextRequest): Promise<NextResponse> {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    const validation = this.validateCreateHabitInput(body);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    try {
      const useCase = Container.getCreateHabitUseCase();
      const result = await useCase.execute(validation.value);
      return NextResponse.json(result, { status: 201 });
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateCreateHabitInput(body: unknown): ValidationResult {
    const errors: string[] = [];

    if (typeof body !== 'object' || body === null) {
      return { isValid: false, errors: ['Request body must be an object'] };
    }

    const data = body as Record<string, unknown>;

    if (typeof data.name !== 'string') {
      errors.push('name is required and must be a string');
    }
    if (typeof data.user_id !== 'string') {
      errors.push('user_id is required and must be a string');
    }
    if (data.frequency !== 'daily' && data.frequency !== 'weekly') {
      errors.push("frequency is required and must be 'daily' or 'weekly'");
    }

    if (errors.length > 0) {
      return { isValid: false, errors };
    }

    return {
      isValid: true,
      errors: [],
      value: {
        name: data.name as string,
        user_id: data.user_id as string,
        frequency: data.frequency as 'daily' | 'weekly',
      },
    };
  }

  private handleError(error: unknown): NextResponse {
    if (error instanceof HabitDomainException) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

type ValidationResult =
  | { isValid: true; errors: []; value: CreateHabitInput }
  | { isValid: false; errors: string[]; value?: undefined };
