import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { insertBefore } from '../../../node/methods/insert-before/insert-before.ts';
import { getFirstChild } from '../../../node/properties/first-child/first-child.ts';
import { getLastChild } from '../../../node/properties/last-child/last-child.ts';
import { getNextSibling } from '../../../node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../node/properties/parent-node/parent-node.ts';
import { replaceChildren } from './replace-children.ts';

describe('replaceChildren', () => {
  test('Replaces all children of an Element', () => {
    const parent = document.createElement('div');
    insertBefore(parent, new Text('a'), null);
    insertBefore(parent, new Text('b'), null);
    const replacementA = new Text('x');
    const replacementB = new Text('y');

    replaceChildren(parent, [replacementA, replacementB]);

    expect(getFirstChild(parent)).toBe(replacementA);
    expect(getNextSibling(replacementA)).toBe(replacementB);
    expect(getLastChild(parent)).toBe(replacementB);
    expect(getParentNode(replacementA)).toBe(parent);
    expect(parent.outerHTML).toBe('<div>xy</div>');
  });

  test('Replaces all children with strings converted to Text nodes', () => {
    const parent = document.createElement('div');
    insertBefore(parent, new Text('a'), null);

    replaceChildren(parent, ['x', 'y']);

    const firstChild: ChildNode | null = getFirstChild(parent);
    expect(firstChild).toBeInstanceOf(Text);
    expect((firstChild as Text).data).toBe('x');
    expect(parent.outerHTML).toBe('<div>xy</div>');
  });

  test('Removes all children when no replacement is provided', () => {
    const parent = document.createElement('div');
    const a = insertBefore(parent, new Text('a'), null);
    const b = insertBefore(parent, new Text('b'), null);

    replaceChildren(parent, []);

    expect(getFirstChild(parent)).toBe(null);
    expect(getLastChild(parent)).toBe(null);
    expect(getParentNode(a)).toBe(null);
    expect(getParentNode(b)).toBe(null);
    expect(parent.outerHTML).toBe('<div></div>');
  });

  test('Appends the nodes when the node has no children', () => {
    const parent = document.createElement('div');
    const replacement = new Text('x');

    replaceChildren(parent, [replacement]);

    expect(getFirstChild(parent)).toBe(replacement);
    expect(getLastChild(parent)).toBe(replacement);
    expect(parent.outerHTML).toBe('<div>x</div>');
  });

  test('Replaces all children of a Fragment', () => {
    const parent = new Fragment();
    const a = insertBefore(parent, new Text('a'), null);
    const replacement = new Text('x');

    replaceChildren(parent, [replacement]);

    expect(getFirstChild(parent)).toBe(replacement);
    expect(getLastChild(parent)).toBe(replacement);
    expect(getParentNode(replacement)).toBe(parent);
    expect(getParentNode(a)).toBe(null);
  });

  test('Detaches a replaced Fragment child with its children', () => {
    const parent = document.createElement('div');
    const fragment = insertBefore(parent, new Fragment(), null);
    const inner = insertBefore(fragment, new Text('inner'), null);

    replaceChildren(parent, [new Text('x')]);

    const replacement: ChildNode | null = getFirstChild(parent);
    expect(replacement).toBeInstanceOf(Text);
    expect((replacement as Text).data).toBe('x');
    expect(getLastChild(parent)).toBe(replacement);
    expect(parent.outerHTML).toBe('<div>x</div>');

    // <fragment> is detached but keeps its own children (see removeChild)
    expect(getParentNode(fragment)).toBe(null);
    expect(getFirstChild(fragment)).toBe(inner);
    expect(getParentNode(inner)).toBe(fragment);
  });
});
