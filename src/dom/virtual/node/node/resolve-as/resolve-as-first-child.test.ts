import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../fragment/fragment.ts';
import { appendChild } from '../methods/append-child/append-child.ts';
import { resolveAsFirstChild } from './resolve-as-first-child.ts';

describe('resolveAsFirstChild', () => {
  test('Returns the node itself when it is not a Fragment', () => {
    const element: HTMLDivElement = document.createElement('div');

    expect(resolveAsFirstChild(element)).toBe(element);
  });

  test('Returns null for an empty Fragment', () => {
    const fragment: Fragment = new Fragment();

    expect(resolveAsFirstChild(fragment)).toBe(null);
  });

  test('Returns the first child of a Fragment', () => {
    const fragment: Fragment = new Fragment();
    const a: Text = appendChild(fragment, new Text('a'));
    appendChild(fragment, new Text('b'));

    expect(resolveAsFirstChild(fragment)).toBe(a);
  });

  test('Returns null for a Fragment containing only empty Fragments', () => {
    const fragment: Fragment = new Fragment();
    appendChild(fragment, new Fragment());

    expect(resolveAsFirstChild(fragment)).toBe(null);
  });

  test('Searches inside nested Fragments', () => {
    const fragment: Fragment = new Fragment();
    const nested: Fragment = appendChild(fragment, new Fragment());
    const b: Element = appendChild(nested, document.createElement('span'));

    expect(resolveAsFirstChild(fragment)).toBe(b);
  });

  test('Skips empty Fragments and continues with the next sibling', () => {
    const fragment: Fragment = new Fragment();
    const empty: Fragment = appendChild(fragment, new Fragment());
    const b: Text = appendChild(fragment, new Text('b'));

    expect(resolveAsFirstChild(fragment)).toBe(b);
    expect(resolveAsFirstChild(empty)).toBe(null);
  });
});
