import { describe, expect, test } from 'vitest';
import { appendChild } from '../../node/node/methods/append-child/append-child.ts';
import { getFirstChild } from '../../node/node/properties/first-child/first-child.ts';
import { getLastChild } from '../../node/node/properties/last-child/last-child.ts';
import { getNextSibling } from '../../node/node/properties/next-sibling/next-sibling.ts';
import { getPreviousSibling } from '../../node/node/properties/previous-sibling/previous-sibling.ts';
import { attachShadow } from '../../shadow-root/methods/attach-shadow/attach-shadow.ts';
import { createText } from '../../text/create-text.ts';
import { createFragment } from '../create-fragment.ts';
import { getFragmentEndFlag } from './get-fragment-end-flag.ts';
import { getFragmentStartFlag } from './get-fragment-start-flag.ts';
import { isFragmentVisible } from './is-fragment-visible.ts';
import { showFragments } from './show-fragments.ts';

describe('showFragments', () => {
  describe('show', () => {
    test('Adds start and end flags to a hidden Fragment', () => {
      const fragment = createFragment();
      const text = appendChild(fragment, createText('abc'));

      showFragments(true, fragment);

      expect(isFragmentVisible(fragment)).toBe(true);
      const startFlag = getFirstChild(fragment);
      expect(startFlag).not.toBe(text);
      expect((startFlag as Comment).data).toBe(getFragmentStartFlag(fragment));
      expect(getNextSibling(startFlag as Comment)).toBe(text);
      expect(getNextSibling(text)).toBe(getLastChild(fragment));
      expect((getLastChild(fragment) as Comment).data).toBe(getFragmentEndFlag(fragment));
    });

    test('Does nothing when the Fragment is already visible', () => {
      const fragment = createFragment();
      const text = appendChild(fragment, createText('abc'));
      showFragments(true, fragment);
      const firstChild = getFirstChild(fragment);

      showFragments(true, fragment);

      expect(getFirstChild(fragment)).toBe(firstChild);
      expect(getNextSibling(firstChild as Comment)).toBe(text);
      expect((getLastChild(fragment) as Comment).data).toBe(getFragmentEndFlag(fragment));
    });

    test('Recurses into nested Fragments', () => {
      const parent = createFragment();
      const child = appendChild(parent, createFragment());

      showFragments(true, parent);

      expect(isFragmentVisible(parent)).toBe(true);
      expect(isFragmentVisible(child)).toBe(true);
    });

    test('Recurses into ShadowRoots', () => {
      const host = document.createElement('div');
      const shadowRoot = attachShadow(host, { mode: 'open' });
      const fragment = appendChild(shadowRoot, createFragment());
      appendChild(fragment, createText('abc'));

      showFragments(true, host);

      expect(isFragmentVisible(fragment)).toBe(true);
    });

    test('Recurses from the document by default', () => {
      const fragment = createFragment();
      appendChild(document.body, fragment);
      appendChild(fragment, createText('abc'));

      showFragments();

      expect(isFragmentVisible(fragment)).toBe(true);
    });

    test('Does nothing on a leaf node', () => {
      const text = createText('abc');

      expect((): void => {
        showFragments(true, text);
      }).not.toThrow();
    });
  });

  describe('hide', () => {
    test('Removes the flags of a visible Fragment', () => {
      const fragment = createFragment();
      const text = appendChild(fragment, createText('abc'));
      showFragments(true, fragment);

      showFragments(false, fragment);

      expect(isFragmentVisible(fragment)).toBe(false);
      expect(getFirstChild(fragment)).toBe(text);
      expect(getLastChild(fragment)).toBe(text);
      expect(getNextSibling(text)).toBe(null);
      expect(getPreviousSibling(text)).toBe(null);
    });

    test('Does nothing when the Fragment is already hidden', () => {
      const fragment = createFragment();
      const text = appendChild(fragment, createText('abc'));

      showFragments(false, fragment);

      expect(getFirstChild(fragment)).toBe(text);
      expect(getLastChild(fragment)).toBe(text);
      expect(getNextSibling(text)).toBe(null);
      expect(getPreviousSibling(text)).toBe(null);
    });

    test('Recurses into nested Fragments', () => {
      const parent = createFragment();
      const child = appendChild(parent, createFragment());
      showFragments(true, parent);

      showFragments(false, parent);

      expect(isFragmentVisible(parent)).toBe(false);
      expect(isFragmentVisible(child)).toBe(false);
      expect(getFirstChild(parent)).toBe(child);
      expect(getFirstChild(child)).toBe(null);
    });
  });
});
