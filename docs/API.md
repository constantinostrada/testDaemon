# API Documentation

## Base URL

```
http://localhost:3000/api
```

## Endpoints

### List Tasks

Get all tasks.

**Request:**
```http
GET /tasks
```

**Response:** `200 OK`
```json
{
  "tasks": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Complete project",
      "description": "Finish the clean architecture implementation",
      "status": "IN_PROGRESS",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "updatedAt": "2024-01-15T10:00:00.000Z"
    }
  ],
  "total": 1
}
```

---

### Get Task

Get a single task by ID.

**Request:**
```http
GET /tasks/{id}
```

**Response:** `200 OK`
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Complete project",
  "description": "Finish the clean architecture implementation",
  "status": "IN_PROGRESS",
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T10:00:00.000Z"
}
```

**Error Response:** `404 Not Found`
```json
{
  "error": "Task with id {id} not found"
}
```

---

### Create Task

Create a new task.

**Request:**
```http
POST /tasks
Content-Type: application/json

{
  "title": "New task",
  "description": "Task description"
}
```

**Response:** `201 Created`
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "New task",
  "description": "Task description",
  "status": "PENDING",
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T10:00:00.000Z"
}
```

**Validation Error:** `400 Bad Request`
```json
{
  "error": "Validation failed",
  "details": ["Title is required and must be a string"]
}
```

---

### Update Task

Update an existing task.

**Request:**
```http
PUT /tasks/{id}
Content-Type: application/json

{
  "title": "Updated title",
  "description": "Updated description",
  "status": "COMPLETED"
}
```

All fields are optional. Only provided fields will be updated.

**Response:** `200 OK`
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Updated title",
  "description": "Updated description",
  "status": "COMPLETED",
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T11:00:00.000Z"
}
```

**Business Rule Violation:** `422 Unprocessable Entity`
```json
{
  "error": "Cannot edit a completed task"
}
```

---

### Delete Task

Delete a task.

**Request:**
```http
DELETE /tasks/{id}
```

**Response:** `200 OK`
```json
{
  "message": "Task deleted successfully"
}
```

**Business Rule Violation:** `422 Unprocessable Entity`
```json
{
  "error": "Cannot delete a completed task - archive it instead"
}
```

---

## Status Values

Valid status values for tasks:

- `PENDING` - Task is not started
- `IN_PROGRESS` - Task is being worked on
- `COMPLETED` - Task is finished

## Business Rules

1. **Task titles** cannot be empty and must be ≤200 characters
2. **Task descriptions** must be ≤2000 characters
3. **Completed tasks** cannot be edited or deleted
4. **Completed tasks** cannot be reverted to pending status
5. Tasks can be moved from pending → in progress → completed

## Error Codes

- `400` - Bad Request (validation error)
- `404` - Not Found (resource doesn't exist)
- `422` - Unprocessable Entity (business rule violation)
- `500` - Internal Server Error

## Examples

### cURL Examples

**Create a task:**
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Task",
    "description": "Description here"
  }'
```

**List all tasks:**
```bash
curl http://localhost:3000/api/tasks
```

**Update a task:**
```bash
curl -X PUT http://localhost:3000/api/tasks/{id} \
  -H "Content-Type: application/json" \
  -d '{
    "status": "COMPLETED"
  }'
```

**Delete a task:**
```bash
curl -X DELETE http://localhost:3000/api/tasks/{id}
```
