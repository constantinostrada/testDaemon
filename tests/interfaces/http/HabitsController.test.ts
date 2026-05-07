import { describe, it, expect, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { HabitsController } from '../../../src/interfaces/http/controllers/HabitsController';
import { Container } from '../../../src/infrastructure/di/Container';

describe('HabitsController.create', () => {
  let controller: HabitsController;

  beforeEach(() => {
    Container.reset();
    controller = new HabitsController();
  });

  it('returns 201 with the HabitDTO on success', async () => {
    const request = new NextRequest('http://localhost/api/habits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Read 30m',
        user_id: 'user-1',
        frequency: 'daily',
      }),
    });

    const response = await controller.create(request);
    expect(response.status).toBe(201);

    const body = await response.json();
    expect(body.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
    expect(body.name).toBe('Read 30m');
    expect(body.user_id).toBe('user-1');
    expect(body.frequency).toBe('daily');
    expect(typeof body.created_at).toBe('string');
  });

  it('returns 400 when JSON body is malformed', async () => {
    const request = new NextRequest('http://localhost/api/habits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: 'not-json',
    });

    const response = await controller.create(request);
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Invalid JSON body');
  });

  it('returns 400 when name is missing', async () => {
    const request = new NextRequest('http://localhost/api/habits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ user_id: 'user-1', frequency: 'daily' }),
    });

    const response = await controller.create(request);
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Validation failed');
    expect(Array.isArray(body.details)).toBe(true);
  });

  it('returns 400 when frequency is invalid', async () => {
    const request = new NextRequest('http://localhost/api/habits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Read',
        user_id: 'user-1',
        frequency: 'monthly',
      }),
    });

    const response = await controller.create(request);
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Validation failed');
  });

  it('returns 400 with code when domain validation fails (empty name after trim)', async () => {
    const request = new NextRequest('http://localhost/api/habits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: '   ',
        user_id: 'user-1',
        frequency: 'daily',
      }),
    });

    const response = await controller.create(request);
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.code).toBe('INVALID_HABIT_NAME');
    expect(typeof body.error).toBe('string');
  });

  it('returns 400 when body is not an object', async () => {
    const request = new NextRequest('http://localhost/api/habits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify('hello'),
    });

    const response = await controller.create(request);
    expect(response.status).toBe(400);
  });
});
