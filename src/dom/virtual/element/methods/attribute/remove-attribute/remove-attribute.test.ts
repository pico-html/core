import { describe, expect, test } from 'vitest';
import { removeAttribute } from './remove-attribute.ts';

describe('removeAttribute', () => {
  test('Removes an existing attribute', () => {
    const element: Element = document.createElement('div');
    element.setAttribute('key', 'value');

    removeAttribute(element, 'key');

    expect(element.hasAttribute('key')).toBe(false);
  });

  test('Does nothing when the attribute is missing', () => {
    const element: Element = document.createElement('div');

    expect((): void => {
      removeAttribute(element, 'key');
    }).not.toThrow();
    expect(element.hasAttribute('key')).toBe(false);
  });
});
