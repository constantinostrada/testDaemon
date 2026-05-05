# Project Structure

```
testDaemon/
├── app/                          # Next.js App Router
│   ├── api/                      # API route handlers (thin wrappers)
│   │   └── tasks/
│   │       ├── route.ts          # GET /api/tasks, POST /api/tasks
│   │       └── [id]/
│   │           └── route.ts      # GET/PUT/DELETE /api/tasks/:id
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global styles
│
├── src/                          # Source code (Clean Architecture layers)
│   ├── domain/                   # Business logic core (zero dependencies)
│   │   ├── CLAUDE.md             # Domain layer rules
│   │   ├── entities/
│   │   │   └── Task.ts           # Task entity with business logic
│   │   ├── value-objects/
│   │   │   ├── TaskId.ts         # Task identifier
│   │   │   └── TaskStatus.ts     # Task status enum
│   │   ├── repositories/
│   │   │   └── ITaskRepository.ts # Repository interface
│   │   ├── services/
│   │   │   └── TaskValidationService.ts # Domain service
│   │   └── exceptions/
│   │       └── DomainException.ts # Domain exceptions
│   │
│   ├── application/              # Use cases and orchestration
│   │   ├── CLAUDE.md             # Application layer rules
│   │   ├── dtos/
│   │   │   └── TaskDTO.ts        # Data Transfer Objects
│   │   └── use-cases/
│   │       ├── CreateTaskUseCase.ts
│   │       ├── GetTaskUseCase.ts
│   │       ├── ListTasksUseCase.ts
│   │       ├── UpdateTaskUseCase.ts
│   │       └── DeleteTaskUseCase.ts
│   │
│   ├── infrastructure/           # External integrations and I/O
│   │   ├── CLAUDE.md             # Infrastructure layer rules
│   │   ├── persistence/
│   │   │   └── InMemoryTaskRepository.ts # Repository implementation
│   │   ├── config/
│   │   │   └── AppConfig.ts      # Environment configuration
│   │   └── di/
│   │       └── Container.ts      # Dependency injection container
│   │
│   └── interfaces/               # Entry points and adapters
│       ├── CLAUDE.md             # Interfaces layer rules
│       └── http/
│           ├── api/
│           │   └── tasks/
│           │       ├── route.ts
│           │       └── [id]/
│           │           └── route.ts
│           ├── controllers/
│           │   └── TasksController.ts # HTTP controller
│           └── presenters/
│               └── TaskPresenter.ts   # Response formatting
│
├── docs/                         # Documentation
│   ├── API.md                    # API documentation
│   ├── ARCHITECTURE.md           # Architecture guide
│   └── EXAMPLES.md               # Code examples
│
├── public/                       # Static assets
│
├── .vscode/                      # VSCode settings
│   ├── settings.json
│   └── extensions.json
│
├── CLAUDE.md                     # Global architecture contract
├── architecture.json             # Machine-readable layer rules
├── README.md                     # Project documentation
├── CONTRIBUTING.md               # Contribution guidelines
├── LICENSE                       # MIT License
├── package.json                  # Dependencies and scripts
├── tsconfig.json                 # TypeScript configuration
├── next.config.js                # Next.js configuration
├── .eslintrc.json                # ESLint configuration
├── .prettierrc                   # Prettier configuration
├── .editorconfig                 # Editor configuration
├── .gitignore                    # Git ignore rules
└── .env.example                  # Environment variables example
```

## Layer Overview

### Domain (`src/domain/`)
- **Purpose**: Core business logic
- **Dependencies**: None (zero external dependencies)
- **Contents**: Entities, Value Objects, Repository Interfaces, Domain Services
- **Key Files**:
  - `entities/Task.ts` - Task entity with business rules
  - `value-objects/TaskStatus.ts` - Immutable task status
  - `repositories/ITaskRepository.ts` - Repository contract

### Application (`src/application/`)
- **Purpose**: Use case orchestration
- **Dependencies**: Domain only
- **Contents**: Use Cases, DTOs, Application Services
- **Key Files**:
  - `use-cases/CreateTaskUseCase.ts` - Create task use case
  - `dtos/TaskDTO.ts` - Data transfer objects

### Infrastructure (`src/infrastructure/`)
- **Purpose**: Technical implementations
- **Dependencies**: Domain, Application, third-party libraries
- **Contents**: Repository implementations, external clients, configuration
- **Key Files**:
  - `persistence/InMemoryTaskRepository.ts` - In-memory storage
  - `di/Container.ts` - Dependency injection

### Interfaces (`src/interfaces/`)
- **Purpose**: Entry points and adapters
- **Dependencies**: Application layer
- **Contents**: Controllers, route handlers, presenters
- **Key Files**:
  - `http/controllers/TasksController.ts` - HTTP request handling
  - `http/api/tasks/route.ts` - Next.js route handlers

## File Naming Conventions

- **Entities**: PascalCase, e.g., `Task.ts`
- **Value Objects**: PascalCase, e.g., `TaskStatus.ts`
- **Interfaces**: Start with `I`, e.g., `ITaskRepository.ts`
- **Use Cases**: Descriptive + `UseCase`, e.g., `CreateTaskUseCase.ts`
- **DTOs**: Descriptive + `DTO`, e.g., `TaskDTO.ts`
- **Controllers**: Resource + `Controller`, e.g., `TasksController.ts`

## Import Paths

The project uses TypeScript path aliases:

```typescript
import { Task } from '@/domain/entities/Task';
import { CreateTaskUseCase } from '@/application/use-cases/CreateTaskUseCase';
import { InMemoryTaskRepository } from '@/infrastructure/persistence/InMemoryTaskRepository';
import { TasksController } from '@/interfaces/http/controllers/TasksController';
```

## Configuration Files

- **package.json**: Dependencies and npm scripts
- **tsconfig.json**: TypeScript compiler options with strict mode
- **.eslintrc.json**: ESLint rules for code quality
- **.prettierrc**: Code formatting rules
- **next.config.js**: Next.js framework configuration

## Development Workflow

1. **Start Development Server**: `npm run dev`
2. **Type Check**: `npm run type-check`
3. **Lint Code**: `npm run lint`
4. **Format Code**: `npm run format`
5. **Build for Production**: `npm run build`
6. **Start Production Server**: `npm start`

## Architecture Validation

Before committing, verify:
- Domain has no outward imports
- Application only imports from domain
- Infrastructure implements interfaces from domain/application
- Interfaces only call use cases

## Adding New Features

1. Start in `src/domain/` - Define entities and interfaces
2. Move to `src/application/` - Create use cases
3. Implement in `src/infrastructure/` - Add concrete implementations
4. Expose via `src/interfaces/` - Add controllers and routes
