import type { UndoFunction } from '@xstd/undo-function';
import { describe, expect, test } from 'vitest';
import { appendChild } from '../../../methods/append-child/append-child.ts';
import { removeChild } from '../../../methods/remove-child/remove-child.ts';
import { onConnected } from './on-connected.ts';

describe('onConnected', () => {
  test('Invokes the callback when the node is connected', () => {
    const element: HTMLElement = document.createElement('div');
    let connectedNode: Node | undefined = undefined;

    onConnected(element, (node: HTMLElement): void => {
      connectedNode = node;
    });

    appendChild(document.body, element);

    expect(connectedNode).toBe(element);
  });

  test('Does not invoke the callback while the node is disconnected', () => {
    const element: HTMLElement = document.createElement('div');
    let calls: number = 0;

    onConnected(element, (): void => {
      calls++;
    });

    expect(calls).toBe(0);
  });

  test('Invokes the undo function when the node is disconnected', () => {
    const element: HTMLElement = document.createElement('div');
    appendChild(document.body, element);
    let undos: number = 0;

    onConnected(element, (): UndoFunction => (): void => {
      undos++;
    });

    removeChild(document.body, element);

    expect(undos).toBe(1);
  });

  test('Re-invokes the callback when the node is re-connected', () => {
    const element: HTMLElement = document.createElement('div');
    appendChild(document.body, element);
    let calls: number = 0;

    onConnected(element, (): UndoFunction => {
      calls++;
      return (): void => {};
    });

    removeChild(document.body, element);
    appendChild(document.body, element);

    expect(calls).toBe(2);
  });

  test('Does not prevent the node from being garbage collected', async () => {
    const createElementWithRegistration = (): WeakRef<HTMLElement> => {
      const element: HTMLElement = document.createElement('div');

      onConnected(element, (): void => {});

      return new WeakRef(element);
    };

    const ref: WeakRef<HTMLElement> = createElementWithRegistration();

    await forceGC();

    expect(ref.deref()).toBeUndefined();
  });

  async function forceGC(): Promise<void> {
    const { setFlagsFromString } = await import('node:v8');
    const { runInNewContext } = await import('node:vm');

    setFlagsFromString('--expose_gc');
    const gc: (options: { type: 'major'; execution: 'async' }) => Promise<void> =
      runInNewContext('gc');

    // ends the current job, so that the WeakRefs created in it are clearable
    await new Promise<void>((resolve) => setImmediate(resolve));

    await gc({ type: 'major', execution: 'async' });
    await gc({ type: 'major', execution: 'async' });
  }
});
