# Code Examples

This document provides detailed examples of how to implement features following Clean Architecture.

## Adding a New Feature: User Management

Let's walk through adding a complete new feature from scratch.

### Step 1: Domain Layer

#### Entity
```typescript
// src/domain/entities/User.ts
import { UserId } from '../value-objects/UserId';
import { Email } from '../value-objects/Email';

export class User {
  private constructor(
    private readonly id: UserId,
    private name: string,
    private readonly email: Email,
    private readonly createdAt: Date
  ) {
    this.validateName(name);
  }

  static create(id: UserId, name: string, email: Email): User {
    return new User(id, name, email, new Date());
  }

  static reconstitute(
    id: UserId,
    name: string,
    email: Email,
    createdAt: Date
  ): User {
    return new User(id, name, email, createdAt);
  }

  private validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error('User name cannot be empty');
    }
    if (name.length > 100) {
      throw new Error('User name cannot exceed 100 characters');
    }
  }

  updateName(newName: string): void {
    this.validateName(newName);
    this.name = newName;
  }

  getId(): UserId {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getEmail(): Email {
    return this.email;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }
}
```

#### Value Object
```typescript
// src/domain/value-objects/Email.ts
export class Email {
  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  private constructor(private readonly value: string) {
    if (!Email.EMAIL_REGEX.test(value)) {
      throw new Error(`Invalid email format: ${value}`);
    }
  }

  static create(value: string): Email {
    return new Email(value.toLowerCase().trim());
  }

  getValue(): string {
    return this.value;
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
```

#### Repository Interface
```typescript
// src/domain/repositories/IUserRepository.ts
import { User } from '../entities/User';
import { UserId } from '../value-objects/UserId';
import { Email } from '../value-objects/Email';

export interface IUserRepository {
  findById(id: UserId): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
  findAll(): Promise<User[]>;
  save(user: User): Promise<void>;
  delete(id: UserId): Promise<void>;
  existsWithEmail(email: Email): Promise<boolean>;
}
```

### Step 2: Application Layer

#### DTO
```typescript
// src/application/dtos/UserDTO.ts
export interface UserDTO {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface CreateUserDTO {
  name: string;
  email: string;
}

export interface UpdateUserDTO {
  name?: string;
}
```

#### Use Case
```typescript
// src/application/use-cases/CreateUserUseCase.ts
import { IUserRepository } from '@/domain/repositories/IUserRepository';
import { User } from '@/domain/entities/User';
import { UserId } from '@/domain/value-objects/UserId';
import { Email } from '@/domain/value-objects/Email';
import { CreateUserDTO, UserDTO } from '../dtos/UserDTO';

export class CreateUserUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(dto: CreateUserDTO): Promise<UserDTO> {
    const email = Email.create(dto.email);

    // Business rule: Email must be unique
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const userId = UserId.generate();
    const user = User.create(userId, dto.name, email);

    await this.userRepository.save(user);

    return this.toDTO(user);
  }

  private toDTO(user: User): UserDTO {
    return {
      id: user.getId().getValue(),
      name: user.getName(),
      email: user.getEmail().getValue(),
      createdAt: user.getCreatedAt().toISOString(),
    };
  }
}
```

### Step 3: Infrastructure Layer

#### Repository Implementation
```typescript
// src/infrastructure/persistence/InMemoryUserRepository.ts
import { IUserRepository } from '@/domain/repositories/IUserRepository';
import { User } from '@/domain/entities/User';
import { UserId } from '@/domain/value-objects/UserId';
import { Email } from '@/domain/value-objects/Email';

export class InMemoryUserRepository implements IUserRepository {
  private users: Map<string, UserData> = new Map();

  async findById(id: UserId): Promise<User | null> {
    const data = this.users.get(id.getValue());
    return data ? this.toDomain(data) : null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    for (const data of this.users.values()) {
      if (data.email === email.getValue()) {
        return this.toDomain(data);
      }
    }
    return null;
  }

  async findAll(): Promise<User[]> {
    return Array.from(this.users.values()).map((data) =>
      this.toDomain(data)
    );
  }

  async save(user: User): Promise<void> {
    this.users.set(user.getId().getValue(), this.toData(user));
  }

  async delete(id: UserId): Promise<void> {
    this.users.delete(id.getValue());
  }

  async existsWithEmail(email: Email): Promise<boolean> {
    return (await this.findByEmail(email)) !== null;
  }

  private toDomain(data: UserData): User {
    return User.reconstitute(
      UserId.create(data.id),
      data.name,
      Email.create(data.email),
      new Date(data.createdAt)
    );
  }

  private toData(user: User): UserData {
    return {
      id: user.getId().getValue(),
      name: user.getName(),
      email: user.getEmail().getValue(),
      createdAt: user.getCreatedAt().toISOString(),
    };
  }
}

interface UserData {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}
```

### Step 4: Interfaces Layer

