# Architecture Diagram

## Visual Overview

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                      testDaemon                           ┃
┃              Next.js + TypeScript + Clean Architecture    ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

                    HTTP Request (POST /api/tasks)
                              ↓
    ┌─────────────────────────────────────────────────────┐
    │         🌐 INTERFACES LAYER (Entry Points)          │
    │                                                     │
    │  ┌────────────────┐        ┌──────────────────┐   │
    │  │ Route Handlers │   →    │  Controllers     │   │
    │  │ (Next.js API)  │        │  - Validation    │   │
    │  │                │        │  - Call Use Case │   │
    │  └────────────────┘        │  - Format Output │   │
    │                            └──────────────────┘   │
    └─────────────────────────────────────────────────────┘
                              ↓
    ┌─────────────────────────────────────────────────────┐
    │         📦 APPLICATION LAYER (Use Cases)            │
    │                                                     │
    │  ┌──────────────────────────────────────────────┐  │
    │  │  Use Cases (Business Workflows)              │  │
    │  │  - CreateTaskUseCase                         │  │
    │  │  - GetTaskUseCase                            │  │
    │  │  - UpdateTaskUseCase                         │  │
    │  │  - DeleteTaskUseCase                         │  │
    │  │  - ListTasksUseCase                          │  │
    │  └──────────────────────────────────────────────┘  │
    │                                                     │
    │  ┌──────────────────────────────────────────────┐  │
    │  │  DTOs (Data Transfer Objects)                │  │
    │  │  - TaskDTO, CreateTaskDTO, UpdateTaskDTO     │  │
    │  └──────────────────────────────────────────────┘  │
    └─────────────────────────────────────────────────────┘
                   ↓                       ↑
         Calls Domain                Returns DTOs
                   ↓                       ↑
    ┌─────────────────────────────────────────────────────┐
    │         💎 DOMAIN LAYER (Business Logic Core)       │
    │               ⚠️  ZERO DEPENDENCIES                  │
    │                                                     │
    │  ┌──────────────────────────────────────────────┐  │
    │  │  Entities (Business Objects)                 │  │
    │  │  ┌────────────────────────────────────────┐  │  │
    │  │  │  Task                                   │  │  │
    │  │  │  - markAsCompleted()                    │  │  │
    │  │  │  - markAsInProgress()                   │  │  │
    │  │  │  - updateTitle()                        │  │  │
    │  │  └────────────────────────────────────────┘  │  │
    │  └──────────────────────────────────────────────┘  │
    │                                                     │
    │  ┌──────────────────────────────────────────────┐  │
    │  │  Value Objects (Immutable Values)           │  │
    │  │  - TaskId                                    │  │
    │  │  - TaskStatus                                │  │
    │  └──────────────────────────────────────────────┘  │
    │                                                     │
    │  ┌──────────────────────────────────────────────┐  │
    │  │  Repository Interfaces (Contracts)           │  │
    │  │  - ITaskRepository                           │  │
    │  │    - findById()                              │  │
    │  │    - save()                                  │  │
    │  │    - delete()                                │  │
    │  └──────────────────────────────────────────────┘  │
    │                                                     │
    │  ┌──────────────────────────────────────────────┐  │
    │  │  Domain Services                             │  │
    │  │  - TaskValidationService                     │  │
    │  └──────────────────────────────────────────────┘  │
    └─────────────────────────────────────────────────────┘
                              ↑
                    Implements Interfaces
                              ↑
    ┌─────────────────────────────────────────────────────┐
    │      🔧 INFRASTRUCTURE LAYER (External I/O)         │
    │                                                     │
    │  ┌──────────────────────────────────────────────┐  │
    │  │  Repository Implementations                  │  │
    │  │  - InMemoryTaskRepository                    │  │
    │  │  - (PostgresTaskRepository)                  │  │
    │  │  - (MongoTaskRepository)                     │  │
    │  └──────────────────────────────────────────────┘  │
    │                                                     │
    │  ┌──────────────────────────────────────────────┐  │
    │  │  Configuration                               │  │
    │  │  - AppConfig (env vars)                      │  │
    │  └──────────────────────────────────────────────┘  │
    │                                                     │
    │  ┌──────────────────────────────────────────────┐  │
    │  │  Dependency Injection                        │  │
    │  │  - Container                                 │  │
    │  └──────────────────────────────────────────────┘  │
    └─────────────────────────────────────────────────────┘
