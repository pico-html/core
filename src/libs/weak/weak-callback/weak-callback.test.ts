import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { describe, expect, test } from 'vitest';
import { WeakCallback } from './weak-callback.ts';

async function forceGC(): Promise<void> {
  setFlagsFromString('--expose_gc');
  const gc: (options: { type: 'major'; execution: 'async' }) => Promise<void> =
    runInNewContext('gc');

  // ends the current job, so that the WeakRefs created in it are clearable
  await new Promise<void>((resolve) => setImmediate(resolve));

  await gc({ type: 'major', execution: 'async' });
  await gc({ type: 'major', execution: 'async' });
}

describe('WeakCallback', () => {
  test('call invokes the callback with the captured arguments', () => {
    const first: object = {};
    const second: object = {};
    let capturedArguments: readonly unknown[] | undefined = undefined;

    const callback = new WeakCallback(
      (...args: readonly object[]): void => {
        capturedArguments = args;
      },
      first,
      second,
    );

    expect(callback.call()).toBe(true);
    expect(capturedArguments).toEqual([first, second]);
  });

  test('fnc returns a stable function invoking the callback', () => {
    let calls: number = 0;

    const callback = new WeakCallback((): void => {
      calls++;
    });

    const fnc = callback.fnc;

    expect(callback.fnc).toBe(fnc);

    fnc();

    expect(calls).toBe(1);
  });

  test('call returns false without invoking the callback once the captured arguments have been garbage collected', async () => {
    let collectedRef: WeakRef<object> | undefined = undefined;
    let invocations: number = 0;

    function createCollectedArgument(): object {
      const collected: object = {};
      collectedRef = new WeakRef(collected);
      return collected;
    }

    const callback = new WeakCallback<[object]>((): void => {
      invocations++;
    }, createCollectedArgument());

    expect(callback.call()).toBe(true);
    expect(invocations).toBe(1);

    await forceGC();

    expect(collectedRef!.deref()).toBeUndefined();

    expect(callback.call()).toBe(false);
    expect(invocations).toBe(1);
  });
});
