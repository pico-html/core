import { effect, effectScope, signal } from '@xstd/signal';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { describe, expect, test } from 'vitest';
import { weakEffect } from '../../../../../libs/weak/weak-effect/weak-effect.ts';
import { Fragment } from '../../../../virtual/fragment/fragment.ts';
import { removeChild } from '../../../../virtual/node/node/methods/remove-child/remove-child.ts';
import { getFirstChild } from '../../../../virtual/node/node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../../virtual/node/node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../../virtual/node/node/properties/parent-node/parent-node.ts';
import { $for, type PicoForLoopTemplateContext } from './$for.ts';

async function forceGC(): Promise<void> {
  setFlagsFromString('--expose_gc');
  const gc: (options: { type: 'major'; execution: 'async' }) => Promise<void> =
    runInNewContext('gc');

  // ends the current job, so that the WeakRefs created in it are clearable
  await new Promise<void>((resolve) => setImmediate(resolve));

  await gc({ type: 'major', execution: 'async' });
  await gc({ type: 'major', execution: 'async' });
}

function listChildNodes(node: Node): Node[] {
  const children: Node[] = [];

  let child: Node | null = getFirstChild(node);
  while (child !== null) {
    children.push(child);
    child = getNextSibling(child);
  }

  return children;
}

function itemNames(container: Node): string[] {
  return listChildNodes(container).map((node: Node): string => {
    return (node as HTMLElement).getAttribute('data-item')!;
  });
}

function createItemTemplate(): (item: string, ctx: PicoForLoopTemplateContext) => Node {
  return (item: string, { index }: PicoForLoopTemplateContext): Node => {
    const span: HTMLSpanElement = document.createElement('span');
    span.setAttribute('data-item', item);

    const text: Text = document.createTextNode('');
    // the reactive binding follows the weak pattern: it does not retain the node
    weakEffect((textNode: Text): void => {
      textNode.data = `${item}:${index()}`;
    }, text);
    span.appendChild(text);

    return span;
  };
}

