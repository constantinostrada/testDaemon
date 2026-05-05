# Architecture Documentation

## Overview

testDaemon follows **Clean Architecture** principles, organizing code into concentric layers with strict dependency rules.

## The Dependency Rule

Source code dependencies must only point **inward**, toward higher-level policies.

```
┌─────────────────────────────────────┐
│         Interfaces Layer            │  ← Entry points (HTTP, CLI)
│    (Controllers, Routes)            │
├─────────────────────────────────────┤
│      Infrastructure Layer           │  ← External integrations
│  (DB, APIs, File System)            │
├─────────────────────────────────────┤
│       Application Layer             │  ← Use cases
│     (Business workflows)            │
├─────────────────────────────────────┤
│         Domain Layer                │  ← Business logic core
│  (Entities, Value Objects)          │
└─────────────────────────────────────┘

Dependencies flow: Outside → Inside
Domain has ZERO outward dependencies
```

## Layer Descriptions

### Domain Layer (`src/domain/`)

**Purpose:** Core business logic and rules

**Contains:**
- **Entities**: Objects with identity and lifecycle (e.g., `Task`)
- **Value Objects**: Immutable objects defined by their values (e.g., `TaskId`, `TaskStatus`)
- **Repository Interfaces**: Contracts for data access (e.g., `ITaskRepository`)
- **Domain Services**: Business logic that doesn't fit in a single entity
- **Domain Exceptions**: Business rule violations

**Rules:**
- Zero external dependencies
- No framework imports
- Pure TypeScript/JavaScript only
- No knowledge of databases, HTTP, or UI

**Example:**
```typescript
// src/domain/entities/Task.ts
export class Task {
  markAsCompleted(): void {
    // Business rule enforced here
    this.status = TaskStatus.completed();
    this.updatedAt = new Date();
  }
}
```

### Application Layer (`src/application/`)

**Purpose:** Orchestrate domain objects to fulfill use cases

**Contains:**
- **Use Cases**: One class per use case with `execute()` method
- **DTOs**: Input/output data structures
- **Port Interfaces**: Abstractions for infrastructure needs
- **Mappers**: Convert between domain entities and DTOs

**Rules:**
- Can import from `domain/` only
- No infrastructure or interface imports
- No business logic (delegate to domain)
- No presentation logic

**Example:**
```typescript
// src/application/use-cases/CreateTaskUseCase.ts
export class CreateTaskUseCase {
  constructor(private repository: ITaskRepository) {}
  
  async execute(dto: CreateTaskDTO): Promise<TaskDTO> {
    const task = Task.create(/* ... */);
    await this.repository.save(task);
    return this.toDTO(task);
  }
}
```

### Infrastructure Layer (`src/infrastructure/`)

**Purpose:** Implement technical capabilities

**Contains:**
- **Repository Implementations**: Database access
- **External API Clients**: Third-party integrations
- **Configuration**: Environment variables
- **DI Container**: Dependency wiring

**Rules:**
- Implements interfaces from domain/application
- Can use any third-party library
- No business logic
- Maps external data to domain entities

**Example:**
```typescript
// src/infrastructure/persistence/InMemoryTaskRepository.ts
export class InMemoryTaskRepository implements ITaskRepository {
  async save(task: Task): Promise<void> {
    // Convert domain entity to data structure
    const data = this.toData(task);
    this.store.set(task.getId().getValue(), data);
  }
}
```

### Interfaces Layer (`src/interfaces/`)

**Purpose:** Adapt external requests to internal use cases

**Contains:**
- **Controllers**: Handle HTTP requests
- **Route Handlers**: Next.js API routes
- **Presenters**: Format responses
- **Input Validators**: Schema validation

**Rules:**
- Thin layer - only orchestration
- Calls use cases from application
- No business logic
- No direct repository access

**Example:**
```typescript
// src/interfaces/http/controllers/TasksController.ts
export class TasksController {
  async create(request: NextRequest): Promise<NextResponse> {
    const body = await request.json();
    // Validate input
    const dto = { title: body.title, description: body.description };
    // Call use case
    const useCase = Container.getCreateTaskUseCase();
    const result = await useCase.execute(dto);
    // Format response
    return NextResponse.json(result, { status: 201 });
  }
}
```

## Data Flow

### Example: Creating a Task

1. **HTTP Request** arrives at `POST /api/tasks`
2. **Route Handler** (`app/api/tasks/route.ts`) receives request
3. **Controller** (`TasksController.create()`) validates input
4. **Use Case** (`CreateTaskUseCase.execute()`) is called with DTO
5. **Domain Entity** (`Task.create()`) enforces business rules
6. **Repository Interface** (`ITaskRepository.save()`) is called
7. **Repository Implementation** (`InMemoryTaskRepository`) persists data
8. **Use Case** returns DTO to controller
9. **Controller** formats HTTP response
10. **Response** sent back to client

## Dependency Injection

The application uses a simple DI container:

```typescript
// src/infrastructure/di/Container.ts
export class Container {
  static getCreateTaskUseCase(): CreateTaskUseCase {
    return new CreateTaskUseCase(this.getTaskRepository());
  }
  
  static getTaskRepository(): ITaskRepository {
    return new InMemoryTaskRepository();
  }
}
```

## Testing Strategy

### Unit Tests
- Domain entities and value objects
- Use cases with mocked repositories
- No external dependencies

### Integration Tests
- Repository implementations
- Infrastructure adapters
- Real database/API calls

### E2E Tests
- API endpoints
- Full request/response cycle
- Realistic scenarios

## Benefits

1. **Testability**: Business logic can be tested without databases or HTTP
2. **Flexibility**: Easy to swap implementations (e.g., different database)
3. **Maintainability**: Clear separation of concerns
4. **Independence**: Domain logic doesn't depend on frameworks
5. **Scalability**: Well-defined boundaries make scaling easier

## Common Patterns

### Repository Pattern
Abstracts data access behind an interface.

### Use Case Pattern
Encapsulates a single business operation.

### DTO Pattern
Transfers data between layers without exposing domain entities.

### Dependency Inversion
High-level modules don't depend on low-level modules; both depend on abstractions.

## Anti-Patterns to Avoid

❌ **Anemic Domain Model**: Entities with only getters/setters
✅ Put business logic in domain entities

❌ **Smart UI**: Business logic in controllers
✅ Controllers should be thin; delegate to use cases

❌ **Leaky Abstractions**: Domain depending on infrastructure
✅ Domain defines interfaces; infrastructure implements them

❌ **God Objects**: One class doing too much
✅ Single Responsibility Principle

## Further Reading

- [Clean Architecture by Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Domain-Driven Design](https://martinfowler.com/tags/domain%20driven%20design.html)
- [Ports and Adapters Pattern](https://alistair.cockburn.us/hexagonal-architecture/)
