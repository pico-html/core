import { signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../virtual/fragment/fragment.ts';
import { getFirstChild } from '../../../virtual/node/node/properties/first-child/first-child.ts';
import { getParentNode } from '../../../virtual/node/node/properties/parent-node/parent-node.ts';
import { text } from '../../from/text/text.ts';
import { bootstrap } from './bootstrap.ts';

describe('bootstrap', () => {
  test('Inserts the template node into the document body by default', () => {
    const undo = bootstrap((): Node => {
      const div: HTMLDivElement = document.createElement('div');
      div.setAttribute('data-bootstrap-test', '');
      return div;
    });

    expect(document.body.querySelector('div[data-bootstrap-test]')).not.toBe(null);

    undo();

    expect(document.body.querySelector('div[data-bootstrap-test]')).toBe(null);
  });

  test('Inserts the template node before the provided reference node', () => {
    const parentNode: HTMLDivElement = document.createElement('div');
    const reference: HTMLDivElement = document.createElement('div');
    reference.setAttribute('data-reference', '');
    parentNode.appendChild(reference);

    const inserted: HTMLDivElement = document.createElement('div');
    inserted.setAttribute('data-inserted', '');

    const undo = bootstrap((): Node => inserted, { parentNode, referenceNode: reference });

    expect(parentNode.firstChild).toBe(inserted);
    expect(inserted.nextSibling).toBe(reference);

    undo();

    expect(getParentNode(inserted)).toBe(null);
  });

  test('Wraps document fragments into a virtual Fragment', () => {
    const parentNode: HTMLDivElement = document.createElement('div');

    const undo = bootstrap(
      (): Node => {
        const fragment: DocumentFragment = document.createDocumentFragment();
        fragment.appendChild(document.createElement('span'));
        fragment.appendChild(document.createElement('b'));
        return fragment;
      },
      { parentNode },
    );

    // the fragment children are resolved into the native DOM (transparent container)
    expect(parentNode.firstElementChild).toBeInstanceOf(HTMLSpanElement);
    expect(parentNode.lastElementChild!.tagName).toBe('B');

    // the children are virtually owned by a wrapper Fragment, not by the parent node
    const wrapper: Node = getParentNode(parentNode.firstElementChild!)!;

    expect(wrapper).toBeInstanceOf(Fragment);
    expect(getParentNode(wrapper)).toBe(parentNode);

    undo();

    // the wrapper is removed with its resolved children
    expect(parentNode.firstElementChild).toBe(null);
    expect(getParentNode(wrapper)).toBe(null);
  });

  test('Removes the inserted node when the undo function is called', () => {
    const parentNode: HTMLDivElement = document.createElement('div');
    const inserted: HTMLSpanElement = document.createElement('span');

    const undo = bootstrap((): Node => inserted, { parentNode });

    expect(getParentNode(inserted)).toBe(parentNode);

    undo();

    expect(getParentNode(inserted)).toBe(null);
    expect(getFirstChild(parentNode)).toBe(null);
  });

  test('Stops the template effects when the undo function is called', () => {
    const value = signal('a');
    const parentNode: HTMLDivElement = document.createElement('div');

    const undo = bootstrap((): Node => text`value: ${value}`, { parentNode });

    // the reactive text node is resolved natively inside the parent node
    const reactiveTextNode: Text = parentNode.lastChild as Text;

    expect(reactiveTextNode.data).toBe('a');

    value.set('b');

    expect(reactiveTextNode.data).toBe('b');

    undo();

    value.set('c');

    // the effect stopped with the destroyed nodes: the text is frozen
    expect(reactiveTextNode.data).toBe('b');
  });
});
