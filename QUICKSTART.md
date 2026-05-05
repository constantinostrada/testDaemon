# Quick Start Guide

Get up and running with testDaemon in minutes.

## Prerequisites

- Node.js 18 or higher
- npm, yarn, or pnpm

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

## Run the Application

```bash
# Start development server
npm run dev

# Open browser to http://localhost:3000
```

## Test the API

### Create a Task

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Task",
    "description": "Learning Clean Architecture"
  }'
```

Response:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "My First Task",
  "description": "Learning Clean Architecture",
  "status": "PENDING",
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T10:00:00.000Z"
}
```

### List All Tasks

```bash
curl http://localhost:3000/api/tasks
```

### Get a Specific Task

```bash
curl http://localhost:3000/api/tasks/550e8400-e29b-41d4-a716-446655440000
```

### Update a Task

```bash
curl -X PUT http://localhost:3000/api/tasks/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "IN_PROGRESS"
  }'
```

### Delete a Task

```bash
curl -X DELETE http://localhost:3000/api/tasks/550e8400-e29b-41d4-a716-446655440000
```

## Project Commands

```bash
# Development
npm run dev              # Start dev server with hot reload
npm run build            # Build for production
npm run start            # Start production server

# Code Quality
npm run lint             # Run ESLint
npm run type-check       # Run TypeScript compiler
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting
```

## Explore the Code

### 1. Domain Layer (Business Logic)

Look at the Task entity:
```
src/domain/entities/Task.ts
```

This is where business rules live:
- Title validation
- Status transitions
- Business invariants

### 2. Application Layer (Use Cases)

Check out a use case:
```
src/application/use-cases/CreateTaskUseCase.ts
```

Use cases orchestrate domain objects:
- Create entities
- Validate business rules
- Call repositories
- Return DTOs

### 3. Infrastructure Layer (I/O)

See the repository implementation:
```
src/infrastructure/persistence/InMemoryTaskRepository.ts
```

Infrastructure implements interfaces from domain:
- Data access
- External APIs
- File system
- Caching

### 4. Interfaces Layer (Entry Points)

Check the controller:
```
src/interfaces/http/controllers/TasksController.ts
```

Controllers are thin adapters:
- Validate input
- Call use cases
- Format responses

## Understanding Clean Architecture

### The Dependency Rule

```
┌─────────────────────────────────────┐
│         Interfaces Layer            │  ← Controllers, Routes
│       (HTTP, CLI, GraphQL)          │
├─────────────────────────────────────┤
│      Infrastructure Layer           │  ← DB, APIs, External
│   (Repositories, Clients)           │
├─────────────────────────────────────┤
│       Application Layer             │  ← Use Cases, DTOs
│      (Business Workflows)           │
├─────────────────────────────────────┤
│         Domain Layer                │  ← Entities, Business Logic
│       (Business Rules)              │     ZERO DEPENDENCIES
└─────────────────────────────────────┘
```

**Key Principle**: Dependencies flow inward. Inner layers don't know about outer layers.

### Request Flow Example

When you create a task:

1. **HTTP Request** → `POST /api/tasks`
2. **Route Handler** → `app/api/tasks/route.ts`
3. **Controller** → `TasksController.create()`
4. **Use Case** → `CreateTaskUseCase.execute()`
5. **Domain Entity** → `Task.create()`
6. **Repository** → `ITaskRepository.save()`
7. **Implementation** → `InMemoryTaskRepository.save()`
8. **Response** ← Back through the layers

## Next Steps

1. **Read the Documentation**
   - [README.md](./README.md) - Project overview
   - [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) - Architecture deep dive
   - [docs/API.md](./docs/API.md) - API reference
   - [docs/EXAMPLES.md](./docs/EXAMPLES.md) - Code examples

2. **Study the Code**
   - Read `CLAUDE.md` files in each layer
   - Understand the Task entity
   - Follow a request through all layers
   - See how dependencies are injected

3. **Make Changes**
   - Add a new field to Task
   - Create a new use case
   - Implement a new repository
   - Add a new endpoint

4. **Build Your Feature**
   - Follow [CONTRIBUTING.md](./CONTRIBUTING.md)
   - Start with domain
   - Add use cases
   - Implement infrastructure
   - Expose via interfaces

## Common Tasks

### Add a New Entity Field

1. Update domain entity
2. Update DTOs
3. Update repository implementation
4. Update API documentation

### Create a New Use Case

1. Define DTO in `application/dtos/`
2. Create use case in `application/use-cases/`
3. Add to DI container
4. Create controller method
5. Add route handler

### Change Repository Implementation

1. Create new implementation in `infrastructure/`
2. Update `Container.ts` to use new implementation
3. No changes needed in domain or application!

## Troubleshooting

### TypeScript Errors

```bash
npm run type-check
```

### Linting Issues

```bash
npm run lint
npm run format
```

### Port Already in Use

```bash
# Change port in .env or use:
PORT=3001 npm run dev
```

## Learning Resources

- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Domain-Driven Design](https://martinfowler.com/tags/domain%20driven%20design.html)
- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## Get Help

- Read `CLAUDE.md` files for layer-specific rules
- Check `architecture.json` for dependency rules
- Review `docs/EXAMPLES.md` for code patterns
- See `PROJECT_STRUCTURE.md` for file organization

Happy coding! 🚀
