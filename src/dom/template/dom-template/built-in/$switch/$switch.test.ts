import { signal } from '@xstd/signal';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { Fragment } from '../../../../virtual/fragment/fragment.ts';
import { getFirstChild } from '../../../../virtual/node/node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../../virtual/node/node/properties/next-sibling/next-sibling.ts';
import { html } from '../../../from/html/html.ts';
import { $switch, type PicoSwitchCase } from './$switch.ts';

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

function listChildNodes(node: Node): Node[] {
  const children: Node[] = [];

  let child: Node | null = getFirstChild(node);
  while (child !== null) {
    children.push(child);
    child = getNextSibling(child);
  }

  return children;
}

describe('$switch', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('Returns a unique fragment container', () => {
    const container: Fragment = $switch(signal('a'), [
      ['a', (): Node => document.createElement('div')],
    ]);

    expect(container).toBeInstanceOf(Fragment);
    expect(container.data).toMatch(/^switch:/);
  });

  test('Throws for a switch case without a template', () => {
    // /!\ invalid input: cast to bypass the type checking of PicoSwitchCase
    const invalidCases = [['a']] as unknown as PicoSwitchCase<string>[];

    expect(() => $switch(signal('a'), invalidCases)).toThrowError(
      'Expected at least one value and one DOMTemplate into switch case #0.',
    );
  });

  test('Throws for a switch case with a non-DOMTemplate last item', () => {
    // /!\ invalid input: cast to bypass the type checking of PicoSwitchCase
    const invalidCases = [['a', 'not-a-template']] as unknown as PicoSwitchCase<string>[];

    expect(() => $switch(signal('a'), invalidCases)).toThrowError(
      'Expected DOMTemplate as last item of PicoSwitchCase entry.',
    );
  });

  test('Renders the template of the matching case', () => {
    const value = signal('a');

    const container: Fragment = $switch(value, [
      ['a', (): Node => document.createElement('div')],
      ['b', (): Node => document.createElement('span')],
    ]);

    const children: readonly Node[] = listChildNodes(container);

    expect(children.length).toBe(1);
    expect(children[0]).toBeInstanceOf(HTMLDivElement);
  });

  test('Renders the template of the first case matching the value', () => {
    const value = signal('a');

    const container: Fragment = $switch(value, [
      ['a', (): Node => document.createElement('div')],
      ['a', (): Node => document.createElement('span')],
    ]);

    expect(listChildNodes(container)[0]).toBeInstanceOf(HTMLDivElement);
  });

  test('Renders nothing when no case matches without a default case', () => {
    const value = signal('unknown');

    const container: Fragment = $switch(value, [
      ['a', (): Node => document.createElement('div')],
      ['b', (): Node => document.createElement('span')],
    ]);

    expect(listChildNodes(container).length).toBe(0);
  });

  test('Switches the rendered template when the value changes', () => {
    const value = signal('a');

    const container: Fragment = $switch(value, [
      ['a', (): Node => document.createElement('div')],
      ['b', (): Node => document.createElement('span')],
    ]);

    value.set('b');

    expect(listChildNodes(container).length).toBe(1);
    expect(listChildNodes(container)[0]).toBeInstanceOf(HTMLSpanElement);

    value.set('a');

    expect(listChildNodes(container).length).toBe(1);
    expect(listChildNodes(container)[0]).toBeInstanceOf(HTMLDivElement);
  });

  test('Keeps the rendered template when the value still matches the same case', () => {
    const value = signal('a');

    const container: Fragment = $switch(value, [
      ['a', (): Node => document.createElement('div')],
      ['b', (): Node => document.createElement('span')],
    ]);

    const node: Node = listChildNodes(container)[0];

    value.set('a');

    expect(listChildNodes(container)).toEqual([node]);
  });

  test('Keeps the rendered template reactive when the value changes within the same case', () => {
    const message = signal('one');
    const value = signal('a');

    const container: Fragment = $switch(value, [
      ['a', 'b', (): Node => html`<div>${message}</div>`],
    ]);

    expect((listChildNodes(container)[0] as Element).textContent).toBe('one');

    value.set('b');

    message.set('two');

    expect((listChildNodes(container)[0] as Element).textContent).toBe('two');
  });

  test('Renders the default case when no case matches', () => {
    const value = signal('unknown');

    const container: Fragment = $switch(
      value,
      [['a', (): Node => document.createElement('div')]],
      (): Node => document.createElement('p'),
    );

    expect(listChildNodes(container)[0]).toBeInstanceOf(HTMLParagraphElement);

    value.set('a');

    expect(listChildNodes(container)[0]).toBeInstanceOf(HTMLDivElement);
  });

  test('Matches any value of a multi-value case', () => {
    const value = signal('x');

    const container: Fragment = $switch(value, [
      ['a', 'x', (): Node => document.createElement('div')],
    ]);

    expect(listChildNodes(container).length).toBe(1);

    value.set('b');

    expect(listChildNodes(container).length).toBe(0);
  });

  test('Matches by strict identity', () => {
    const objectA: object = { id: 'a' };
    const objectB: object = { id: 'b' };

    const value = signal<object>(objectB);

    const container: Fragment = $switch<object>(value, [
      [objectA, (): Node => document.createElement('div')],
    ]);

    expect(listChildNodes(container).length).toBe(0);

    value.set(objectA);

    expect(listChildNodes(container).length).toBe(1);
  });

  test('Clears the rendered template when the value stops matching without a default case', () => {
    const value = signal('a');

    const container: Fragment = $switch(value, [['a', (): Node => document.createElement('div')]]);

    expect(listChildNodes(container).length).toBe(1);

    value.set('b');

    expect(listChildNodes(container).length).toBe(0);

    value.set('a');

    expect(listChildNodes(container).length).toBe(1);
  });

  test('Stops re-rendering once the container is garbage collected', async () => {
    const value = signal('a');
    let runs: number = 0;

    const createContainer: () => WeakRef<Fragment> = () => {
      return new WeakRef(
        $switch<string>(value, [
          [
            'a',
            (): Node => {
              runs++;
              return document.createElement('div');
            },
          ],
          [
            'b',
            (): Node => {
              runs++;
              return document.createElement('span');
            },
          ],
        ]),
      );
    };

    const ref: WeakRef<Fragment> = createContainer();

    expect(runs).toBe(1);

    value.set('b');

    expect(runs).toBe(2);

    await forceGC();

    expect(ref.deref()).toBeUndefined();

    value.set('a');

    // the effect stopped with its container: the templates are not re-invoked
    expect(runs).toBe(2);
  });
});
