import { describe, expect, test } from 'vitest';
import { createElement } from '../../../../element/create-element.ts';
import { Fragment } from '../../../../fragment/fragment.ts';
import { getFirstChild } from '../../properties/first-child/first-child.ts';
import { getLastChild } from '../../properties/last-child/last-child.ts';
import { getNextSibling } from '../../properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../../properties/previous-sibling/previous-sibling.ts';
import { insertBefore } from './insert-before.ts';

describe('insertBefore', () => {
  describe('With Element container', () => {
    test('Element with one Text child', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Text(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(b);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(null);
    });

    test('Element with two Text children', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Text(), null);
      const c = insertBefore(a, new Text(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(c);

      expect(getParentNode(c)).toBe(a);
      expect(getPreviousSibling(c)).toBe(b);
      expect(getNextSibling(c)).toBe(null);
    });

    test('Element with one Fragment child', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Fragment(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(b);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(null);
    });

    test('Element with two Fragment children', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Fragment(), null);
      const c = insertBefore(a, new Fragment(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(c);

      expect(getParentNode(c)).toBe(a);
      expect(getPreviousSibling(c)).toBe(b);
      expect(getNextSibling(c)).toBe(null);
    });

    test('Element with one Fragment child and one Text child', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Fragment(), null);
      const c = insertBefore(a, new Text(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(c);

      expect(getParentNode(c)).toBe(a);
      expect(getPreviousSibling(c)).toBe(b);
      expect(getNextSibling(c)).toBe(null);
    });

    test('Element with one Text child and one Fragment child', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Text(), null);
      const c = insertBefore(a, new Fragment(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(c);

      expect(getParentNode(c)).toBe(a);
      expect(getPreviousSibling(c)).toBe(b);
      expect(getNextSibling(c)).toBe(null);
    });

    test('Element with one Text child and one Fragment child, using reference', () => {
      const a = createElement('div');
      const c = insertBefore(a, new Fragment(), null);
      const b = insertBefore(a, new Text(), c);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(c);

      expect(getParentNode(c)).toBe(a);
      expect(getPreviousSibling(c)).toBe(b);
      expect(getNextSibling(c)).toBe(null);
    });
  });

  describe('With Fragment container', () => {
    test('Fragment with one Text child', () => {
      const a = new Fragment();
      const b = insertBefore(a, new Text(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(b);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(null);
    });

    test('Fragment with two Text children', () => {
      const a = new Fragment();
      const b = insertBefore(a, new Text(), null);
      const c = insertBefore(a, new Text(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(c);

      expect(getParentNode(c)).toBe(a);
      expect(getPreviousSibling(c)).toBe(b);
      expect(getNextSibling(c)).toBe(null);
    });

    test('Fragment with one Fragment child', () => {
      const a = new Fragment();
      const b = insertBefore(a, new Fragment(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(b);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(null);
    });

    test('Fragment with two Fragment children', () => {
      const a = new Fragment();
      const b = insertBefore(a, new Fragment(), null);
      const c = insertBefore(a, new Fragment(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(c);

      expect(getParentNode(c)).toBe(a);
      expect(getPreviousSibling(c)).toBe(b);
      expect(getNextSibling(c)).toBe(null);
    });

    test('Fragment with one Fragment child and one Text child', () => {
      const a = new Fragment();
      const b = insertBefore(a, new Fragment(), null);
      const c = insertBefore(a, new Text(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(c);

      expect(getParentNode(c)).toBe(a);
      expect(getPreviousSibling(c)).toBe(b);
      expect(getNextSibling(c)).toBe(null);
    });

    test('Fragment with one Text child and one Fragment child', () => {
      const a = new Fragment();
      const b = insertBefore(a, new Text(), null);
      const c = insertBefore(a, new Fragment(), null);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(c);

      expect(getParentNode(c)).toBe(a);
      expect(getPreviousSibling(c)).toBe(b);
      expect(getNextSibling(c)).toBe(null);
    });

    test('Fragment with one Text child and one Fragment child, using reference', () => {
      const a = new Fragment();
      const c = insertBefore(a, new Fragment(), null);
      const b = insertBefore(a, new Text(), c);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);

      expect(getParentNode(b)).toBe(a);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(c);

      expect(getParentNode(c)).toBe(a);
      expect(getPreviousSibling(c)).toBe(b);
      expect(getNextSibling(c)).toBe(null);
    });
  });

  /*----*/

  test('Fragment chain', () => {
    const a = new Fragment();
    const b = insertBefore(a, new Fragment(), null);
    const c = insertBefore(b, new Text(), null);

    expect(getFirstChild(a)).toBe(b);
    expect(getLastChild(a)).toBe(b);

    expect(getParentNode(b)).toBe(a);
    expect(getFirstChild(b)).toBe(c);
    expect(getLastChild(b)).toBe(c);

    expect(getParentNode(c)).toBe(b);
  });

  test('Result html', () => {
    const a = createElement('div');
    const b = insertBefore(a, new Fragment(), null);
    insertBefore(b, new Text('abc'), null);

    expect(a.outerHTML).toBe('<div>abc</div>');
  });
});
