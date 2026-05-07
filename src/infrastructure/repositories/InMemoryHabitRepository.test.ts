import { describe, it, expect } from 'vitest';
import { InMemoryHabitRepository } from './InMemoryHabitRepository';
import { Habit } from '../../domain/entities/Habit';
import { HabitId } from '../../domain/value-objects/HabitId';
import { CheckIn } from '../../domain/value-objects/CheckIn';
import { HabitNotFoundError } from '../../domain/exceptions/HabitNotFoundError';
import { HabitDomainException } from '../../domain/exceptions/HabitDomainException';

const ID_A = '550e8400-e29b-41d4-a716-446655440000';
const ID_B = '550e8400-e29b-41d4-a716-446655440001';
const ID_C = '550e8400-e29b-41d4-a716-446655440002';
const ID_MISSING = '550e8400-e29b-41d4-a716-4466554400ff';

const makeHabit = (uuid: string, name = 'Read'): Habit =>
  new Habit(
    new HabitId(uuid),
    name,
    `${name} every day`,
    new Date('2026-01-01T00:00:00Z'),
    'user-1',
    'daily'
  );

describe('InMemoryHabitRepository', () => {
  describe('save + findById round-trip', () => {
    it('returns the same Habit that was saved', async () => {
      const repo = new InMemoryHabitRepository();
      const habit = makeHabit(ID_A);
      await repo.save(habit);

      const found = await repo.findById(new HabitId(ID_A));
      expect(found).not.toBeNull();
      expect(found!.id.value).toBe(ID_A);
      expect(found!.name).toBe('Read');
    });

    it('findById returns null when the id is unknown', async () => {
      const repo = new InMemoryHabitRepository();
      const found = await repo.findById(new HabitId(ID_MISSING));
      expect(found).toBeNull();
    });

    it('save overwrites the previous record for the same id', async () => {
      const repo = new InMemoryHabitRepository();
      await repo.save(makeHabit(ID_A, 'Read'));
      await repo.save(makeHabit(ID_A, 'Meditate'));

      const found = await repo.findById(new HabitId(ID_A));
      expect(found).not.toBeNull();
      expect(found!.name).toBe('Meditate');
    });
  });

  describe('findAll', () => {
    it('returns an empty array when no habits are stored', async () => {
      const repo = new InMemoryHabitRepository();
      const all = await repo.findAll();
      expect(all).toEqual([]);
    });

    it('returns all habits when 3 entries are stored', async () => {
      const repo = new InMemoryHabitRepository();
      await repo.save(makeHabit(ID_A, 'Read'));
      await repo.save(makeHabit(ID_B, 'Meditate'));
      await repo.save(makeHabit(ID_C, 'Run'));

      const all = await repo.findAll();
      expect(all.length).toBe(3);

      const names = all.map((h) => h.name).sort();
      expect(names).toEqual(['Meditate', 'Read', 'Run']);
    });
  });

  describe('delete', () => {
    it('removes the stored habit', async () => {
      const repo = new InMemoryHabitRepository();
      const id = new HabitId(ID_A);
      await repo.save(makeHabit(ID_A));

      await repo.delete(id);

      expect(await repo.findById(id)).toBeNull();
      expect(await repo.findAll()).toEqual([]);
    });

    it('is a no-op when deleting an unknown id', async () => {
      const repo = new InMemoryHabitRepository();
      await expect(repo.delete(new HabitId(ID_MISSING))).resolves.toBeUndefined();
    });
  });

  describe('recordCheckIn', () => {
    it('appends a CheckIn to the stored habit', async () => {
      const repo = new InMemoryHabitRepository();
      const id = new HabitId(ID_A);
      await repo.save(makeHabit(ID_A));

      const checkin = new CheckIn(new Date('2026-05-06T10:00:00Z'));
      await repo.recordCheckIn(id, checkin);

      const found = await repo.findById(id);
      expect(found).not.toBeNull();
      expect(found!.checkIns.length).toBe(1);
      const stored = found!.checkIns[0];
      expect(stored).toBeDefined();
      expect(stored!.equals(checkin)).toBe(true);
    });

    it('dedupes by UTC day when called twice for the same calendar day', async () => {
      const repo = new InMemoryHabitRepository();
      const id = new HabitId(ID_A);
      await repo.save(makeHabit(ID_A));

      const morning = new CheckIn(new Date('2026-05-06T08:00:00Z'));
      const evening = new CheckIn(new Date('2026-05-06T22:30:00Z'));
      await repo.recordCheckIn(id, morning);
      await repo.recordCheckIn(id, evening);

      const found = await repo.findById(id);
      expect(found).not.toBeNull();
      expect(found!.checkIns.length).toBe(1);
    });

    it('keeps separate CheckIns for different UTC days', async () => {
      const repo = new InMemoryHabitRepository();
      const id = new HabitId(ID_A);
      await repo.save(makeHabit(ID_A));

      await repo.recordCheckIn(id, new CheckIn(new Date('2026-05-05T10:00:00Z')));
      await repo.recordCheckIn(id, new CheckIn(new Date('2026-05-06T10:00:00Z')));

      const found = await repo.findById(id);
      expect(found).not.toBeNull();
      expect(found!.checkIns.length).toBe(2);
    });

    it('throws HabitNotFoundError when the habit id does not exist', async () => {
      const repo = new InMemoryHabitRepository();
      const checkin = new CheckIn(new Date('2026-05-06T10:00:00Z'));

      await expect(
        repo.recordCheckIn(new HabitId(ID_MISSING), checkin)
      ).rejects.toBeInstanceOf(HabitNotFoundError);
    });

    it('HabitNotFoundError is also a HabitDomainException (catchable as such)', async () => {
      const repo = new InMemoryHabitRepository();
      const checkin = new CheckIn(new Date('2026-05-06T10:00:00Z'));

      await expect(
        repo.recordCheckIn(new HabitId(ID_MISSING), checkin)
      ).rejects.toBeInstanceOf(HabitDomainException);
    });
  });
});
