import { signal } from '@xstd/signal';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { describe, expect, test, vi } from 'vitest';
import { WeakRefGroup } from '../weak-ref-group/weak-ref-group.ts';
import { weakEffect } from './weak-effect.ts';

async function forceGC(): Promise<void> {
  setFlagsFromString('--expose_gc');
  const gc: (options: { type: 'major'; execution: 'async' }) => Promise<void> =
    runInNewContext('gc');

  // ends the current job, so that the WeakRefs created in it are clearable
  await new Promise<void>((resolve) => setImmediate(resolve));

  await gc({ type: 'major', execution: 'async' });
  await gc({ type: 'major', execution: 'async' });
}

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

  test('Stops itself when the captured arguments are garbage collected', async () => {
    const counter = signal(0);
    let runs: number = 0;
    let collectedRef: WeakRef<object> | undefined = undefined;

    function createCollectedArgument(): object {
      const collected: object = {};
      collectedRef = new WeakRef(collected);
      return collected;
    }

    const stop: () => void = weakEffect<[object]>((): void => {
      counter();
      runs++;
    }, createCollectedArgument());

    expect(runs).toBe(1);

    await forceGC();

    expect(collectedRef!.deref()).toBeUndefined();

    counter.set(1);

    // the effect detected the collected arguments and stopped itself
    expect(runs).toBe(1);

    counter.set(2);

    expect(runs).toBe(1);

    stop();

    counter.set(3);

    expect(runs).toBe(1);
  });

  test('Stops immediately when the captured arguments are collected before the first run', () => {
    const counter = signal(0);
    let runs: number = 0;

    const derefSpy = vi.spyOn(WeakRefGroup.prototype, 'deref').mockReturnValue(undefined);

    try {
      const stop: () => void = weakEffect<[object]>((): void => {
        counter();
        runs++;
      }, {});

      // the effect detected the collected arguments during its first run
      expect(runs).toBe(0);

      counter.set(1);

      // the effect stopped: no re-run
      expect(runs).toBe(0);

      stop();

      counter.set(2);

      expect(runs).toBe(0);
    } finally {
      derefSpy.mockRestore();
    }
  });
});
