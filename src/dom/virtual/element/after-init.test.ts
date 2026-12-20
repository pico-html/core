import { describe, expect, test } from 'vitest';
import { afterInit } from './after-init.ts';

describe('afterInit', () => {
  test('Calls the callback in a microtask', async () => {
    let called: boolean = false;

    afterInit((): void => {
      called = true;
    });

    expect(called).toBe(false);

    await new Promise<void>((resolve) => queueMicrotask(resolve));

    expect(called).toBe(true);
  });
});
