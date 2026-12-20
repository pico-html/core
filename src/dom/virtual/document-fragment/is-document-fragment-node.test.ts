import { describe, expect, test } from 'vitest';
import { isDocumentFragmentNode } from './is-document-fragment-node.ts';

describe('isDocumentFragmentNode', () => {
  test('A DocumentFragment is a document fragment node', () => {
    expect(isDocumentFragmentNode(new DocumentFragment())).toBe(true);
  });

  test('An Element is not a document fragment node', () => {
    expect(isDocumentFragmentNode(document.createElement('div'))).toBe(false);
  });

  test('The document is not a document fragment node', () => {
    expect(isDocumentFragmentNode(document)).toBe(false);
  });
});
