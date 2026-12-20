import { describe, expect, test } from 'vitest';
import { getFirstChild } from '../../../node/node/properties/first-child/first-child.ts';
import { getLastChild } from '../../../node/node/properties/last-child/last-child.ts';
import { getNextSibling } from '../../../node/node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../node/node/properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../../../node/node/properties/previous-sibling/previous-sibling.ts';
import { attachShadow } from './attach-shadow.ts';

describe('attachShadow', () => {
  test('Attaches an open ShadowRoot to the element', () => {
    const element: Element = document.createElement('div');

    const shadowRoot: ShadowRoot = attachShadow(element, { mode: 'open' });

    expect(shadowRoot).toBeInstanceOf(ShadowRoot);
    expect(element.shadowRoot).toBe(shadowRoot);
  });

  test('Initializes the virtual node properties', () => {
    const element: Element = document.createElement('div');

    const shadowRoot: ShadowRoot = attachShadow(element, { mode: 'closed' });

    expect(getParentNode(shadowRoot)).toBe(null);
    expect(getFirstChild(shadowRoot)).toBe(null);
    expect(getLastChild(shadowRoot)).toBe(null);
    expect(getPreviousSibling(shadowRoot)).toBe(null);
    expect(getNextSibling(shadowRoot)).toBe(null);
  });
});
