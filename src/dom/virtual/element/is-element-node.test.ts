import { describe, expect, test } from 'vitest';
import { isElementNode } from './is-element-node.ts';

describe('isElementNode', () => {
  test('An Element is an element node', () => {
    expect(isElementNode(document.createElement('div'))).toBe(true);
  });

  test('A Text is not an element node', () => {
    expect(isElementNode(new Text())).toBe(false);
  });

  test('A Comment is not an element node', () => {
    expect(isElementNode(new Comment())).toBe(false);
  });

  test('A Document is not an element node', () => {
    expect(isElementNode(document)).toBe(false);
  });
});
