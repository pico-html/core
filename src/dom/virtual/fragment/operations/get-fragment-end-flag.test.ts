import { describe, expect, test } from 'vitest';
import { getFragmentEndFlag } from './get-fragment-end-flag.ts';

describe('getFragmentEndFlag', () => {
  test('Returns the fragment data suffixed with ":end"', () => {
    const fragment: Comment = new Comment('my-fragment');

    expect(getFragmentEndFlag(fragment)).toBe('my-fragment:end');
  });

  test('Works with the default fragment name', () => {
    const fragment: Comment = new Comment('frag:123');

    expect(getFragmentEndFlag(fragment)).toBe('frag:123:end');
  });
});
