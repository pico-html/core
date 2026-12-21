import { describe, expect, test, vi } from 'vitest';
import { createDocumentFragment } from '../../../../document-fragment/create-document-fragment.ts';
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

  describe('Early returns', () => {
    test('Returns the node when it is already the last child (referenceNode null)', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Text('b'), null);
      const c = insertBefore(a, new Text('c'), null);

      expect(insertBefore(a, c, null)).toBe(c);

      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);
      expect(a.outerHTML).toBe('<div>bc</div>');
    });

    test('Returns the node when the referenceNode is the node itself', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Text('b'), null);
      const c = insertBefore(a, new Text('c'), null);

      expect(insertBefore(a, b, b)).toBe(b);

      expect(getFirstChild(a)).toBe(b);
      expect(getNextSibling(b)).toBe(c);
      expect(a.outerHTML).toBe('<div>bc</div>');
    });

    test('Returns the node when it is already before the referenceNode', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Text('b'), null);
      const c = insertBefore(a, new Text('c'), null);

      expect(insertBefore(a, b, c)).toBe(b);

      expect(getFirstChild(a)).toBe(b);
      expect(getNextSibling(b)).toBe(c);
      expect(a.outerHTML).toBe('<div>bc</div>');
    });
  });

  describe('ReferenceNode validation', () => {
    test('Throws when the referenceNode is a root node', () => {
      const a = createElement('div');

      expect((): void => {
        insertBefore(a, new Text(), document);
      }).toThrowError(
        '<referenceNode> is a root node, therefore, it cannot be used as a reference.',
      );
    });

    test("Throws when the referenceNode's parent is not the parentNode", () => {
      const a = createElement('div');
      const other = createElement('div');
      const reference = insertBefore(other, new Text('reference'), null);

      expect((): void => {
        insertBefore(a, new Text(), reference);
      }).toThrowError("<referenceNode>'s parent node must be <parentNode>.");
    });

    test('Throws when the referenceNode is the node itself but attached to another node', () => {
      const other = createElement('div');
      const node = insertBefore(other, new Text('node'), null);
      const a = createElement('div');

      expect((): void => {
        insertBefore(a, node, node);
      }).toThrowError("<referenceNode>'s parent node must be <parentNode>.");
    });

    test('Throws when the referenceNode is the next sibling of the node but attached to another node', () => {
      const other = createElement('div');
      const node = insertBefore(other, new Text('node'), null);
      const reference = insertBefore(other, new Text('reference'), null);
      const a = createElement('div');

      expect((): void => {
        insertBefore(a, node, reference);
      }).toThrowError("<referenceNode>'s parent node must be <parentNode>.");
    });
  });

  describe('Reattachment', () => {
    test('Moves a node to the end of its own parent', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Text('b'), null);
      const c = insertBefore(a, new Text('c'), null);
      const d = insertBefore(a, new Text('d'), null);

      insertBefore(a, b, null);

      expect(getFirstChild(a)).toBe(c);
      expect(getNextSibling(c)).toBe(d);
      expect(getNextSibling(d)).toBe(b);
      expect(getLastChild(a)).toBe(b);

      expect(getPreviousSibling(c)).toBe(null);
      expect(getParentNode(b)).toBe(a);
      expect(a.outerHTML).toBe('<div>cdb</div>');
    });

    test('Moves a middle node to another parent', () => {
      const a = createElement('div');
      const b = createElement('div');
      const first = insertBefore(a, new Text('first'), null);
      const node = insertBefore(a, new Text('node'), null);
      const last = insertBefore(a, new Text('last'), null);

      insertBefore(b, node, null);

      // <a> is repaired around the removed node
      expect(getFirstChild(a)).toBe(first);
      expect(getNextSibling(first)).toBe(last);
      expect(getLastChild(a)).toBe(last);
      expect(getPreviousSibling(last)).toBe(first);

      // <node> is attached to <b>
      expect(getFirstChild(b)).toBe(node);
      expect(getLastChild(b)).toBe(node);
      expect(getParentNode(node)).toBe(b);
      expect(getPreviousSibling(node)).toBe(null);
      expect(getNextSibling(node)).toBe(null);
      expect(b.outerHTML).toBe('<div>node</div>');
    });

    test('Moves a last node to another parent', () => {
      const a = createElement('div');
      const b = createElement('div');
      const first = insertBefore(a, new Text('first'), null);
      const node = insertBefore(a, new Text('node'), null);

      insertBefore(b, node, null);

      expect(getFirstChild(a)).toBe(first);
      expect(getLastChild(a)).toBe(first);
      expect(getNextSibling(first)).toBe(null);

      expect(getFirstChild(b)).toBe(node);
      expect(getLastChild(b)).toBe(node);
      expect(b.outerHTML).toBe('<div>node</div>');
    });
  });

  describe('With DocumentFragment node', () => {
    test('Inserts the DocumentFragment children instead of the fragment itself', () => {
      const a = createElement('div');
      const fragment = createDocumentFragment();
      const b = insertBefore(fragment, new Text('b'), null);
      const c = insertBefore(fragment, new Text('c'), null);

      insertBefore(a, fragment, null);

      // children are moved into <a>
      expect(getFirstChild(a)).toBe(b);
      expect(getNextSibling(b)).toBe(c);
      expect(getLastChild(a)).toBe(c);
      expect(getParentNode(b)).toBe(a);
      expect(getParentNode(c)).toBe(a);

      // <fragment> is left empty
      expect(getFirstChild(fragment)).toBe(null);
      expect(getLastChild(fragment)).toBe(null);

      expect(a.outerHTML).toBe('<div>bc</div>');
    });

    test('Inserts the DocumentFragment children before the referenceNode', () => {
      const a = createElement('div');
      const reference = insertBefore(a, new Text('reference'), null);
      const fragment = createDocumentFragment();
      const b = insertBefore(fragment, new Text('b'), null);

      insertBefore(a, fragment, reference);

      expect(getFirstChild(a)).toBe(b);
      expect(getNextSibling(b)).toBe(reference);
      expect(getLastChild(a)).toBe(reference);
      expect(a.outerHTML).toBe('<div>breference</div>');
    });
  });

  describe('Circularity', () => {
    test('Throws when the node is an ancestor of the parentNode', () => {
      const a = createElement('div');
      const b = insertBefore(a, createElement('span'), null);

      expect((): void => {
        insertBefore(b, a, null);
      }).toThrowError('The provided <node> is parent of <parentNode> (circular hierarchy).');
    });

    test('Throws when a populated DocumentFragment is inserted into itself', () => {
      const fragment = createDocumentFragment();
      insertBefore(fragment, new Text('b'), null);
      insertBefore(fragment, new Text('c'), null);

      expect((): void => {
        insertBefore(fragment, fragment, null);
      }).toThrowError('The provided <node> is parent of <parentNode> (circular hierarchy).');
    });
  });

  describe('With a referenceNode having a previous sibling', () => {
    test('Inserts the node between the previous sibling and the referenceNode', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Text('b'), null);
      const c = insertBefore(a, new Text('c'), null);
      const n = insertBefore(a, new Text('n'), c);

      expect(getNextSibling(b)).toBe(n);
      expect(getNextSibling(n)).toBe(c);
      expect(getPreviousSibling(c)).toBe(n);
      expect(getFirstChild(a)).toBe(b);
      expect(getLastChild(a)).toBe(c);
      expect(a.outerHTML).toBe('<div>bnc</div>');
    });
  });

  describe('DOM mutation skip', () => {
    test('Skips the native DOM mutation when the resolved position is unchanged', () => {
      const a = createElement('div');
      const nativeInsertBeforeSpy = vi.spyOn(a, 'insertBefore');
      const fragment = insertBefore(a, new Fragment(), null);
      const node = insertBefore(fragment, new Text('node'), null);
      nativeInsertBeforeSpy.mockClear();

      insertBefore(a, node, fragment);

      // the resolved Nodes are already at their final native position
      expect(nativeInsertBeforeSpy).not.toHaveBeenCalled();

      // <node> moved from <fragment> to <a> in the virtual tree
      expect(getFirstChild(a)).toBe(node);
      expect(getNextSibling(node)).toBe(fragment);
      expect(getFirstChild(fragment)).toBe(null);
      expect(getParentNode(node)).toBe(a);
    });
  });

  describe('Without a resolved native parent', () => {
    test('Detaches the node from the native DOM when moving it into a detached Fragment', () => {
      const a = createElement('div');
      const node = insertBefore(a, new Text('node'), null);

      const fragment = new Fragment();
      insertBefore(fragment, node, null);

      // <node> moved from <a> to <fragment> in the virtual tree
      expect(getParentNode(node)).toBe(fragment);
      expect(getFirstChild(fragment)).toBe(node);
      expect(getFirstChild(a)).toBe(null);

      // <node> is detached from <a> in the native DOM
      expect(node.parentNode).toBe(null);
      expect(a.outerHTML).toBe('<div></div>');
    });
  });

  describe('Native rejection', () => {
    test('Leaves the trees unchanged when the native DOM rejects the insertion', () => {
      const a = createElement('div');
      const node = insertBefore(a, new Text('node'), null);

      expect((): void => {
        insertBefore(document, node, null);
      }).toThrow();

      // <node> remains attached to <a> in both trees
      expect(node.parentNode).toBe(a);
      expect(getParentNode(node)).toBe(a);
      expect(getLastChild(a)).toBe(node);
      expect(a.outerHTML).toBe('<div>node</div>');
    });
  });

  describe('With move option', () => {
    test('Uses moveBefore instead of insertBefore on the native DOM', () => {
      const a = createElement('div');
      const b = insertBefore(a, new Text('b'), null);
      const c = insertBefore(a, new Text('c'), null);

      // happy-dom does not implement moveBefore
      const moveBeforeSpy = vi.fn();
      (a as unknown as { moveBefore: (node: Node, reference: Node | null) => void }).moveBefore =
        moveBeforeSpy;

      insertBefore(a, b, null, { move: true });

      expect(moveBeforeSpy).toHaveBeenCalledExactlyOnceWith(b, null);
      expect(getLastChild(a)).toBe(b);
      expect(getNextSibling(c)).toBe(b);
    });
  });
});
