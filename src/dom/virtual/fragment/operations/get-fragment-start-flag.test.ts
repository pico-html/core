import { describe, expect, test } from 'vitest';
import { getFragmentStartFlag } from './get-fragment-start-flag.ts';

describe('getFragmentStartFlag', () => {
  test('Returns the fragment data suffixed with ":start"', () => {
    const fragment: Comment = new Comment('my-fragment');

    expect(getFragmentStartFlag(fragment)).toBe('my-fragment:start');
  });

  test('Works with the default fragment name', () => {
    const fragment: Comment = new Comment('frag:123');

    expect(getFragmentStartFlag(fragment)).toBe('frag:123:start');
  });
});
