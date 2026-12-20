import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { getFirstChild } from '../../properties/first-child/first-child.ts';
import { getLastChild } from '../../properties/last-child/last-child.ts';
import { getParentNode } from '../../properties/parent-node/parent-node.ts';
import { appendChild } from '../append-child/append-child.ts';
import { removeChildren } from './remove-children.ts';

describe('removeChildren', () => {
  test('Removes all children of an Element', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const a: Text = appendChild(parent, new Text('a'));
    const b: Fragment = appendChild(parent, new Fragment('b'));

    removeChildren(parent);

    expect(getFirstChild(parent)).toBe(null);
    expect(getLastChild(parent)).toBe(null);

    expect(getParentNode(a)).toBe(null);
    expect(getParentNode(b)).toBe(null);
    expect(parent.textContent).toBe('');
  });

  test('Removes all children of a Fragment', () => {
    const parent: Fragment = new Fragment();
    const a: Text = appendChild(parent, new Text('a'));
    const b: Text = appendChild(parent, new Text('b'));

    removeChildren(parent);

    expect(getFirstChild(parent)).toBe(null);
    expect(getLastChild(parent)).toBe(null);

    expect(getParentNode(a)).toBe(null);
    expect(getParentNode(b)).toBe(null);
  });

  test('Does nothing on a node without children', () => {
    const parent: HTMLDivElement = document.createElement('div');

    expect((): void => {
      removeChildren(parent);
    }).not.toThrow();
    expect(getFirstChild(parent)).toBe(null);
  });
});
