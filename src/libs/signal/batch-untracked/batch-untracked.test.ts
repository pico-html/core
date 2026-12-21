import { effect, signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { batchUntracked } from './batch-untracked.private.ts';

describe('batchUntracked', () => {
  test('Returns the result of the callback', () => {
    expect(batchUntracked((): number => 5)).toBe(5);
  });

  test('Does not track signal reads inside the callback', () => {
    const input = signal(0);
    let runs: number = 0;

    const stop = effect((): void => {
      batchUntracked((): number => input());
      runs++;
    });

    expect(runs).toBe(1);

    input.set(1);

    expect(runs).toBe(1);

    stop();
  });

  test('Defers signal notifications until the callback ends', () => {
    const first = signal(0);
    const second = signal(0);
    let runs: number = 0;

    const stop = effect((): void => {
      first();
      second();
      runs++;
    });

    expect(runs).toBe(1);

    batchUntracked((): void => {
      first.set(1);
      second.set(1);
    });

    expect(runs).toBe(2);

    stop();
  });
});
