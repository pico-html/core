import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../fragment/fragment.ts';
import { appendChild } from '../methods/append-child/append-child.ts';
import { resolveAsChildNodes } from './resolve-as-child-nodes.ts';

describe('resolveAsChildNodes', () => {
  test('Returns the node itself when it is not a Fragment', () => {
    const element: HTMLDivElement = document.createElement('div');

    expect(resolveAsChildNodes(element, [])).toEqual([element]);
  });

  test('Returns an empty list for an empty Fragment', () => {
    const fragment: Fragment = new Fragment();

    expect(resolveAsChildNodes(fragment, [])).toEqual([]);
  });

  test('Returns the children of a Fragment', () => {
    const fragment: Fragment = new Fragment();
    const a: Text = appendChild(fragment, new Text('a'));
    const b: Text = appendChild(fragment, new Text('b'));

    expect(resolveAsChildNodes(fragment, [])).toEqual([a, b]);
  });

  test('Flattens nested Fragments', () => {
    const fragment: Fragment = new Fragment();
    const a: Text = appendChild(fragment, new Text('a'));
    const nested: Fragment = appendChild(fragment, new Fragment());
    const b: Text = appendChild(nested, new Text('b'));
    const c: Element = appendChild(nested, document.createElement('span'));

    expect(resolveAsChildNodes(fragment, [])).toEqual([a, b, c]);
  });

  test('Accepts a pre-filled accumulator', () => {
    const existing: Text = new Text('existing');
    const fragment: Fragment = new Fragment();
    const a: Text = appendChild(fragment, new Text('a'));

    expect(resolveAsChildNodes(fragment, [existing])).toEqual([existing, a]);
  });

  test('Creates its own accumulator by default', () => {
    const fragment: Fragment = new Fragment();
    const a: Text = appendChild(fragment, new Text('a'));

    expect(resolveAsChildNodes(fragment)).toEqual([a]);
  });
});
