import { describe, expect, test } from 'vitest';
import { isDocumentNode } from './is-document-node.ts';

describe('isDocumentNode', () => {
  test('The document is a document node', () => {
    expect(isDocumentNode(document)).toBe(true);
  });

  test('An Element is not a document node', () => {
    expect(isDocumentNode(document.createElement('div'))).toBe(false);
  });

  test('A DocumentFragment is not a document node', () => {
    expect(isDocumentNode(new DocumentFragment())).toBe(false);
  });
});
