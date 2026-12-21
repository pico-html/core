import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { appendChild } from '../../methods/append-child/append-child.ts';
import { hasChildNodes } from './has-child-nodes.ts';

describe('hasChildNodes', () => {
  test('Returns false for a node without children', () => {
    const element: Element = document.createElement('div');

    expect(hasChildNodes(element)).toBe(false);
  });

  test('Returns true for a node with children', () => {
    const element: Element = document.createElement('div');
    appendChild(element, new Text());

    expect(hasChildNodes(element)).toBe(true);
  });

  test('Returns false for an empty Fragment', () => {
    const fragment: Fragment = new Fragment();

    expect(hasChildNodes(fragment)).toBe(false);
  });

  test('Returns false for a leaf node', () => {
    const text: Text = new Text();

    expect(hasChildNodes(text)).toBe(false);
  });
});
