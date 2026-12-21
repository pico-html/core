import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { insertBefore } from '../../../node/methods/insert-before/insert-before.ts';
import { getFirstChild } from '../../../node/properties/first-child/first-child.ts';
import { getLastChild } from '../../../node/properties/last-child/last-child.ts';
import { getNextSibling } from '../../../node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../node/properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../../../node/properties/previous-sibling/previous-sibling.ts';
import { replaceWith } from './replace-with.ts';

describe('replaceWith', () => {
  test('Replaces the node with a single Text', () => {
    const parent = document.createElement('div');
    const first = insertBefore(parent, new Text('first'), null);
    const node = insertBefore(parent, new Text('node'), null);
    const last = insertBefore(parent, new Text('last'), null);
    const replacement = new Text('replacement');

    replaceWith(node, [replacement]);

    expect(getNextSibling(first)).toBe(replacement);
    expect(getNextSibling(replacement)).toBe(last);
    expect(getPreviousSibling(replacement)).toBe(first);

    expect(getParentNode(node)).toBe(null);
    expect(getPreviousSibling(node)).toBe(null);
    expect(getNextSibling(node)).toBe(null);

    expect(parent.outerHTML).toBe('<div>firstreplacementlast</div>');
  });

  test('Replaces the node with several nodes in order', () => {
    const parent = document.createElement('div');
    const node = insertBefore(parent, new Text('node'), null);
    const a = new Text('a');
    const b = new Text('b');

    replaceWith(node, [a, b]);

    expect(getFirstChild(parent)).toBe(a);
    expect(getNextSibling(a)).toBe(b);
    expect(getLastChild(parent)).toBe(b);
    expect(getParentNode(a)).toBe(parent);
    expect(getParentNode(b)).toBe(parent);
    expect(parent.outerHTML).toBe('<div>ab</div>');
  });

  test('Replaces the node with strings converted to Text nodes', () => {
    const parent = document.createElement('div');
    const node = insertBefore(parent, new Text('node'), null);

    replaceWith(node, ['a', 'b']);

    const firstChild: ChildNode | null = getFirstChild(parent);
    expect(firstChild).toBeInstanceOf(Text);
    expect((firstChild as Text).data).toBe('a');
    expect(parent.outerHTML).toBe('<div>ab</div>');
  });

  test('Replaces the node with mixed nodes and strings', () => {
    const parent = document.createElement('div');
    const node = insertBefore(parent, new Text('node'), null);
    const fragment = new Fragment();

    replaceWith(node, ['a', fragment]);

    const firstChild: ChildNode | null = getFirstChild(parent);
    expect(firstChild).toBeInstanceOf(Text);
    expect(getNextSibling(firstChild as Text)).toBe(fragment);
    expect(getLastChild(parent)).toBe(fragment);
  });

  test('Removes the node when no replacement is provided', () => {
    const parent = document.createElement('div');
    const node = insertBefore(parent, new Text('node'), null);

    replaceWith(node, []);

    expect(getParentNode(node)).toBe(null);
    expect(getFirstChild(parent)).toBe(null);
    expect(getLastChild(parent)).toBe(null);
    expect(parent.outerHTML).toBe('<div></div>');
  });

  test('Detaches a replaced Fragment with its children', () => {
    const parent = document.createElement('div');
    const fragment = insertBefore(parent, new Fragment(), null);
    const inner = insertBefore(fragment, new Text('inner'), null);
    const replacement = new Text('replacement');

    replaceWith(fragment, [replacement]);

    expect(getFirstChild(parent)).toBe(replacement);
    expect(getLastChild(parent)).toBe(replacement);
    expect(parent.outerHTML).toBe('<div>replacement</div>');

    // <fragment> is detached but keeps its own children (see removeChild)
    expect(getParentNode(fragment)).toBe(null);
    expect(getFirstChild(fragment)).toBe(inner);
    expect(getParentNode(inner)).toBe(fragment);
  });

  test('Replaces a node inside a Fragment container', () => {
    const parent = new Fragment();
    const node = insertBefore(parent, new Text('node'), null);
    const replacement = new Text('replacement');

    replaceWith(node, [replacement]);

    expect(getFirstChild(parent)).toBe(replacement);
    expect(getLastChild(parent)).toBe(replacement);
    expect(getParentNode(replacement)).toBe(parent);
    expect(getParentNode(node)).toBe(null);
  });

  test('Does nothing when the node has no parent', () => {
    const node = new Text('node');

    expect((): void => {
      replaceWith(node, [new Text('replacement')]);
    }).not.toThrow();
    expect(getParentNode(node)).toBe(null);
  });

  test('Keeps the node in place when it is its own replacement', () => {
    const parent = document.createElement('div');
    const first = insertBefore(parent, new Text('first'), null);
    const node = insertBefore(parent, new Text('node'), null);
    const last = insertBefore(parent, new Text('last'), null);

    replaceWith(node, [node]);

    expect(getFirstChild(parent)).toBe(first);
    expect(getNextSibling(first)).toBe(node);
    expect(getNextSibling(node)).toBe(last);
    expect(getParentNode(node)).toBe(parent);
    expect(parent.outerHTML).toBe('<div>firstnodelast</div>');
  });

  test('Keeps the node at its position when it is part of its replacements', () => {
    const parent = document.createElement('div');
    const a = insertBefore(parent, new Text('a'), null);
    const b = insertBefore(parent, new Text('b'), null);
    const c = insertBefore(parent, new Text('c'), null);
    const x = new Text('x');

    replaceWith(b, [x, b]);

    expect(getFirstChild(parent)).toBe(a);
    expect(getNextSibling(a)).toBe(x);
    expect(getNextSibling(x)).toBe(b);
    expect(getNextSibling(b)).toBe(c);
    expect(getParentNode(b)).toBe(parent);
    expect(parent.outerHTML).toBe('<div>axbc</div>');
  });
});
