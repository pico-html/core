import { describe, expect, test } from 'vitest';
import { WeakRefGroup } from './weak-ref-group.ts';

describe('WeakRefGroup', () => {
  test('dereferences all alive items in order', () => {
    const first: object = {};
    const second: symbol = Symbol('second');
    const group = new WeakRefGroup([first, second]);

    expect(group.deref()).toEqual([first, second]);
  });

  test('dereferences an empty group as an empty array', () => {
    expect(new WeakRefGroup([]).deref()).toEqual([]);
  });

  test('of creates a group from variadic items', () => {
    const first: object = {};
    const second: object = {};
    const group = WeakRefGroup.of(first, second);

    expect(group.deref()).toEqual([first, second]);
  });
});
