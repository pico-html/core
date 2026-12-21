import { signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { clsx } from './clsx.ts';

describe('clsx', () => {
  test('Joins truthy static class names', () => {
    expect(clsx({ a: true, b: false, c: true })()).toBe('a c');
  });

  test('Returns an empty string when no class is truthy', () => {
    expect(clsx({ a: false, b: false })()).toBe('');
  });

  test('Reads class names from signals and updates', () => {
    const active = signal(true);
    const classes = clsx({ a: true, active });

    expect(classes()).toBe('a active');

    active.set(false);

    expect(classes()).toBe('a');

    active.set(true);

    expect(classes()).toBe('a active');
  });

  test('Appends the remaining classes', () => {
    expect(clsx({ a: true }, 'extra')()).toBe('a extra');
  });

  test('Appends the remaining classes from a signal and updates', () => {
    const remaining = signal<string | undefined>('extra');
    const classes = clsx({ a: true }, remaining);

    expect(classes()).toBe('a extra');

    remaining.set(undefined);

    expect(classes()).toBe('a');
  });

  test('Does not append a separator for an empty remaining', () => {
    expect(clsx({ a: true }, '')()).toBe('a');
  });

  test('Returns the remaining classes when no class is truthy', () => {
    expect(clsx({ a: false }, 'extra')()).toBe('extra');
  });

  test('Returns an empty string when everything is empty', () => {
    expect(clsx({}, undefined)()).toBe('');
  });
});
