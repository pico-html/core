import { signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { stringBooleanAttribute } from './string-boolean-attribute.ts';

describe('stringBooleanAttribute', () => {
  test('Maps true to "true" and false to "false"', () => {
    const input = signal(true);
    const output = stringBooleanAttribute(input);

    expect(output()).toBe('true');

    input.set(false);

    expect(output()).toBe('false');
  });
});