```

## Request Flow: Creating a Task

```
1. Client Request
   │
   │  POST /api/tasks
   │  { "title": "New Task", "description": "..." }
   │
   ↓
2. Next.js Route Handler
   │  app/api/tasks/route.ts
   │  → Forwards to controller
   │
   ↓
3. Controller (Interfaces Layer)
   │  TasksController.create()
   │  → Validates input
   │  → Builds DTO
   │
   ↓
4. Use Case (Application Layer)
   │  CreateTaskUseCase.execute(dto)
   │  → Creates domain entity
   │  → Applies business rules
   │
   ↓
5. Domain Entity
   │  Task.create(id, title, description)
   │  → Validates invariants
   │  → Returns new Task entity
   │
   ↓
6. Repository Interface (Domain)
   │  ITaskRepository.save(task)
   │  → Contract defined
   │
   ↓
7. Repository Implementation (Infrastructure)
   │  InMemoryTaskRepository.save(task)
   │  → Converts entity to data
   │  → Persists to storage
   │
   ↓
8. Use Case Returns
   │  → Converts Task to TaskDTO
   │  → Returns DTO
   │
   ↓
9. Controller Formats Response
   │  → Creates HTTP response
   │  → Sets status code
   │  → Returns JSON
   │
   ↓
10. Client Receives Response
    { "id": "...", "title": "New Task", ... }
```

## Dependency Flow

```
┌──────────────────────────────────────────────────┐
│                                                  │
│   Dependencies ONLY point INWARD →              │
│                                                  │
│   ┌─────────────────────────────────────────┐   │
│   │  Interfaces Layer                       │   │
│   │  (Controllers, Routes)                  │   │
│   └─────────────────┬───────────────────────┘   │
│                     │                            │
│                     ↓  imports from              │
│                     │                            │
│   ┌─────────────────┴───────────────────────┐   │
│   │  Application Layer                      │   │
│   │  (Use Cases, DTOs)                      │   │
│   └─────────────────┬───────────────────────┘   │
│                     │                            │
│                     ↓  imports from              │
│                     │                            │
│   ┌─────────────────┴───────────────────────┐   │
│   │  Domain Layer                           │   │
│   │  (Entities, Value Objects, Interfaces)  │   │
│   │                                          │   │
│   │  ⚠️  IMPORTS NOTHING FROM OUTER LAYERS   │   │
│   └──────────────────────────────────────────┘   │
│                     ↑                            │
│                     │  implements                │
│                     │                            │
│   ┌─────────────────┴───────────────────────┐   │
│   │  Infrastructure Layer                   │   │
│   │  (Repository Implementations, Config)   │   │
│   └─────────────────────────────────────────┘   │
│                                                  │
└──────────────────────────────────────────────────┘
```

## Layer Communication

```
╔════════════════════════════════════════════════╗
║  INTERFACES LAYER                              ║
║  • Can import: Application                     ║
║  • Cannot import: Domain, Infrastructure       ║
║  • Purpose: Adapt external to internal         ║
╚════════════════════════════════════════════════╝
                    ↓
╔════════════════════════════════════════════════╗
║  APPLICATION LAYER                             ║
║  • Can import: Domain                          ║
║  • Cannot import: Infrastructure, Interfaces   ║
║  • Purpose: Orchestrate domain objects         ║
╚════════════════════════════════════════════════╝
                    ↓
╔════════════════════════════════════════════════╗
║  DOMAIN LAYER                                  ║
║  • Can import: Nothing (pure business logic)   ║
║  • Cannot import: Any outer layer              ║
║  • Purpose: Define business rules              ║
╚════════════════════════════════════════════════╝
                    ↑
