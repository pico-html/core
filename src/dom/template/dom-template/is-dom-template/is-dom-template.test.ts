import { describe, expect, test } from 'vitest';
import { isDOMTemplate } from './is-dom-template.ts';

describe('isDOMTemplate', () => {
  test('A function is a DOMTemplate', () => {
    expect(isDOMTemplate((): Node => document.createElement('div'))).toBe(true);
  });

  test('Anything else is not a DOMTemplate', () => {
    expect(isDOMTemplate('<div></div>')).toBe(false);
    expect(isDOMTemplate(0)).toBe(false);
    expect(isDOMTemplate(undefined)).toBe(false);
    expect(isDOMTemplate(null)).toBe(false);
  });
});
