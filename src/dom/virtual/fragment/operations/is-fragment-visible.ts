import { isCommentNode } from '../../comment/is-comment-node.ts';
import { getFirstChild } from '../../node/node/properties/first-child/first-child.ts';
import { getLastChild } from '../../node/node/properties/last-child/last-child.ts';
import type { Fragment } from '../fragment.ts';
import { getFragmentEndFlag } from './get-fragment-end-flag.ts';
import { getFragmentStartFlag } from './get-fragment-start-flag.ts';

/**
 * Returns `true` if `fragment` is surrounded by its start and end flags.
 *
 * @reactive
 */
export function isFragmentVisible(fragment: Fragment): boolean {
  const firstChild: ChildNode | null = getFirstChild(fragment);
  const lastChild: ChildNode | null = getLastChild(fragment);

  return (
    firstChild !== null &&
    isCommentNode(firstChild) &&
    firstChild.data === getFragmentStartFlag(fragment) &&
    lastChild !== null &&
    isCommentNode(lastChild) &&
    lastChild.data === getFragmentEndFlag(fragment)
  );
}
