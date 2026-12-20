import { describe, expect, test } from 'vitest';
import { getFirstChild } from '../node/node/properties/first-child/first-child.ts';
import { getLastChild } from '../node/node/properties/last-child/last-child.ts';
import { getNextSibling } from '../node/node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../node/node/properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../node/node/properties/previous-sibling/previous-sibling.ts';
import { createDocumentFragment } from './create-document-fragment.ts';

describe('createDocumentFragment', () => {
  test('Creates a DocumentFragment', () => {
    const documentFragment: DocumentFragment = createDocumentFragment();

    expect(documentFragment).toBeInstanceOf(DocumentFragment);
  });

  test('Initializes the virtual node properties', () => {
    const documentFragment: DocumentFragment = createDocumentFragment();

    expect(getParentNode(documentFragment)).toBe(null);
    expect(getFirstChild(documentFragment)).toBe(null);
    expect(getLastChild(documentFragment)).toBe(null);
    expect(getPreviousSibling(documentFragment)).toBe(null);
    expect(getNextSibling(documentFragment)).toBe(null);
  });
});
