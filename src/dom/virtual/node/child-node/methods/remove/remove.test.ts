import { describe, expect, test } from 'vitest';
import { appendChild } from '../../../node/methods/append-child/append-child.ts';
import { getFirstChild } from '../../../node/properties/first-child/first-child.ts';
import { getParentNode } from '../../../node/properties/parent-node/parent-node.ts';
import { remove } from './remove.ts';

describe('remove', () => {
  test('Removes the node from its parent', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const node: Text = appendChild(parent, new Text('abc'));

    remove(node);

    expect(getParentNode(node)).toBe(null);
    expect(getFirstChild(parent)).toBe(null);
    expect(parent.textContent).toBe('');
  });

  test('Does nothing when the node has no parent', () => {
    const node: Text = new Text();

    expect((): void => {
      remove(node);
    }).not.toThrow();
    expect(getParentNode(node)).toBe(null);
  });
});
