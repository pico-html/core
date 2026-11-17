import { describe, expect, it } from 'vitest';
import { add } from './add.ts';

describe('InjectionContext', () => {
  it('should return correct result', () => {
    expect(add(1, 2)).toBe(3);
  });
});
