import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { appendChild } from '../../../node/methods/append-child/append-child.ts';
import { getFirstChild } from '../../../node/properties/first-child/first-child.ts';
import { getLastChild } from '../../../node/properties/last-child/last-child.ts';
import { getNextSibling } from '../../../node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../node/properties/parent-node/parent-node.ts';
import { after } from './after.ts';

describe('after', () => {
  test('Inserts nodes just after the node', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const node: Text = appendChild(parent, new Text('target'));
    const reference: Text = appendChild(parent, new Text('reference'));

    const fragment: Fragment = new Fragment();
    after(node, [fragment]);

    expect(getNextSibling(node)).toBe(fragment);
    expect(getNextSibling(fragment)).toBe(reference);
    expect(getParentNode(fragment)).toBe(parent);
  });

  test('Inserts strings as Text nodes', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const node: Text = appendChild(parent, new Text('target'));

    after(node, ['a', 'b']);

    expect(getFirstChild(parent)).toBe(node);
    expect(getNextSibling(node)).toBeInstanceOf(Text);
    expect(getNextSibling(node)).not.toBe(node);
    expect((getNextSibling(node) as Text).data).toBe('a');
    expect(parent.outerHTML).toBe('<div>targetab</div>');
  });

  test('Inserts nodes in the provided order', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const node: Text = appendChild(parent, new Text('target'));

    const a: Text = new Text('a');
    const b: Text = new Text('b');
    after(node, [a, b]);

    expect(getNextSibling(node)).toBe(a);
    expect(getNextSibling(a)).toBe(b);
    expect(getNextSibling(b)).toBe(null);
    expect(getLastChild(parent)).toBe(b);
  });

  test('Throws when the node has no parent', () => {
    const node: Text = new Text();

    expect((): void => {
      after(node, ['a']);
    }).toThrowError(
      "<node> does not have a parent; therefore, it's not possible to insert <nodes> after it.",
    );
  });

  test('Keeps the following sibling at its position when it is part of the inserted nodes', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const a: Text = appendChild(parent, new Text('a'));
    const b: Text = appendChild(parent, new Text('b'));
    const c: Text = appendChild(parent, new Text('c'));
    const x: Text = new Text('x');

    after(a, [b, x]);

    expect(getFirstChild(parent)).toBe(a);
    expect(getNextSibling(a)).toBe(b);
    expect(getNextSibling(b)).toBe(x);
    expect(getNextSibling(x)).toBe(c);
    expect(parent.outerHTML).toBe('<div>abxc</div>');
  });

  test('Keeps the node and its following sibling at their list positions', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const a: Text = appendChild(parent, new Text('a'));
    const b: Text = appendChild(parent, new Text('b'));
    const c: Text = appendChild(parent, new Text('c'));

    after(a, [b, a]);

    expect(getFirstChild(parent)).toBe(b);
    expect(getNextSibling(b)).toBe(a);
    expect(getNextSibling(a)).toBe(c);
    expect(parent.outerHTML).toBe('<div>bac</div>');
  });
});
