import { signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { booleanAttribute } from './boolean-attribute.ts';

describe('booleanAttribute', () => {
  test('Maps true to "true" and false to "false"', () => {
    const input = signal(true);
    const output = booleanAttribute(input);

    expect(output()).toBe('true');

    input.set(false);

    expect(output()).toBe('false');
  });
});
