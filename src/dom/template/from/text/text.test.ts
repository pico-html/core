import { signal } from '@xstd/signal';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { describe, expect, test } from 'vitest';
import { text } from './text.ts';

async function forceGC(): Promise<void> {
  setFlagsFromString('--expose_gc');
  const gc: (options: { type: 'major'; execution: 'async' }) => Promise<void> =
    runInNewContext('gc');

  // ends the current job, so that the WeakRefs created in it are clearable
  await new Promise<void>((resolve) => setImmediate(resolve));

  await gc({ type: 'major', execution: 'async' });
  await gc({ type: 'major', execution: 'async' });
}

describe('text', () => {
  test('Generates a text node from the template string', () => {
    const node: Node = text`hello`;

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('hello');
  });

  test('Merges the dynamic primitive values into the text', () => {
    const word: string = 'world';

    const node: Node = text`hello ${word}!`;

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('hello world!');
  });

  test('Generates a fragment containing the dynamic nodes', () => {
    const element: HTMLElement = document.createElement('b');

    const node: Node = text`<b/> => ${element}`;

    expect(node).toBeInstanceOf(DocumentFragment);

    const fragment: DocumentFragment = node as DocumentFragment;

    expect(fragment.childNodes.length).toBe(2);
    expect(fragment.childNodes[0]).toBeInstanceOf(Text);
    expect((fragment.childNodes[0] as Text).data).toBe('<b/> => ');
    expect(fragment.childNodes[1]).toBe(element);
  });

  test('Collects the reactive text node once it is no longer referenced', async () => {
    const value = signal('a');

    const createNode: () => WeakRef<Text> = () => {
      return new WeakRef(text`${value}` as Text);
    };

    const ref: WeakRef<Text> = createNode();

    await forceGC();

    // nothing retains the node: neither the signal nor the template internals
    expect(ref.deref()).toBeUndefined();

    value.set('b'); // must not throw: the effect stopped with the node
  });
});
