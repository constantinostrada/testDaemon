# testDaemon

A production-ready Next.js application built with TypeScript and Clean Architecture principles.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Architecture**: Clean Architecture
- **Styling**: Native CSS Modules

## Project Structure

This project follows Clean Architecture principles with strict layer separation:

```
src/
├── domain/              → Business logic core (zero dependencies)
│   ├── entities/        → Business entities with identity
│   ├── value-objects/   → Immutable value types
│   ├── repositories/    → Repository interfaces (contracts)
│   └── services/        → Domain services
│
├── application/         → Use cases and application logic
│   ├── use-cases/       → Application use cases
│   ├── dtos/            → Data Transfer Objects
│   └── ports/           → Port interfaces for infrastructure
│
├── infrastructure/      → External integrations and I/O
│   ├── persistence/     → Database implementations
│   ├── external/        → External API clients
│   └── config/          → Configuration management
│
└── interfaces/          → Entry points and adapters
    ├── http/            → HTTP controllers and routes
    └── presenters/      → Response formatting
```

## Clean Architecture Layers

### Domain Layer (`src/domain/`)
The heart of the application containing all business rules and logic.

**Responsibilities:**
- Entities with business logic
- Value objects
- Repository interfaces
- Domain services
- Domain events and exceptions

**Rules:**
- Zero external dependencies
- No framework imports
- No infrastructure knowledge
- Pure business logic only

### Application Layer (`src/application/`)
Orchestrates domain objects to fulfill use cases.

**Responsibilities:**
- Use case implementations
- DTOs for input/output
- Port interfaces for infrastructure needs
- Application services

**Rules:**
- Can import from `domain/` only
- No infrastructure or interface imports
- No business logic (delegate to domain)
- No presentation logic

### Infrastructure Layer (`src/infrastructure/`)
Implements technical capabilities and external integrations.

**Responsibilities:**
- Repository implementations
- Database clients
- External API integrations
- Caching, logging, etc.

**Rules:**
- Implements interfaces from domain/application
- Can use any third-party library
- No business logic
- Maps external data to domain entities

### Interfaces Layer (`src/interfaces/`)
Entry points into the application.

**Responsibilities:**
- HTTP route handlers
- Request validation
- Response formatting
- Error handling

**Rules:**
- Thin layer - only orchestration
- Calls use cases from application layer
- No direct repository access
- No business logic

## Dependency Rule

**Dependencies ONLY point inward:**

```
interfaces → application → domain
infrastructure → application → domain
```

The domain layer has ZERO dependencies on outer layers.

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, or pnpm

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript compiler check
npm run format       # Format code with Prettier
npm run format:check # Check code formatting
```

## Development Guidelines

### Creating a New Feature

1. **Start with Domain**: Define entities, value objects, and repository interfaces in `src/domain/`
2. **Define Use Cases**: Create use case classes in `src/application/use-cases/`
3. **Implement Infrastructure**: Add repository implementations in `src/infrastructure/`
4. **Add Interface**: Create route handlers in `src/interfaces/http/`

### Example: Adding a New Entity

```typescript
// 1. Domain Entity (src/domain/entities/MyEntity.ts)
export class MyEntity {
  constructor(private readonly id: string, private name: string) {
    if (!name.trim()) throw new Error('Name is required');
  }
  // Business logic methods here
}

// 2. Repository Interface (src/domain/repositories/IMyEntityRepository.ts)
export interface IMyEntityRepository {
  findById(id: string): Promise<MyEntity | null>;
  save(entity: MyEntity): Promise<void>;
}

// 3. Use Case (src/application/use-cases/GetMyEntityUseCase.ts)
export class GetMyEntityUseCase {
  constructor(private readonly repository: IMyEntityRepository) {}
  
  async execute(id: string): Promise<MyEntityDTO> {
    const entity = await this.repository.findById(id);
    if (!entity) throw new Error('Not found');
    return this.toDTO(entity);
  }
}

// 4. Infrastructure (src/infrastructure/persistence/InMemoryMyEntityRepository.ts)
export class InMemoryMyEntityRepository implements IMyEntityRepository {
  private entities = new Map<string, MyEntity>();
  
  async findById(id: string): Promise<MyEntity | null> {
    return this.entities.get(id) || null;
  }
  
  async save(entity: MyEntity): Promise<void> {
    this.entities.set(entity.getId(), entity);
  }
}

// 5. Route Handler (src/interfaces/http/my-entity/route.ts)
export async function GET(request: Request) {
  const repository = new InMemoryMyEntityRepository();
  const useCase = new GetMyEntityUseCase(repository);
  const result = await useCase.execute(id);
  return Response.json(result);
}
```

## Architecture Validation

Before committing, ensure:

- [ ] Domain layer imports nothing from outer layers
- [ ] Application layer only imports from domain
- [ ] Infrastructure implements domain/application interfaces
- [ ] Interfaces layer only calls use cases
- [ ] No business logic in controllers
- [ ] No infrastructure details in use cases

## License

MIT

## Contributing

Contributions welcome! Please ensure all clean architecture rules are followed.
