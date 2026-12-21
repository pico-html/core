import { isSignal, signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { signalOrValueToSignal } from './signal-or-value.ts';

describe('signalOrValueToSignal', () => {
  test('Returns the input when it is already a Signal', () => {
    const input = signal(5);

    expect(signalOrValueToSignal(input)).toBe(input);
  });

  test('Wraps a plain value into a new Signal', () => {
    const output = signalOrValueToSignal(5);

    expect(isSignal(output)).toBe(true);
    expect(output()).toBe(5);
  });
});
