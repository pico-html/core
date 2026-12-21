import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { appendChild } from '../../methods/append-child/append-child.ts';
import { contains } from './contains.ts';

describe('contains', () => {
  test('A node contains itself', () => {
    const element: Element = document.createElement('div');

    expect(contains(element, element)).toBe(true);
  });

  test('Returns false for a null child node', () => {
    const element: Element = document.createElement('div');

    expect(contains(element, null)).toBe(false);
  });

  test('A parent contains its direct child', () => {
    const parent: Element = document.createElement('div');
    const child: Text = appendChild(parent, new Text());

    expect(contains(parent, child)).toBe(true);
  });

  test('A parent contains an indirect child', () => {
    const parent: Element = document.createElement('div');
    const middle: Element = appendChild(parent, document.createElement('span'));
    const child: Text = appendChild(middle, new Text());

    expect(contains(parent, child)).toBe(true);
  });

  test('A sibling is not contained', () => {
    const parent: Element = document.createElement('div');
    const childA: Element = appendChild(parent, document.createElement('span'));
    const childB: Element = appendChild(parent, document.createElement('span'));

    expect(contains(childA, childB)).toBe(false);
  });

  test('A child does not contain its parent', () => {
    const parent: Element = document.createElement('div');
    const child: Text = appendChild(parent, new Text());

    expect(contains(child, parent)).toBe(false);
  });

  test('Traverses through a Fragment intermediate parent', () => {
    const parent: Element = document.createElement('div');
    const fragment: Fragment = appendChild(parent, new Fragment());
    const child: Text = appendChild(fragment, new Text());

    expect(contains(parent, child)).toBe(true);
  });
});
