import { describe, expect, test } from 'vitest';
import { WeakCallback } from './weak-callback.ts';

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
});
