import { describe, expect, test } from 'vitest';
import { createComment } from '../../comment/create-comment.ts';
import { appendChild } from '../../node/node/methods/append-child/append-child.ts';
import { setFirstChild } from '../../node/node/properties/first-child/first-child.ts';
import { createText } from '../../text/create-text.ts';
import { createFragment } from '../create-fragment.ts';
import { getFragmentEndFlag } from './get-fragment-end-flag.ts';
import { getFragmentStartFlag } from './get-fragment-start-flag.ts';
import { isFragmentVisible } from './is-fragment-visible.ts';

describe('isFragmentVisible', () => {
  test('Returns false for an empty Fragment', () => {
    const fragment = createFragment();

    expect(isFragmentVisible(fragment)).toBe(false);
  });

  test('Returns false when the first child is not a Comment', () => {
    const fragment = createFragment();
    appendChild(fragment, createText('abc'));

    expect(isFragmentVisible(fragment)).toBe(false);
  });

  test('Returns false when the first child is a Comment with unexpected data', () => {
    const fragment = createFragment();
    appendChild(fragment, createComment('unexpected'));

    expect(isFragmentVisible(fragment)).toBe(false);
  });

  test('Returns false when the last child is not a Comment', () => {
    const fragment = createFragment();
    appendChild(fragment, createComment(getFragmentStartFlag(fragment)));
    appendChild(fragment, createText('abc'));

    expect(isFragmentVisible(fragment)).toBe(false);
  });

  test('Returns false when the last child is a Comment with unexpected data', () => {
    const fragment = createFragment();
    appendChild(fragment, createComment(getFragmentStartFlag(fragment)));
    appendChild(fragment, createComment('unexpected'));

    expect(isFragmentVisible(fragment)).toBe(false);
  });

  test('Returns false when the start flag is alone (it is also the last child)', () => {
    const fragment = createFragment();
    appendChild(fragment, createComment(getFragmentStartFlag(fragment)));

    expect(isFragmentVisible(fragment)).toBe(false);
  });

  test('Returns false when the Fragment has no last child', () => {
    // corrupted state: a first child without a last child
    const fragment = createFragment();
    setFirstChild(fragment, createComment(getFragmentStartFlag(fragment)));

    expect(isFragmentVisible(fragment)).toBe(false);
  });

  test('Returns true when surrounded by start and end flags', () => {
    const fragment = createFragment();
    appendChild(fragment, createComment(getFragmentStartFlag(fragment)));
    appendChild(fragment, createText('abc'));
    appendChild(fragment, createComment(getFragmentEndFlag(fragment)));

    expect(isFragmentVisible(fragment)).toBe(true);
  });
});
