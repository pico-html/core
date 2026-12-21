import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { getFirstChild } from '../../../../node/node/properties/first-child/first-child.ts';
import { getLastChild } from '../../../../node/node/properties/last-child/last-child.ts';
import { getNextSibling } from '../../../../node/node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../../node/node/properties/parent-node/parent-node.ts';
import { append } from './append.ts';

describe('append', () => {
  test('Appends nodes after the last child of an Element', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const text: Text = new Text('abc');
    const fragment: Fragment = new Fragment();

    append(parent, [text, fragment]);

    expect(getFirstChild(parent)).toBe(text);
    expect(getNextSibling(text)).toBe(fragment);
    expect(getLastChild(parent)).toBe(fragment);

    expect(getParentNode(text)).toBe(parent);
    expect(getParentNode(fragment)).toBe(parent);
  });

  test('Appends strings as Text nodes', () => {
    const parent: HTMLDivElement = document.createElement('div');

    append(parent, ['a', 'b']);

    const firstChild: ChildNode | null = getFirstChild(parent);
    expect(firstChild).toBeInstanceOf(Text);
    expect((firstChild as Text).data).toBe('a');

    const lastChild: ChildNode | null = getLastChild(parent);
    expect(lastChild).toBeInstanceOf(Text);
    expect((lastChild as Text).data).toBe('b');
    expect(getNextSibling(firstChild as Text)).toBe(lastChild);
  });

  test('Appends to an already populated Element', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const existing: Text = new Text('existing');
    append(parent, [existing]);

    const added: Text = new Text('added');
    append(parent, [added]);

    expect(getFirstChild(parent)).toBe(existing);
    expect(getNextSibling(existing)).toBe(added);
    expect(getLastChild(parent)).toBe(added);
    expect(parent.outerHTML).toBe('<div>existingadded</div>');
  });

  test('Appends to a Fragment', () => {
    const parent: Fragment = new Fragment();

    append(parent, ['a']);

    const firstChild: ChildNode | null = getFirstChild(parent);
    expect(firstChild).toBeInstanceOf(Text);
    expect(getParentNode(firstChild as Text)).toBe(parent);
  });
});
