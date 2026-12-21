import { describe, expect, test } from 'vitest';
import { getFirstChild } from '../node/node/properties/first-child/first-child.ts';
import { getLastChild } from '../node/node/properties/last-child/last-child.ts';
import { getNextSibling } from '../node/node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../node/node/properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../node/node/properties/previous-sibling/previous-sibling.ts';
import { createComment } from './create-comment.ts';

describe('createComment', () => {
  test('Creates a Comment with the provided data', () => {
    const comment: Comment = createComment('abc');

    expect(comment).toBeInstanceOf(Comment);
    expect(comment.data).toBe('abc');
  });

  test('Creates a Comment with an empty data when omitted', () => {
    const comment: Comment = createComment();

    expect(comment.data).toBe('');
  });

  test('Initializes the virtual node properties', () => {
    const comment: Comment = createComment('abc');

    expect(getParentNode(comment)).toBe(null);
    expect(getFirstChild(comment)).toBe(null);
    expect(getLastChild(comment)).toBe(null);
    expect(getPreviousSibling(comment)).toBe(null);
    expect(getNextSibling(comment)).toBe(null);
  });
});
