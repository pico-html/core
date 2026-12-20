import { beforeEach, describe, expect, test } from 'vitest';
import { createElement } from '../../../../element/create-element.ts';
import { Fragment } from '../../../../fragment/fragment.ts';
import { getFirstChild } from '../../properties/first-child/first-child.ts';
import { getLastChild } from '../../properties/last-child/last-child.ts';
import { getNextSibling } from '../../properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../../properties/previous-sibling/previous-sibling.ts';
import { insertBefore } from '../insert-before/insert-before.ts';
import { removeChild } from './remove-child.ts';

describe('removeChild', () => {
  describe('With Element container', () => {
    test('Element with one Text child', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Text(), null);
      removeChild(a, b);

      expect(getFirstChild(a)).toBe(null);
      expect(getLastChild(a)).toBe(null);

      expect(getParentNode(b)).toBe(null);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(null);
    });

    describe('Element with two Text children', () => {
      let a: HTMLDivElement;
      let b: Text, c: Text;

      beforeEach(() => {
        a = createElement('div');
        b = insertBefore(a, new Text(), null);
        c = insertBefore(a, new Text(), null);
      });

      test('Remove first', () => {
        removeChild(a, b);

        expect(getFirstChild(a)).toBe(c);
        expect(getLastChild(a)).toBe(c);

        expect(getParentNode(b)).toBe(null);
        expect(getPreviousSibling(b)).toBe(null);
        expect(getNextSibling(b)).toBe(null);

        expect(getParentNode(c)).toBe(a);
        expect(getPreviousSibling(c)).toBe(null);
        expect(getNextSibling(c)).toBe(null);
      });

      test('Remove last', () => {
        removeChild(a, c);

        expect(getFirstChild(a)).toBe(b);
        expect(getLastChild(a)).toBe(b);

        expect(getParentNode(b)).toBe(a);
        expect(getPreviousSibling(b)).toBe(null);
        expect(getNextSibling(b)).toBe(null);

        expect(getParentNode(c)).toBe(null);
        expect(getPreviousSibling(c)).toBe(null);
        expect(getNextSibling(c)).toBe(null);
      });
    });

    test('Element with one Fragment child', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Fragment(), null);
      removeChild(a, b);

      expect(getFirstChild(a)).toBe(null);
      expect(getLastChild(a)).toBe(null);

      expect(getParentNode(b)).toBe(null);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(null);
    });

    describe('Element with two Fragment children', () => {
      let a: HTMLDivElement;
      let b: Fragment, c: Fragment;

      beforeEach(() => {
        a = createElement('div');
        b = insertBefore(a, new Fragment(), null);
        c = insertBefore(a, new Fragment(), null);
      });

      test('Remove first', () => {
        removeChild(a, b);

        expect(getFirstChild(a)).toBe(c);
        expect(getLastChild(a)).toBe(c);

        expect(getParentNode(b)).toBe(null);
        expect(getPreviousSibling(b)).toBe(null);
        expect(getNextSibling(b)).toBe(null);

        expect(getParentNode(c)).toBe(a);
        expect(getPreviousSibling(c)).toBe(null);
        expect(getNextSibling(c)).toBe(null);
      });

      test('Remove last', () => {
        removeChild(a, c);

        expect(getFirstChild(a)).toBe(b);
        expect(getLastChild(a)).toBe(b);

        expect(getParentNode(b)).toBe(a);
        expect(getPreviousSibling(b)).toBe(null);
        expect(getNextSibling(b)).toBe(null);

        expect(getParentNode(c)).toBe(null);
        expect(getPreviousSibling(c)).toBe(null);
        expect(getNextSibling(c)).toBe(null);
      });
    });

    describe('Element with one Fragment child and one Text child', () => {
      let a: HTMLDivElement;
      let b: Fragment, c: Text;

      beforeEach(() => {
        a = createElement('div');
        b = insertBefore(a, new Fragment(), null);
        c = insertBefore(a, new Text(), null);
      });

      test('Remove first', () => {
        removeChild(a, b);

        expect(getFirstChild(a)).toBe(c);
        expect(getLastChild(a)).toBe(c);

        expect(getParentNode(b)).toBe(null);
        expect(getPreviousSibling(b)).toBe(null);
        expect(getNextSibling(b)).toBe(null);

        expect(getParentNode(c)).toBe(a);
        expect(getPreviousSibling(c)).toBe(null);
        expect(getNextSibling(c)).toBe(null);
      });

      test('Remove last', () => {
        removeChild(a, c);

        expect(getFirstChild(a)).toBe(b);
        expect(getLastChild(a)).toBe(b);

        expect(getParentNode(b)).toBe(a);
        expect(getPreviousSibling(b)).toBe(null);
        expect(getNextSibling(b)).toBe(null);

        expect(getParentNode(c)).toBe(null);
        expect(getPreviousSibling(c)).toBe(null);
        expect(getNextSibling(c)).toBe(null);
      });
    });

    describe('Element with one Text child and one Fragment child', () => {
      let a: HTMLDivElement;
      let b: Text, c: Fragment;

      beforeEach(() => {
        a = createElement('div');
        b = insertBefore(a, new Text(), null);
        c = insertBefore(a, new Fragment(), null);
      });

      test('Remove first', () => {
        removeChild(a, b);

        expect(getFirstChild(a)).toBe(c);
        expect(getLastChild(a)).toBe(c);

        expect(getParentNode(b)).toBe(null);
        expect(getPreviousSibling(b)).toBe(null);
        expect(getNextSibling(b)).toBe(null);

        expect(getParentNode(c)).toBe(a);
        expect(getPreviousSibling(c)).toBe(null);
        expect(getNextSibling(c)).toBe(null);
      });

      test('Remove last', () => {
        removeChild(a, c);

        expect(getFirstChild(a)).toBe(b);
        expect(getLastChild(a)).toBe(b);

        expect(getParentNode(b)).toBe(a);
        expect(getPreviousSibling(b)).toBe(null);
        expect(getNextSibling(b)).toBe(null);

        expect(getParentNode(c)).toBe(null);
        expect(getPreviousSibling(c)).toBe(null);
        expect(getNextSibling(c)).toBe(null);
      });
    });
  });

  describe('With Fragment container', () => {
    test('Fragment with one Text child', () => {
      const a = new Fragment();
      const b = insertBefore(a, new Text(), null);
      removeChild(a, b);

      expect(getFirstChild(a)).toBe(null);
      expect(getLastChild(a)).toBe(null);

      expect(getParentNode(b)).toBe(null);
      expect(getPreviousSibling(b)).toBe(null);
      expect(getNextSibling(b)).toBe(null);
    });

    // TODO others
  });

  /*----*/

  test('Fragment chain', () => {
    const a = new Fragment();
    const b = insertBefore(a, new Fragment(), null);
    const c = insertBefore(b, new Text(), null);
    removeChild(a, b);

    expect(getFirstChild(a)).toBe(null);
    expect(getLastChild(a)).toBe(null);

    expect(getParentNode(b)).toBe(null);
    expect(getFirstChild(b)).toBe(c);
    expect(getLastChild(b)).toBe(c);

    expect(getParentNode(c)).toBe(b);
  });

  describe('Errors', () => {
    test('Throws when the node is not a child of the given parent node', () => {
      const parentA = createElement('div');
      const parentB = createElement('div');
      const node = insertBefore(parentA, new Text('abc'), null);

      expect((): void => {
        removeChild(parentB, node);
      }).toThrowError('<node> is not a child of this node.');

      // <node> remains attached to its real parent
      expect(parentA.firstChild).toBe(node);
    });

    test('Throws when the node is detached', () => {
      const parent = createElement('div');

      expect((): void => {
        removeChild(parent, new Fragment());
      }).toThrowError('<node> is not a child of this node.');
    });
  });
});
