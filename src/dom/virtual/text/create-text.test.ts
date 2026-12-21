import { describe, expect, test } from 'vitest';
import { getFirstChild } from '../node/node/properties/first-child/first-child.ts';
import { getLastChild } from '../node/node/properties/last-child/last-child.ts';
import { getNextSibling } from '../node/node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../node/node/properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../node/node/properties/previous-sibling/previous-sibling.ts';
import { createText } from './create-text.ts';

describe('createText', () => {
  test('Creates a Text with the provided data', () => {
    const text: Text = createText('abc');

    expect(text).toBeInstanceOf(Text);
    expect(text.data).toBe('abc');
  });

  test('Creates a Text with an empty data when omitted', () => {
    const text: Text = createText();

    expect(text.data).toBe('');
  });

  test('Initializes the virtual node properties', () => {
    const text: Text = createText('abc');

    expect(getParentNode(text)).toBe(null);
    expect(getFirstChild(text)).toBe(null);
    expect(getLastChild(text)).toBe(null);
    expect(getPreviousSibling(text)).toBe(null);
    expect(getNextSibling(text)).toBe(null);
  });
});