╔════════════════════════════════════════════════╗
║  INFRASTRUCTURE LAYER                          ║
║  • Can import: Domain, Application             ║
║  • Cannot import: Interfaces                   ║
║  • Purpose: Implement technical details        ║
╚════════════════════════════════════════════════╝
```

## File Structure Visualization

```
testDaemon/
│
├── 📱 app/                    Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx
│   └── api/
│       └── tasks/
│           ├── route.ts       → Thin wrapper
│           └── [id]/
│               └── route.ts   → Thin wrapper
│
├── 🏗️  src/                   Clean Architecture Layers
│   │
│   ├── 🌐 interfaces/        Entry Points
│   │   └── http/
│   │       ├── controllers/
│   │       │   └── TasksController.ts
│   │       └── presenters/
│   │           └── TaskPresenter.ts
│   │
│   ├── 📦 application/       Use Cases
│   │   ├── dtos/
│   │   │   └── TaskDTO.ts
│   │   └── use-cases/
│   │       ├── CreateTaskUseCase.ts
│   │       ├── GetTaskUseCase.ts
│   │       ├── ListTasksUseCase.ts
│   │       ├── UpdateTaskUseCase.ts
│   │       └── DeleteTaskUseCase.ts
│   │
│   ├── 💎 domain/            Business Logic Core
│   │   ├── entities/
│   │   │   └── Task.ts
│   │   ├── value-objects/
│   │   │   ├── TaskId.ts
│   │   │   └── TaskStatus.ts
│   │   ├── repositories/
│   │   │   └── ITaskRepository.ts
│   │   ├── services/
│   │   │   └── TaskValidationService.ts
│   │   └── exceptions/
│   │       └── DomainException.ts
│   │
│   └── 🔧 infrastructure/    Technical Implementation
│       ├── persistence/
│       │   └── InMemoryTaskRepository.ts
│       ├── config/
│       │   └── AppConfig.ts
│       └── di/
│           └── Container.ts
│
├── 📚 docs/                   Documentation
│   ├── API.md
│   ├── ARCHITECTURE.md
│   └── EXAMPLES.md
│
└── ⚙️  Configuration Files
    ├── package.json
    ├── tsconfig.json
    ├── .eslintrc.json
    ├── .prettierrc
    └── next.config.js
```

## Key Principles Visualized

### 1. Dependency Inversion

```
Before (Bad):
┌─────────────┐
│  Use Case   │
└──────┬──────┘
       │ depends on
       ↓
┌─────────────────────┐
│  PostgresRepository │  ← Concrete implementation
└─────────────────────┘

After (Good):
┌─────────────┐
│  Use Case   │
└──────┬──────┘
       │ depends on
       ↓
┌─────────────────┐
│  IRepository    │  ← Interface (abstraction)
└────────△────────┘
         │ implements
         │
┌────────┴────────────┐
│ PostgresRepository  │
└─────────────────────┘
```

### 2. Data Flow

```
Request → Controller → Use Case → Domain → Repository
                                     ↑          ↓
                                     └─── Infrastructure
Response ← Controller ← DTO ← Use Case ← Domain
```

### 3. Layer Isolation

```
Each layer is:
- Independently testable
- Independently deployable
- Easily replaceable

Example: Swap in-memory storage → PostgreSQL
         Only change: InMemoryTaskRepository → PostgresTaskRepository
         No changes needed in: Domain, Application, or Interfaces!
```

## Testing Strategy

```
┌────────────────────────────────────────────┐
│  Unit Tests                                │
│  → Domain entities (pure logic)            │
│  → Value objects (validation)              │
│  → Use cases (with mocked repositories)    │
└────────────────────────────────────────────┘

┌────────────────────────────────────────────┐
│  Integration Tests                         │
│  → Repository implementations              │
│  → Infrastructure components               │
│  → External API clients                    │
└────────────────────────────────────────────┘

┌────────────────────────────────────────────┐
│  E2E Tests                                 │
│  → API endpoints                           │
│  → Full request/response cycle             │
│  → Real world scenarios                    │
└────────────────────────────────────────────┘
```

## Benefits Summary

```
✅ Testability
   └─ Business logic without DB/HTTP

✅ Maintainability
   └─ Clear separation of concerns

✅ Flexibility
   └─ Easy to swap implementations

✅ Independence
   └─ Domain doesn't depend on frameworks

✅ Scalability
   └─ Well-defined boundaries
```

---

**Remember**: Dependencies flow INWARD. Domain is KING! 👑
