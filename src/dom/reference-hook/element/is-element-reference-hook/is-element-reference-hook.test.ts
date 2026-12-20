import { describe, expect, test } from 'vitest';
import { isElementReferenceHook } from './is-element-reference-hook.ts';

describe('isElementReferenceHook', () => {
  test('Returns true for a function', () => {
    expect(isElementReferenceHook((): void => undefined)).toBe(true);
  });

  test('Returns true for any function, even if not a valid hook', () => {
    expect(isElementReferenceHook((): string => 'not-a-hook')).toBe(true);
  });

  test('Returns false for non-function values', () => {
    expect(isElementReferenceHook(undefined)).toBe(false);
    expect(isElementReferenceHook(null)).toBe(false);
    expect(isElementReferenceHook(0)).toBe(false);
    expect(isElementReferenceHook('hook')).toBe(false);
    expect(isElementReferenceHook({})).toBe(false);
    expect(isElementReferenceHook([])).toBe(false);
  });
});