#### Controller
```typescript
// src/interfaces/http/controllers/UsersController.ts
import { NextRequest, NextResponse } from 'next/server';
import { Container } from '@/infrastructure/di/Container';
import { CreateUserDTO } from '@/application/dtos/UserDTO';

export class UsersController {
  async create(request: NextRequest): Promise<NextResponse> {
    try {
      const body = await request.json();

      const validation = this.validateCreateInput(body);
      if (!validation.isValid) {
        return NextResponse.json(
          { error: 'Validation failed', details: validation.errors },
          { status: 400 }
        );
      }

      const dto: CreateUserDTO = {
        name: body.name,
        email: body.email,
      };

      const useCase = Container.getCreateUserUseCase();
      const result = await useCase.execute(dto);

      return NextResponse.json(result, { status: 201 });
    } catch (error) {
      if (error instanceof Error) {
        return NextResponse.json(
          { error: error.message },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }

  private validateCreateInput(body: unknown): ValidationResult {
    const errors: string[] = [];

    if (typeof body !== 'object' || body === null) {
      errors.push('Request body must be an object');
      return { isValid: false, errors };
    }

    const data = body as Record<string, unknown>;

    if (!data.name || typeof data.name !== 'string') {
      errors.push('Name is required and must be a string');
    }

    if (!data.email || typeof data.email !== 'string') {
      errors.push('Email is required and must be a string');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
```

#### Route Handler
```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { UsersController } from '@/interfaces/http/controllers/UsersController';

const controller = new UsersController();

export async function POST(request: NextRequest): Promise<NextResponse> {
  return controller.create(request);
}
```

## Testing Examples

### Domain Entity Test
```typescript
// tests/domain/entities/User.test.ts
import { User } from '@/domain/entities/User';
import { UserId } from '@/domain/value-objects/UserId';
import { Email } from '@/domain/value-objects/Email';

describe('User Entity', () => {
  it('should create a valid user', () => {
    const id = UserId.generate();
    const email = Email.create('test@example.com');
    const user = User.create(id, 'John Doe', email);

    expect(user.getName()).toBe('John Doe');
    expect(user.getEmail().getValue()).toBe('test@example.com');
  });

  it('should throw error for empty name', () => {
    const id = UserId.generate();
    const email = Email.create('test@example.com');

    expect(() => User.create(id, '', email)).toThrow(
      'User name cannot be empty'
    );
  });

  it('should update name successfully', () => {
    const id = UserId.generate();
    const email = Email.create('test@example.com');
    const user = User.create(id, 'John Doe', email);

    user.updateName('Jane Doe');

    expect(user.getName()).toBe('Jane Doe');
  });
});
```

### Use Case Test
```typescript
// tests/application/use-cases/CreateUserUseCase.test.ts
import { CreateUserUseCase } from '@/application/use-cases/CreateUserUseCase';
import { IUserRepository } from '@/domain/repositories/IUserRepository';
import { User } from '@/domain/entities/User';

describe('CreateUserUseCase', () => {
  let mockRepository: jest.Mocked<IUserRepository>;
  let useCase: CreateUserUseCase;

  beforeEach(() => {
    mockRepository = {
      findByEmail: jest.fn(),
      save: jest.fn(),
    } as any;

    useCase = new CreateUserUseCase(mockRepository);
  });

  it('should create a user successfully', async () => {
    mockRepository.findByEmail.mockResolvedValue(null);

    const dto = {
      name: 'John Doe',
      email: 'john@example.com',
    };

    const result = await useCase.execute(dto);

    expect(result.name).toBe('John Doe');
    expect(result.email).toBe('john@example.com');
    expect(mockRepository.save).toHaveBeenCalledTimes(1);
  });

  it('should throw error if email already exists', async () => {
    const existingUser = {} as User; // Mock user
    mockRepository.findByEmail.mockResolvedValue(existingUser);

    const dto = {
      name: 'John Doe',
      email: 'john@example.com',
    };

    await expect(useCase.execute(dto)).rejects.toThrow(
      'User with this email already exists'
    );
  });
});
```

## Best Practices

### 1. Keep Entities Focused
Each entity should represent ONE business concept with its invariants.

### 2. Value Objects for Concepts
If something has no identity and is defined by its value, make it a value object.

### 3. Use Cases are Atomic
Each use case should do ONE thing. Don't create "mega" use cases.

### 4. DTOs Cross Boundaries
Never expose domain entities outside the application layer.

### 5. Infrastructure is Replaceable
Always code against interfaces, never concrete implementations.

### 6. Controllers are Thin
Controllers should only validate input, call use cases, and format output.

## Common Patterns

### Command Query Separation
```typescript
// Command - changes state
class CreateTaskUseCase {
  async execute(dto: CreateTaskDTO): Promise<TaskDTO> { }
}

// Query - reads state
class GetTaskUseCase {
  async execute(id: string): Promise<TaskDTO> { }
}
```

### Repository Pattern
```typescript
// Interface in domain
interface ITaskRepository {
  findById(id: TaskId): Promise<Task | null>;
}

// Implementation in infrastructure
class PostgresTaskRepository implements ITaskRepository { }
```

### Factory Pattern
```typescript
// Static factory on entity
class Task {
  static create(/* ... */): Task { }
  static reconstitute(/* ... */): Task { }
}
```
