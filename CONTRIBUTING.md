# Contributing to testDaemon

Thank you for your interest in contributing! This project follows Clean Architecture principles strictly.

## Development Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env`
4. Run development server: `npm run dev`

## Architecture Rules

Before contributing, please read the following architecture documentation:

- `CLAUDE.md` - Global architecture contract
- `src/domain/CLAUDE.md` - Domain layer rules
- `src/application/CLAUDE.md` - Application layer rules
- `src/infrastructure/CLAUDE.md` - Infrastructure layer rules
- `src/interfaces/CLAUDE.md` - Interfaces layer rules

## The Golden Rule

**Dependencies ONLY point inward:**

```
interfaces → application → domain
infrastructure → application → domain
```

The domain layer has ZERO dependencies on outer layers.

## Adding a New Feature

### 1. Start with Domain

Ask yourself: "What are the business rules?"

```typescript
// src/domain/entities/YourEntity.ts
export class YourEntity {
  constructor(/* ... */) {
    this.validateBusinessRules();
  }
  
  // Business logic methods here
}
```

### 2. Define Repository Interface (if needed)

```typescript
// src/domain/repositories/IYourRepository.ts
export interface IYourRepository {
  findById(id: string): Promise<YourEntity | null>;
  save(entity: YourEntity): Promise<void>;
}
```

### 3. Create Use Case

```typescript
// src/application/use-cases/DoSomethingUseCase.ts
export class DoSomethingUseCase {
  constructor(private readonly repository: IYourRepository) {}
  
  async execute(dto: InputDTO): Promise<OutputDTO> {
    // Orchestrate domain objects
  }
}
```

### 4. Implement Infrastructure

```typescript
// src/infrastructure/persistence/YourRepository.ts
export class YourRepository implements IYourRepository {
  // Implement data access
}
```

### 5. Add Interface/Controller

```typescript
// src/interfaces/http/controllers/YourController.ts
export class YourController {
  async handleRequest(request: Request): Promise<Response> {
    // Validate input
    // Call use case
    // Format response
  }
}
```

## Code Style

- Use TypeScript strict mode
- No `any` types (use `unknown` if necessary)
- Explicit return types on functions
- No console.log in domain/application layers
- Prefer composition over inheritance
- Keep functions small and focused

## Testing Guidelines

- Unit test domain entities and value objects
- Test use cases with mocked repositories
- Integration test infrastructure implementations
- E2E test API endpoints

## Pull Request Process

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes following architecture rules
3. Run linting: `npm run lint`
4. Run type checking: `npm run type-check`
5. Format code: `npm run format`
6. Commit with clear messages
7. Push and create a Pull Request

## Architecture Violations

Common mistakes to avoid:

❌ Importing infrastructure into domain
❌ Business logic in controllers
❌ Controllers calling repositories directly
❌ Use cases knowing about HTTP or databases
❌ Domain entities with ORM decorators

✅ Domain is pure business logic
✅ Use cases orchestrate domain objects
✅ Infrastructure implements interfaces
✅ Controllers are thin orchestrators

## Questions?

If you're unsure about where something belongs, ask! It's better to discuss architecture before writing code.

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.
