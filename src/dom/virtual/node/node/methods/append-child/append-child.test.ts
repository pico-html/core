import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { getFirstChild } from '../../properties/first-child/first-child.ts';
import { getLastChild } from '../../properties/last-child/last-child.ts';
import { getNextSibling } from '../../properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../../properties/previous-sibling/previous-sibling.ts';
import { appendChild } from './append-child.ts';

describe('appendChild', () => {
  describe('With Element container', () => {
    test('Appends a Text child and returns it', () => {
      const parent: HTMLDivElement = document.createElement('div');
      const child: Text = appendChild(parent, new Text('abc'));

      expect(child.data).toBe('abc');
      expect(getFirstChild(parent)).toBe(child);
      expect(getLastChild(parent)).toBe(child);

      expect(getParentNode(child)).toBe(parent);
      expect(getPreviousSibling(child)).toBe(null);
      expect(getNextSibling(child)).toBe(null);
    });

    test('Appends two children in order', () => {
      const parent: HTMLDivElement = document.createElement('div');
      const a: Text = appendChild(parent, new Text());
      const b: Fragment = appendChild(parent, new Fragment());

      expect(getFirstChild(parent)).toBe(a);
      expect(getLastChild(parent)).toBe(b);

      expect(getNextSibling(a)).toBe(b);
      expect(getPreviousSibling(b)).toBe(a);
    });
  });

  describe('With Fragment container', () => {
    test('Appends a Text child and returns it', () => {
      const parent: Fragment = new Fragment();
      const child: Text = appendChild(parent, new Text('abc'));

      expect(getFirstChild(parent)).toBe(child);
      expect(getLastChild(parent)).toBe(child);

      expect(getParentNode(child)).toBe(parent);
      expect(getPreviousSibling(child)).toBe(null);
      expect(getNextSibling(child)).toBe(null);
    });
  });

  describe('Errors', () => {
    test('Throws when the node is a root node', () => {
      const parent: HTMLDivElement = document.createElement('div');

      expect((): void => {
        appendChild(parent, document);
      }).toThrowError('<node> is a root node, therefore, it cannot be attached to another node.');
    });

    test('Throws when the parent node is a leaf', () => {
      const parent: Text = new Text();

      expect((): void => {
        appendChild(parent, new Text());
      }).toThrowError('<parentNode> is a leaf, therefore, it cannot have children.');
    });
  });
});