describe('$for', () => {
  test('Returns a unique fragment container', () => {
    const container: Fragment = $for(signal(['a']), createItemTemplate());

    expect(container).toBeInstanceOf(Fragment);
    expect(container.data).toMatch(/^for:/);
  });

  test('Renders one node per item in order', () => {
    const items = signal(['a', 'b', 'c']);

    const container: Fragment = $for(items, createItemTemplate());

    const children: readonly Node[] = listChildNodes(container);

    expect(children.length).toBe(3);
    expect(itemNames(container)).toEqual(['a', 'b', 'c']);
    expect((children[0] as HTMLElement).textContent).toBe('a:0');
    expect((children[2] as HTMLElement).textContent).toBe('c:2');
  });

  test('Recycles the entries and updates their index when reordering', () => {
    const items = signal(['a', 'b']);

    const container: Fragment = $for(items, createItemTemplate());

    const [nodeA, nodeB]: readonly Node[] = listChildNodes(container);

    items.set(['b', 'a']);

    const children: readonly Node[] = listChildNodes(container);

    expect(children).toEqual([nodeB, nodeA]);
    expect(nodeB.textContent).toBe('b:0');
    expect(nodeA.textContent).toBe('a:1');
  });

  test('Detaches the nodes of removed items', () => {
    const items = signal(['a', 'b']);

    const container: Fragment = $for(items, createItemTemplate());

    const [, nodeB]: readonly Node[] = listChildNodes(container);

    items.set(['a']);

    expect(itemNames(container)).toEqual(['a']);
    expect(getParentNode(nodeB)).toBe(null);
  });

  test('Creates one entry per item for duplicate track values', () => {
    const items = signal(['a', 'a']);

    const container: Fragment = $for(items, createItemTemplate());

    expect(listChildNodes(container).length).toBe(2);

    items.set(['a']);

    expect(listChildNodes(container).length).toBe(1);

    items.set(['a', 'a', 'a']);

    expect(listChildNodes(container).length).toBe(3);
  });

  test('Tracks the items with the provided track function', () => {
    interface Item {
      readonly id: number;
      readonly name: string;
    }

    const items = signal<Iterable<Item>>([{ id: 1, name: 'first' }]);

    const container: Fragment = $for<Item>(
      items,
      (item: Item): Node => {
        const div: HTMLDivElement = document.createElement('div');
        div.setAttribute('data-item', item.name);
        return div;
      },
      { track: (item: Item): unknown => item.id },
    );

    const node: Node = listChildNodes(container)[0];

    items.set([{ id: 1, name: 'renamed' }]);

    // the entry is recycled: the same node instance is kept
    expect(listChildNodes(container)).toEqual([node]);
  });

  test('Wraps document fragment item templates into a per-item fragment', () => {
    const items = signal(['a']);

    const container: Fragment = $for(items, (item: string): Node => {
      const fragment: DocumentFragment = document.createDocumentFragment();
      fragment.appendChild(document.createTextNode(`${item}-1`));
      fragment.appendChild(document.createElement('b'));
      return fragment;
    });

    const children: readonly Node[] = listChildNodes(container);

    expect(children.length).toBe(1);
    expect(children[0]).toBeInstanceOf(Fragment);
    expect(listChildNodes(children[0]).length).toBe(2);

    items.set(['a', 'b']);

    expect(listChildNodes(container).length).toBe(2);
  });

  test('Skips the removal of externally detached nodes', () => {
    const items = signal(['a', 'b']);

    const container: Fragment = $for(items, createItemTemplate());

    const [, nodeB]: readonly Node[] = listChildNodes(container);

    removeChild(container, nodeB);

    items.set(['a']);

    // no error thrown for the already detached node
    expect(itemNames(container)).toEqual(['a']);
  });

  test('Handles entries whose node has been garbage collected', async () => {
    const items = signal(['a', 'b']);

    const container: Fragment = $for(items, createItemTemplate());

    const nodeBRef: WeakRef<Node> = ((): WeakRef<Node> => {
      return new WeakRef(listChildNodes(container)[1]);
    })();

    removeChild(container, nodeBRef.deref()!);

    await forceGC();

    expect(nodeBRef.deref()).toBeUndefined();

    items.set(['a']);

    // no error thrown for the collected node
    expect(itemNames(container)).toEqual(['a']);
  });

  test('Skips the re-insertion of a recycled entry whose node has been garbage collected', async () => {
    const items = signal(['a', 'b']);

    const container: Fragment = $for(items, createItemTemplate());

    const nodeBRef: WeakRef<Node> = new WeakRef(listChildNodes(container)[1]);

    removeChild(container, nodeBRef.deref()!);

    await forceGC();

    expect(nodeBRef.deref()).toBeUndefined();

    items.set(['a', 'b']);

    // 'b' is recycled but its node is gone: only 'a' remains rendered
    expect(itemNames(container)).toEqual(['a']);
  });

  test('Cleans up the entry effects when the entries are removed', () => {
    const tick = signal(0);
    const items = signal(['a']);

    const container: Fragment = $for(
      items,
      (item: string, { index }: PicoForLoopTemplateContext): Node => {
        const span: HTMLSpanElement = document.createElement('span');
        effect((): void => {
          span.textContent = `${item}:${index()}:${tick()}`;
        });
        return span;
      },
    );

    const node: Node = listChildNodes(container)[0];

    tick.set(1);

    expect(node.textContent).toBe('a:0:1');

    items.set([]);

    tick.set(2);

    // the entry effect scope stopped with the removed entry
    expect(node.textContent).toBe('a:0:1');
  });

  test('Does not clean up the entries on simple re-renders', async () => {
    const tick = signal(0);
    const items = signal(['a']);

    const container: Fragment = $for(
      items,
      (item: string, { index }: PicoForLoopTemplateContext): Node => {
        const span: HTMLSpanElement = document.createElement('span');
        effect((): void => {
          span.textContent = `${item}:${index()}:${tick()}`;
        });
        return span;
      },
    );

    const node: Node = listChildNodes(container)[0];

    tick.set(1);

    items.set(['a']);

    // let the deferred cleanup microtask run
    await new Promise<void>((resolve) => queueMicrotask(resolve));

    tick.set(2);

    // the entry is still alive and reactive after the re-render
    expect(node.textContent).toBe('a:0:2');
  });

  test('Cleans up the entry effects when the effect is stopped', async () => {
    const tick = signal(0);
    const items = signal(['a']);

    let container!: Fragment;
    const stop: () => void = effectScope((): void => {
      container = $for(items, (item: string, { index }: PicoForLoopTemplateContext): Node => {
        const span: HTMLSpanElement = document.createElement('span');
        effect((): void => {
          span.textContent = `${item}:${index()}:${tick()}`;
        });
        return span;
      });
    });

    const node: Node = listChildNodes(container)[0];

    tick.set(1);

    expect(node.textContent).toBe('a:0:1');

    stop();

    // let the deferred cleanup microtask run
    await new Promise<void>((resolve) => queueMicrotask(resolve));

    tick.set(2);

    // the entry effects stopped with the $for effect
    expect(node.textContent).toBe('a:0:1');
  });

  test('Stops re-rendering once the container is garbage collected', async () => {
    const items = signal(['a']);
    let runs: number = 0;

    const createContainer: () => WeakRef<Fragment> = () => {
      return new WeakRef(
        $for(items, (): Node => {
          runs++;
          return document.createElement('span');
        }),
      );
    };

    const ref: WeakRef<Fragment> = createContainer();

    expect(runs).toBe(1);

    items.set(['b']);

    expect(runs).toBe(2);

    await forceGC();

    expect(ref.deref()).toBeUndefined();

    items.set(['c']);

    // the effect stopped with its container: the template is not re-invoked
    expect(runs).toBe(2);
  });

  test('Cleans up the entry effects once the container is garbage collected', async () => {
    const tick = signal(0);
    const items = signal(['a']);

    const createContainer: () => WeakRef<Fragment> = () => {
      return new WeakRef(
        $for(items, (item: string, { index }: PicoForLoopTemplateContext): Node => {
          const span: HTMLSpanElement = document.createElement('span');
          effect((): void => {
            span.textContent = `${item}:${index()}:${tick()}`;
          });
          return span;
        }),
      );
    };

    const ref: WeakRef<Fragment> = createContainer();

    const node: Node = ((): Node => {
      const container: Fragment = ref.deref()!;
      const firstNode: Node = listChildNodes(container)[0];

      // detach the rendered node: keeps it observable without retaining the container
      removeChild(container, firstNode);

      return firstNode;
    })();

    tick.set(1);

    expect(node.textContent).toBe('a:0:1');

    await forceGC();

    expect(ref.deref()).toBeUndefined();

    items.set(['a']);

    // let the deferred cleanup microtask run
    await new Promise<void>((resolve) => queueMicrotask(resolve));

    tick.set(2);

    // the entry effects stopped with the collected container
    expect(node.textContent).toBe('a:0:1');
  });
});
