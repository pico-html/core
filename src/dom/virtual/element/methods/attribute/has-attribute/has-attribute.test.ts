import { describe, expect, test } from 'vitest';
import { hasAttribute } from './has-attribute.ts';

describe('hasAttribute', () => {
  test('Returns true when the attribute exists', () => {
    const element: Element = document.createElement('div');
    element.setAttribute('key', 'value');

    expect(hasAttribute(element, 'key')).toBe(true);
  });

  test('Returns true for an empty attribute', () => {
    const element: Element = document.createElement('div');
    element.setAttribute('key', '');

    expect(hasAttribute(element, 'key')).toBe(true);
  });

  test('Returns false when the attribute is missing', () => {
    const element: Element = document.createElement('div');

    expect(hasAttribute(element, 'key')).toBe(false);
  });
});
