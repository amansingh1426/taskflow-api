import { describe, expect, it } from 'vitest';
import { assignmentSchema } from '../../src/validators/task';

describe('task assignment validation', () => {
  it('accepts a valid UUID', () => {
    expect(assignmentSchema.parse({ userId: '550e8400-e29b-41d4-a716-446655440000' }).userId).toBeTruthy();
  });
  it('rejects malformed IDs', () => {
    expect(() => assignmentSchema.parse({ userId: 'not-a-uuid' })).toThrow();
  });
});
