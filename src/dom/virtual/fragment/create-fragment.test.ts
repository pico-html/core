import { describe, expect, test } from 'vitest';
import { getFirstChild } from '../node/node/properties/first-child/first-child.ts';
import { getLastChild } from '../node/node/properties/last-child/last-child.ts';
import { getNextSibling } from '../node/node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../node/node/properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../node/node/properties/previous-sibling/previous-sibling.ts';
import { createFragment } from './create-fragment.ts';
import { isFragmentNode } from './is-fragment-node.ts';

describe('createFragment', () => {
  test('Creates a Fragment with the provided name', () => {
    const fragment: ReturnType<typeof createFragment> = createFragment('my-fragment');

    expect(isFragmentNode(fragment)).toBe(true);
    expect(fragment.data).toBe('my-fragment');
  });

  test('Creates a Fragment with a default "frag:" name when omitted', () => {
    const fragment: ReturnType<typeof createFragment> = createFragment();

    expect(fragment.data).toMatch(/^frag:/);
  });

  test('Generates a unique default name', () => {
    const fragmentA: ReturnType<typeof createFragment> = createFragment();
    const fragmentB: ReturnType<typeof createFragment> = createFragment();

    expect(fragmentA.data).not.toBe(fragmentB.data);
  });

  test('Initializes the virtual node properties', () => {
    const fragment: ReturnType<typeof createFragment> = createFragment('my-fragment');

    expect(getParentNode(fragment)).toBe(null);
    expect(getFirstChild(fragment)).toBe(null);
    expect(getLastChild(fragment)).toBe(null);
    expect(getPreviousSibling(fragment)).toBe(null);
    expect(getNextSibling(fragment)).toBe(null);
  });
});
