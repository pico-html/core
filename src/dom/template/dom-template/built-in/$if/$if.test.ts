import { signal } from '@xstd/signal';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../virtual/fragment/fragment.ts';
import { getFirstChild } from '../../../../virtual/node/node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../../virtual/node/node/properties/next-sibling/next-sibling.ts';
import { $if } from './$if.ts';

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

describe('$if', () => {
  test('Returns a unique fragment container', () => {
    const condition = signal(true);

    const container: Fragment = $if(condition);

    expect(container).toBeInstanceOf(Fragment);
    expect(container.data).toMatch(/^if:/);
  });

  test('Renders the true template when the condition is true', () => {
    const condition = signal(true);

    const container: Fragment = $if(
      condition,
      (): Node => document.createElement('div'),
      (): Node => document.createElement('span'),
    );

    const children: readonly Node[] = listChildNodes(container);

    expect(children.length).toBe(1);
    expect(children[0]).toBeInstanceOf(HTMLDivElement);
  });

  test('Renders the false template when the condition is false', () => {
    const condition = signal(false);

    const container: Fragment = $if(
      condition,
      (): Node => document.createElement('div'),
      (): Node => document.createElement('span'),
    );

    const children: readonly Node[] = listChildNodes(container);

    expect(children.length).toBe(1);
    expect(children[0]).toBeInstanceOf(HTMLSpanElement);
  });

  test('Re-renders when the condition changes', () => {
    const condition = signal(true);

    const container: Fragment = $if(
      condition,
      (): Node => document.createElement('div'),
      (): Node => document.createElement('span'),
    );

    condition.set(false);

    expect(listChildNodes(container).length).toBe(1);
    expect(listChildNodes(container)[0]).toBeInstanceOf(HTMLSpanElement);

    condition.set(true);

    expect(listChildNodes(container).length).toBe(1);
    expect(listChildNodes(container)[0]).toBeInstanceOf(HTMLDivElement);
  });

  test('Renders nothing when the condition is true without a true template', () => {
    const condition = signal(true);

    const container: Fragment = $if(condition);

    expect(listChildNodes(container).length).toBe(0);
  });

  test('Renders nothing when the condition is false without a false template', () => {
    const condition = signal(false);

    const container: Fragment = $if(condition, (): Node => document.createElement('div'));

    expect(listChildNodes(container).length).toBe(0);

    condition.set(true);

    expect(listChildNodes(container).length).toBe(1);
  });

  test('Stops re-rendering once the container is garbage collected', async () => {
    const condition = signal(true);
    let runs: number = 0;

    const createContainer: () => WeakRef<Fragment> = () => {
      return new WeakRef(
        $if(
          condition,
          (): Node => {
            runs++;
            return document.createElement('div');
          },
          (): Node => {
            runs++;
            return document.createElement('span');
          },
        ),
      );
    };

    const ref: WeakRef<Fragment> = createContainer();

    expect(runs).toBe(1);

    condition.set(false);

    expect(runs).toBe(2);

    await forceGC();

    expect(ref.deref()).toBeUndefined();

    condition.set(true);

    // the effect stopped with its container: the templates are not re-invoked
    expect(runs).toBe(2);
  });
});
