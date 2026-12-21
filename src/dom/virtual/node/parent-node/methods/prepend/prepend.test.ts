import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { appendChild } from '../../../node/methods/append-child/append-child.ts';
import { getFirstChild } from '../../../node/properties/first-child/first-child.ts';
import { getLastChild } from '../../../node/properties/last-child/last-child.ts';
import { getNextSibling } from '../../../node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../node/properties/parent-node/parent-node.ts';
import { prepend } from './prepend.ts';

describe('prepend', () => {
  test('Prepends nodes before the first child of an Element', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const existing: Text = appendChild(parent, new Text('existing'));

    const text: Text = new Text('abc');
    const fragment: Fragment = new Fragment();
    prepend(parent, [text, fragment]);

    expect(getFirstChild(parent)).toBe(text);
    expect(getNextSibling(text)).toBe(fragment);
    expect(getNextSibling(fragment)).toBe(existing);
    expect(getLastChild(parent)).toBe(existing);

    expect(getParentNode(text)).toBe(parent);
    expect(getParentNode(fragment)).toBe(parent);
  });

  test('Prepends strings as Text nodes', () => {
    const parent: HTMLDivElement = document.createElement('div');

    prepend(parent, ['a', 'b']);

    const firstChild: ChildNode | null = getFirstChild(parent);
    expect(firstChild).toBeInstanceOf(Text);
    expect((firstChild as Text).data).toBe('a');
    expect(parent.outerHTML).toBe('<div>ab</div>');
  });

  test('Keeps the provided order when prepending several nodes', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const existing: Text = appendChild(parent, new Text('existing'));

    const a: Text = new Text('a');
    const b: Text = new Text('b');
    prepend(parent, [a, b]);

    expect(getFirstChild(parent)).toBe(a);
    expect(getNextSibling(a)).toBe(b);
    expect(getNextSibling(b)).toBe(existing);
    expect(parent.outerHTML).toBe('<div>abexisting</div>');
  });

  test('Prepends to an empty Fragment', () => {
    const parent: Fragment = new Fragment();

    prepend(parent, ['a']);

    const firstChild: ChildNode | null = getFirstChild(parent);
    expect(firstChild).toBeInstanceOf(Text);
    expect(getParentNode(firstChild as Text)).toBe(parent);
  });

  test('Keeps the first child at its position when it is part of the inserted nodes', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const a: Text = appendChild(parent, new Text('a'));
    const b: Text = appendChild(parent, new Text('b'));
    const x: Text = new Text('x');

    prepend(parent, [a, x]);

    expect(getFirstChild(parent)).toBe(a);
    expect(getNextSibling(a)).toBe(x);
    expect(getNextSibling(x)).toBe(b);
    expect(parent.outerHTML).toBe('<div>axb</div>');
  });

  test('Rebuilds the included children in the provided order before the others', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const a: Text = appendChild(parent, new Text('a'));
    const b: Text = appendChild(parent, new Text('b'));
    const x: Text = new Text('x');

    prepend(parent, [a, b, x]);

    expect(getFirstChild(parent)).toBe(a);
    expect(getNextSibling(a)).toBe(b);
    expect(getNextSibling(b)).toBe(x);
    expect(getLastChild(parent)).toBe(x);
    expect(parent.outerHTML).toBe('<div>abx</div>');
  });
});
