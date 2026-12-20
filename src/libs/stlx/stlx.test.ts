import { signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { stlx } from './stlx.ts';

describe('stlx', () => {
  test('Builds a single declaration', () => {
    expect(stlx({ color: 'red' })()).toBe('color: red');
  });

  test('Joins multiple declarations with "; "', () => {
    expect(stlx({ color: 'red', display: 'block' })()).toBe('color: red; display: block');
  });

  test('Reads declarations from signals and updates', () => {
    const color = signal('red');
    const style = stlx({ color });

    expect(style()).toBe('color: red');

    color.set('blue');

    expect(style()).toBe('color: blue');
  });

  test('Appends the remaining declarations', () => {
    expect(stlx({ color: 'red' }, 'margin: 0')()).toBe('color: red; margin: 0');
  });

  test('Appends the remaining declarations from a signal and updates', () => {
    const remaining = signal<string | undefined>('margin: 0');
    const style = stlx({ color: 'red' }, remaining);

    expect(style()).toBe('color: red; margin: 0');

    remaining.set(undefined);

    expect(style()).toBe('color: red');
  });

  test('Does not append a separator for an empty remaining', () => {
    expect(stlx({ color: 'red' }, '')()).toBe('color: red');
  });

  test('Returns the remaining declarations when the input is empty', () => {
    expect(stlx({}, 'margin: 0')()).toBe('margin: 0');
  });

  test('Returns an empty string when everything is empty', () => {
    expect(stlx({})()).toBe('');
  });
});
