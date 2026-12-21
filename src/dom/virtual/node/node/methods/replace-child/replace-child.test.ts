import { beforeEach, describe, expect, test, vi } from 'vitest';
import { createDocumentFragment } from '../../../../document-fragment/create-document-fragment.ts';
import { Fragment } from '../../../../fragment/fragment.ts';
import { getFirstChild } from '../../properties/first-child/first-child.ts';
import { getLastChild } from '../../properties/last-child/last-child.ts';
import { getNextSibling } from '../../properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../../properties/previous-sibling/previous-sibling.ts';
import { insertBefore } from '../insert-before/insert-before.ts';
import { replaceChild } from './replace-child.ts';

describe('replaceChild', () => {
  describe('With Element container', () => {
    describe('Replacing a middle Text child', () => {
      let parent: HTMLDivElement;
      let previous: Text, child: Text, next: Text;
      let node: Text;
      let result: Text;

      beforeEach(() => {
        parent = document.createElement('div');
        previous = insertBefore(parent, new Text('previous'), null);
        child = insertBefore(parent, new Text('child'), null);
        next = insertBefore(parent, new Text('next'), null);
        node = new Text('node');

        result = replaceChild(parent, node, child);
      });

      test('Returns the replaced child', () => {
        expect(result).toBe(child);
      });

      test('Inserts the node at the child position', () => {
        expect(getFirstChild(parent)).toBe(previous);
        expect(getNextSibling(previous)).toBe(node);
        expect(getNextSibling(node)).toBe(next);
        expect(getLastChild(parent)).toBe(next);

        expect(getParentNode(node)).toBe(parent);
        expect(getPreviousSibling(node)).toBe(previous);
      });

      test('Detaches the child', () => {
        expect(getParentNode(child)).toBe(null);
        expect(getPreviousSibling(child)).toBe(null);
        expect(getNextSibling(child)).toBe(null);
      });

      test('Updates the native DOM', () => {
        expect(parent.outerHTML).toBe('<div>previousnodenext</div>');
        expect(child.parentNode).toBe(null);
      });
    });

    test('Replaces the first child', () => {
      const parent = document.createElement('div');
      const child = insertBefore(parent, new Text('child'), null);
      const last = insertBefore(parent, new Text('last'), null);
      const node = new Text('node');

      expect(replaceChild(parent, node, child)).toBe(child);

      expect(getFirstChild(parent)).toBe(node);
      expect(getNextSibling(node)).toBe(last);
      expect(getPreviousSibling(last)).toBe(node);
      expect(parent.outerHTML).toBe('<div>nodelast</div>');
    });

    test('Replaces the last child', () => {
      const parent = document.createElement('div');
      const first = insertBefore(parent, new Text('first'), null);
      const child = insertBefore(parent, new Text('child'), null);
      const node = new Text('node');

      replaceChild(parent, node, child);

      expect(getLastChild(parent)).toBe(node);
      expect(getNextSibling(first)).toBe(node);
      expect(getPreviousSibling(node)).toBe(first);
      expect(parent.outerHTML).toBe('<div>firstnode</div>');
    });

    test('Replaces a Text child with a Fragment', () => {
      const parent = document.createElement('div');
      const child = insertBefore(parent, new Text('child'), null);
      const fragment = new Fragment();

      replaceChild(parent, fragment, child);

      expect(getFirstChild(parent)).toBe(fragment);
      expect(getLastChild(parent)).toBe(fragment);
      expect(getParentNode(fragment)).toBe(parent);
      expect(getParentNode(child)).toBe(null);
    });

    test('Replaces a Fragment child with a Text', () => {
      const parent = document.createElement('div');
      const fragment = insertBefore(parent, new Fragment(), null);
      const inner = insertBefore(fragment, new Text('inner'), null);
      const node = new Text('node');

      replaceChild(parent, node, fragment);

      expect(getFirstChild(parent)).toBe(node);
      expect(getLastChild(parent)).toBe(node);
      expect(getParentNode(fragment)).toBe(null);

      // <fragment> is detached but keeps its own children (see removeChild)
      expect(getFirstChild(fragment)).toBe(inner);
      expect(getParentNode(inner)).toBe(fragment);

      expect(parent.outerHTML).toBe('<div>node</div>');
    });

    test('Replaces a child with a Text from another parent', () => {
      const parentA = document.createElement('div');
      const parentB = document.createElement('div');
      const child = insertBefore(parentA, new Text('child'), null);
      const node = insertBefore(parentB, new Text('node'), null);

      replaceChild(parentA, node, child);

      // <child> is detached
      expect(getParentNode(child)).toBe(null);

      // <node> moved from <parentB> to <parentA>
      expect(getFirstChild(parentA)).toBe(node);
      expect(getLastChild(parentA)).toBe(node);
      expect(getParentNode(node)).toBe(parentA);
      expect(getFirstChild(parentB)).toBe(null);
      expect(parentA.outerHTML).toBe('<div>node</div>');
    });

    test('Replaces a child with a node from the same parent', () => {
      const parent = document.createElement('div');
      const a = insertBefore(parent, new Text('a'), null);
      const b = insertBefore(parent, new Text('b'), null);
      const child = insertBefore(parent, new Text('child'), null);

      replaceChild(parent, a, child);

      expect(getFirstChild(parent)).toBe(b);
      expect(getNextSibling(b)).toBe(a);
      expect(getLastChild(parent)).toBe(a);
      expect(getParentNode(child)).toBe(null);
      expect(parent.outerHTML).toBe('<div>ba</div>');
    });

    test('Replaces a child with its next sibling', () => {
      const parent = document.createElement('div');
      const child = insertBefore(parent, new Text('child'), null);
      const node = insertBefore(parent, new Text('node'), null);

      replaceChild(parent, node, child);

      expect(getFirstChild(parent)).toBe(node);
      expect(getLastChild(parent)).toBe(node);
      expect(getParentNode(child)).toBe(null);
      expect(parent.outerHTML).toBe('<div>node</div>');
    });

    test('Replaces a child with its previous sibling', () => {
      const parent = document.createElement('div');
      const node = insertBefore(parent, new Text('node'), null);
      const child = insertBefore(parent, new Text('child'), null);

      replaceChild(parent, node, child);

      expect(getFirstChild(parent)).toBe(node);
      expect(getLastChild(parent)).toBe(node);
      expect(getParentNode(child)).toBe(null);
      expect(parent.outerHTML).toBe('<div>node</div>');
    });

    test('Returns the child when the node is the child itself', () => {
      const parent = document.createElement('div');
      const first = insertBefore(parent, new Text('first'), null);
      const child = insertBefore(parent, new Text('child'), null);

      expect(replaceChild(parent, child, child)).toBe(child);

      expect(getFirstChild(parent)).toBe(first);
      expect(getLastChild(parent)).toBe(child);
      expect(getNextSibling(first)).toBe(child);
      expect(parent.outerHTML).toBe('<div>firstchild</div>');
    });

    test('Flattens a DocumentFragment node at the child position', () => {
      const parent = document.createElement('div');
      const first = insertBefore(parent, new Text('first'), null);
      const child = insertBefore(parent, new Text('child'), null);
      const last = insertBefore(parent, new Text('last'), null);
      const fragment = createDocumentFragment();
      const a = insertBefore(fragment, new Text('a'), null);
      const b = insertBefore(fragment, new Text('b'), null);

      replaceChild(parent, fragment, child);

      expect(getNextSibling(first)).toBe(a);
      expect(getNextSibling(a)).toBe(b);
      expect(getNextSibling(b)).toBe(last);
      expect(getParentNode(a)).toBe(parent);
      expect(getParentNode(b)).toBe(parent);
      expect(getFirstChild(fragment)).toBe(null);
      expect(parent.outerHTML).toBe('<div>firstablast</div>');
    });

    test('Flattens a DocumentFragment node replacing the only child', () => {
      const parent = document.createElement('div');
      const child = insertBefore(parent, new Text('child'), null);
      const fragment = createDocumentFragment();
      const a = insertBefore(fragment, new Text('a'), null);
      const b = insertBefore(fragment, new Text('b'), null);

      replaceChild(parent, fragment, child);

      expect(getFirstChild(parent)).toBe(a);
      expect(getNextSibling(a)).toBe(b);
      expect(getLastChild(parent)).toBe(b);
      expect(getParentNode(a)).toBe(parent);
      expect(getParentNode(b)).toBe(parent);
      expect(getFirstChild(fragment)).toBe(null);
      expect(getLastChild(fragment)).toBe(null);
      expect(parent.outerHTML).toBe('<div>ab</div>');
    });

    test('Flattens a DocumentFragment node replacing the last child', () => {
      const parent = document.createElement('div');
      const first = insertBefore(parent, new Text('first'), null);
      const child = insertBefore(parent, new Text('child'), null);
      const fragment = createDocumentFragment();
      const a = insertBefore(fragment, new Text('a'), null);

      replaceChild(parent, fragment, child);

      expect(getFirstChild(parent)).toBe(first);
      expect(getNextSibling(first)).toBe(a);
      expect(getLastChild(parent)).toBe(a);
      expect(getParentNode(a)).toBe(parent);
      expect(getFirstChild(fragment)).toBe(null);
      expect(parent.outerHTML).toBe('<div>firsta</div>');
    });

    test('Moves a node having a previous sibling', () => {
      const parentA = document.createElement('div');
      const parentB = document.createElement('div');
      const child = insertBefore(parentA, new Text('child'), null);
      const previousSibling = insertBefore(parentB, new Text('previous'), null);
      const node = insertBefore(parentB, new Text('node'), null);

      replaceChild(parentA, node, child);

      // <parentB> is repaired around the removed node
      expect(getFirstChild(parentB)).toBe(previousSibling);
      expect(getLastChild(parentB)).toBe(previousSibling);
      expect(getNextSibling(previousSibling)).toBe(null);

      // <node> replaced <child> in <parentA>
      expect(getFirstChild(parentA)).toBe(node);
      expect(getLastChild(parentA)).toBe(node);
      expect(getParentNode(node)).toBe(parentA);
      expect(parentA.outerHTML).toBe('<div>node</div>');
      expect(parentB.outerHTML).toBe('<div>previous</div>');
    });

    test('Keeps the node in place when it already precedes the child next sibling', () => {
      const parent = document.createElement('div');
      const first = insertBefore(parent, new Text('first'), null);
      const node = insertBefore(parent, new Text('node'), null);
      const child = insertBefore(parent, new Text('child'), null);
      const last = insertBefore(parent, new Text('last'), null);

      replaceChild(parent, node, child);

      expect(getFirstChild(parent)).toBe(first);
      expect(getNextSibling(first)).toBe(node);
      expect(getNextSibling(node)).toBe(last);
      expect(getLastChild(parent)).toBe(last);
      expect(getParentNode(child)).toBe(null);
      expect(parent.outerHTML).toBe('<div>firstnodelast</div>');
    });
  });

  describe('With Fragment container', () => {
    test('Replaces a Text child', () => {
      const parent = new Fragment();
      const child = insertBefore(parent, new Text('child'), null);
      const node = new Text('node');

      replaceChild(parent, node, child);

      expect(getFirstChild(parent)).toBe(node);
      expect(getLastChild(parent)).toBe(node);
      expect(getParentNode(node)).toBe(parent);
      expect(getParentNode(child)).toBe(null);
    });
  });

  describe('Without a resolved native parent', () => {
    test('Detaches the node from the native DOM when replacing a child of a detached Fragment', () => {
      const a = document.createElement('div');
      const node = insertBefore(a, new Text('node'), null);

      const parent = new Fragment();
      const child = insertBefore(parent, new Text('child'), null);

      replaceChild(parent, node, child);

      // <node> moved from <a> to <parent> in the virtual tree
      expect(getParentNode(node)).toBe(parent);
      expect(getFirstChild(parent)).toBe(node);
      expect(getParentNode(child)).toBe(null);
      expect(getFirstChild(a)).toBe(null);

      // <node> is detached from <a> in the native DOM
      expect(node.parentNode).toBe(null);
      expect(a.outerHTML).toBe('<div></div>');
    });

    test('Detaches the DocumentFragment children when replacing a child of a detached Fragment', () => {
      const parent = new Fragment();
      const child = insertBefore(parent, new Text('child'), null);

      const fragment = createDocumentFragment();
      const text = insertBefore(fragment, new Text('node'), null);

      replaceChild(parent, fragment, child);

      // <fragment> is flattened: <text> belongs to <parent> in the virtual tree
      expect(getParentNode(text)).toBe(parent);
      expect(getFirstChild(parent)).toBe(text);
      expect(getParentNode(fragment)).toBe(null);
      expect(getFirstChild(fragment)).toBe(null);

      // <text> is detached from <fragment> in the native DOM
      expect(text.parentNode).toBe(null);
      expect(fragment.childNodes.length).toBe(0);
    });
  });

  describe('With the node as the child next sibling', () => {
    test('Performs no native mutation when replacing a child with the following sibling Fragment', () => {
      const parent = document.createElement('div');
      const old = insertBefore(parent, new Text('old'), null);
      const fragment = insertBefore(parent, new Fragment(), null);
      insertBefore(fragment, new Text('a'), null);
      insertBefore(fragment, new Text('b'), null);

      const nativeInsertBeforeSpy = vi.spyOn(parent, 'insertBefore');

      replaceChild(parent, fragment, old);

      // the _resolved_ Nodes are already at their final native position
      expect(nativeInsertBeforeSpy).not.toHaveBeenCalled();

      expect(getFirstChild(parent)).toBe(fragment);
      expect(getParentNode(old)).toBe(null);
      expect(parent.outerHTML).toBe('<div>ab</div>');
    });

    test('Keeps the native order when replacing a child resolving to no native node', () => {
      const parent = document.createElement('div');
      const empty = insertBefore(parent, new Fragment(), null);
      const fragment = insertBefore(parent, new Fragment(), null);
      insertBefore(fragment, new Text('a'), null);
      insertBefore(fragment, new Text('b'), null);

      replaceChild(parent, fragment, empty);

      expect(getFirstChild(parent)).toBe(fragment);
      expect(getParentNode(empty)).toBe(null);
      expect(getParentNode(fragment)).toBe(parent);

      // the native order mirrors the virtual one: [a, b]
      expect(parent.outerHTML).toBe('<div>ab</div>');
    });
  });

  describe('Errors', () => {
    test('Throws when the child is not a child of the given parent node', () => {
      const parentA = document.createElement('div');
      const parentB = document.createElement('div');
      const child = insertBefore(parentA, new Text('child'), null);

      expect((): void => {
        replaceChild(parentB, new Text('node'), child);
      }).toThrowError('<node> is not a child of this node.');

      // <child> remains attached to its real parent
      expect(parentA.firstChild).toBe(child);
    });

    test('Throws when the node is an ancestor of the parentNode', () => {
      const a = document.createElement('div');
      const b = insertBefore(a, document.createElement('span'), null);
      const child = insertBefore(b, new Text('child'), null);

      expect((): void => {
        replaceChild(b, a, child);
      }).toThrowError('The provided <node> is parent of <parentNode> (circular hierarchy).');

      // <child> remains attached
      expect(b.firstChild).toBe(child);
    });

    test('Throws when the node is a root node', () => {
      const parent = document.createElement('div');
      const child = insertBefore(parent, new Text('child'), null);

      expect((): void => {
        replaceChild(parent, document, child);
      }).toThrowError('<node> is a root node, therefore, it cannot be attached to another node.');

      // <child> remains attached
      expect(parent.firstChild).toBe(child);
    });

    test('Leaves the trees unchanged when the native DOM rejects the replacement', () => {
      const html = document.documentElement;
      const node = new Text('x');

      expect((): void => {
        replaceChild(document, node, html);
      }).toThrow();

      // <html> remains attached to the document in both trees
      expect(document.documentElement).toBe(html);
      expect(getParentNode(html)).toBe(document);

      // <node> remains detached in both trees
      expect(node.parentNode).toBe(null);
      expect(getParentNode(node)).toBe(null);
    });
  });
});
