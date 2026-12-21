import { signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { mapSignal } from './map-signal.ts';

describe('mapSignal', () => {
  test('Maps the current value of the input signal', () => {
    const input = signal(2);

    expect(mapSignal(input, (value: number): number => value * 2)()).toBe(4);
  });

  test('Re-evaluates when the input signal changes', () => {
    const input = signal(2);
    const output = mapSignal(input, (value: number): number => value * 2);

    input.set(5);

    expect(output()).toBe(10);
  });
});
