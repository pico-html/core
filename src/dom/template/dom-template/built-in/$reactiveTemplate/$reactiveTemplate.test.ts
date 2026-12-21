import { signal } from '@xstd/signal';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../virtual/fragment/fragment.ts';
import { getFirstChild } from '../../../../virtual/node/node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../../virtual/node/node/properties/next-sibling/next-sibling.ts';
import type { DOMTemplate } from '../../dom-template.ts';
import { $reactiveTemplate } from './$reactiveTemplate.ts';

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

describe('$reactiveTemplate', () => {
  test('Renders the current template of the signal', () => {
    const reactiveTemplate = signal<DOMTemplate>((): Node => document.createElement('div'));

    const container: Fragment = $reactiveTemplate(reactiveTemplate);

    expect(container).toBeInstanceOf(Fragment);
    expect(container.data).toMatch(/^reactive-template:/);

    const children: readonly Node[] = listChildNodes(container);

    expect(children.length).toBe(1);
    expect(children[0]).toBeInstanceOf(HTMLDivElement);
  });

  test('Replaces the rendered template when the signal changes', () => {
    const reactiveTemplate = signal<DOMTemplate>((): Node => document.createElement('div'));

    const container: Fragment = $reactiveTemplate(reactiveTemplate);

    reactiveTemplate.set((): Node => document.createElement('span'));

    const children: readonly Node[] = listChildNodes(container);

    expect(children.length).toBe(1);
    expect(children[0]).toBeInstanceOf(HTMLSpanElement);
  });

  test('Flattens document fragments returned by the template', () => {
    const reactiveTemplate = signal<DOMTemplate>((): Node => {
      const fragment: DocumentFragment = document.createDocumentFragment();
      fragment.appendChild(document.createElement('span'));
      fragment.appendChild(document.createElement('b'));
      return fragment;
    });

    const container: Fragment = $reactiveTemplate(reactiveTemplate);

    const children: readonly Node[] = listChildNodes(container);

    expect(children.length).toBe(2);
    expect(children[0]).toBeInstanceOf(HTMLSpanElement);
    expect(children[1]).toBeInstanceOf(HTMLElement);
  });

  test('Stops re-rendering once the container is garbage collected', async () => {
    let runs: number = 0;

    const reactiveTemplate = signal<DOMTemplate>((): Node => {
      runs++;
      return document.createElement('div');
    });

    const createContainer: () => WeakRef<Fragment> = () => {
      return new WeakRef($reactiveTemplate(reactiveTemplate));
    };

    const ref: WeakRef<Fragment> = createContainer();

    expect(runs).toBe(1);

    reactiveTemplate.set((): Node => {
      runs++;
      return document.createElement('span');
    });

    expect(runs).toBe(2);

    await forceGC();

    expect(ref.deref()).toBeUndefined();

    reactiveTemplate.set((): Node => {
      runs++;
      return document.createElement('b');
    });

    // the effect stopped with its container: the templates are not re-invoked
    expect(runs).toBe(2);
  });
});
