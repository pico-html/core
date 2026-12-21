import { describe, expect, test } from 'vitest';
import { getFirstChild } from '../node/node/properties/first-child/first-child.ts';
import { getLastChild } from '../node/node/properties/last-child/last-child.ts';
import { getNextSibling } from '../node/node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../node/node/properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../node/node/properties/previous-sibling/previous-sibling.ts';
import { createElementNS } from './create-element-ns.ts';

describe('createElementNS', () => {
  test('Creates an SVG element with the provided namespace', () => {
    const element: Element = createElementNS('http://www.w3.org/2000/svg', 'svg');

    expect(element).toBeInstanceOf(Element);
    expect(element.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(element.localName).toBe('svg');
  });

  test('Creates an element with a null namespace', () => {
    const element: Element = createElementNS(null, 'custom');

    expect(element.namespaceURI).toBe(null);
    expect(element.localName).toBe('custom');
  });

  test('Initializes the virtual node properties', () => {
    const element: Element = createElementNS('http://www.w3.org/2000/svg', 'svg');

    expect(getParentNode(element)).toBe(null);
    expect(getFirstChild(element)).toBe(null);
    expect(getLastChild(element)).toBe(null);
    expect(getPreviousSibling(element)).toBe(null);
    expect(getNextSibling(element)).toBe(null);
  });
});
