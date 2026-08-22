import { describe, expect, it } from 'vitest';
import { getOffset, makePagination } from '../../src/utils/pagination';

describe('pagination helper', () => {
  it('calculates offsets correctly', () => {
    expect(getOffset(1, 20)).toBe(0);
    expect(getOffset(3, 20)).toBe(40);
  });
  it('builds the required pagination shape', () => {
    expect(makePagination(42, 2, 20)).toEqual({ total: 42, page: 2, limit: 20 });
  });
});
