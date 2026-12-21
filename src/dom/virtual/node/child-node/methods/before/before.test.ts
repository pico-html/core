import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { appendChild } from '../../../node/methods/append-child/append-child.ts';
import { getFirstChild } from '../../../node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../node/properties/parent-node/parent-node.ts';
import { before } from './before.ts';

describe('before', () => {
  test('Inserts nodes just before the node', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const node: Text = appendChild(parent, new Text('target'));

    const fragment: Fragment = new Fragment();
    before(node, [fragment]);

    expect(getFirstChild(parent)).toBe(fragment);
    expect(getNextSibling(fragment)).toBe(node);
    expect(getParentNode(fragment)).toBe(parent);
  });

  test('Inserts strings as Text nodes', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const node: Text = appendChild(parent, new Text('target'));

    before(node, ['a', 'b']);

    const firstChild: ChildNode | null = getFirstChild(parent);
    expect(firstChild).toBeInstanceOf(Text);
    expect((firstChild as Text).data).toBe('a');
    expect(getNextSibling(firstChild as Text)).toBeInstanceOf(Text);
    expect(parent.outerHTML).toBe('<div>abtarget</div>');
  });

  test('Inserts nodes in the provided order', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const node: Text = appendChild(parent, new Text('target'));

    const a: Text = new Text('a');
    const b: Text = new Text('b');
    before(node, [a, b]);

    expect(getFirstChild(parent)).toBe(a);
    expect(getNextSibling(a)).toBe(b);
    expect(getNextSibling(b)).toBe(node);
  });

  test('Throws when the node has no parent', () => {
    const node: Text = new Text();

    expect((): void => {
      before(node, ['a']);
    }).toThrowError(
      "<node> does not have a parent; therefore, it's not possible to insert <nodes> before it.",
    );
  });

  test('Keeps the node at its position when it is part of the inserted nodes', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const a: Text = appendChild(parent, new Text('a'));
    const b: Text = appendChild(parent, new Text('b'));
    const x: Text = new Text('x');

    before(a, [a, x]);

    expect(getFirstChild(parent)).toBe(a);
    expect(getNextSibling(a)).toBe(x);
    expect(getNextSibling(x)).toBe(b);
    expect(parent.outerHTML).toBe('<div>axb</div>');
  });

  test('Inserts the included children in the provided order around the node', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const a: Text = appendChild(parent, new Text('a'));
    const b: Text = appendChild(parent, new Text('b'));
    const c: Text = appendChild(parent, new Text('c'));
    const x: Text = new Text('x');

    before(b, [a, b, x]);

    expect(getFirstChild(parent)).toBe(a);
    expect(getNextSibling(a)).toBe(b);
    expect(getNextSibling(b)).toBe(x);
    expect(getNextSibling(x)).toBe(c);
    expect(parent.outerHTML).toBe('<div>abxc</div>');
  });
});
