import { describe, expect, test } from 'vitest';
import { getAttribute } from './get-attribute.ts';

describe('getAttribute', () => {
  test('Returns the attribute value', () => {
    const element: Element = document.createElement('div');
    element.setAttribute('key', 'value');

    expect(getAttribute(element, 'key')).toBe('value');
  });

  test('Returns null when the attribute is missing', () => {
    const element: Element = document.createElement('div');

    expect(getAttribute(element, 'key')).toBe(null);
  });

  test('Returns an empty string for an empty attribute', () => {
    const element: Element = document.createElement('div');
    element.setAttribute('key', '');

    expect(getAttribute(element, 'key')).toBe('');
  });
});
