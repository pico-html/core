import { signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { weakEffect } from './weak-effect.ts';

describe('weakEffect', () => {
  test('Runs the callback with the captured arguments', () => {
    const container: object = {};
    let capturedArgument: object | undefined = undefined;

    const stop = weakEffect((argument: object): void => {
      capturedArgument = argument;
    }, container);

    expect(capturedArgument).toBe(container);

    stop();
  });

  test('Re-runs when a signal read in the callback changes', () => {
    const counter = signal(0);
    let runs: number = 0;

    const stop = weakEffect((): void => {
      counter();
      runs++;
    });

    expect(runs).toBe(1);

    counter.set(1);

    expect(runs).toBe(2);

    stop();
  });

  test('Runs the cleanup returned by the previous run before re-running', () => {
    const counter = signal(0);
    const cleanups: number[] = [];

    const stop = weakEffect((): (() => void) => {
      counter();
      return (): void => {
        cleanups.push(1);
      };
    });

    expect(cleanups).toEqual([]);

    counter.set(1);

    expect(cleanups).toEqual([1]);

    stop();

    expect(cleanups).toEqual([1, 1]);
  });

  test('Stops observing signals once stopped', () => {
    const counter = signal(0);
    let runs: number = 0;

    const stop = weakEffect((): void => {
      counter();
      runs++;
    });

    expect(runs).toBe(1);

    stop();

    counter.set(1);

    expect(runs).toBe(1);
  });
});
