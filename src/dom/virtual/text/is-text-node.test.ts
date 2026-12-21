import { describe, expect, test } from 'vitest';
import { isTextNode } from './is-text-node.ts';

describe('isTextNode', () => {
  test('A Text is a text node', () => {
    expect(isTextNode(new Text())).toBe(true);
  });

  test('An Element is not a text node', () => {
    expect(isTextNode(document.createElement('div'))).toBe(false);
  });

  test('A Comment is not a text node', () => {
    expect(isTextNode(new Comment())).toBe(false);
  });
});
