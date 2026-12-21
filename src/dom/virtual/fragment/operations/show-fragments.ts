import { batchUntracked } from '../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { createComment } from '../../comment/create-comment.ts';
import { isLeafNode } from '../../composite/leaf/is-leaf-node.ts';
import { isElementNode } from '../../element/is-element-node.ts';
import { insertBefore } from '../../node/node/methods/insert-before/insert-before.ts';
import { removeChild } from '../../node/node/methods/remove-child/remove-child.ts';
import { getFirstChild } from '../../node/node/properties/first-child/first-child.ts';
import { getLastChild } from '../../node/node/properties/last-child/last-child.ts';
import { getNextSibling } from '../../node/node/properties/next-sibling/next-sibling.ts';
import { isFragmentNode } from '../is-fragment-node.ts';
import { getFragmentEndFlag } from './get-fragment-end-flag.ts';
import { getFragmentStartFlag } from './get-fragment-start-flag.ts';
import { isFragmentVisible } from './is-fragment-visible.ts';

/**
 * Shows or hides every `Fragment` found in the tree starting at `node`.
 *
 * A `Fragment` is shown when surrounded by its start and end flags, as expected
 * by `isFragmentVisible`.
 *
 * @param show Shows the `Fragment`s when `true`, hides them when `false`.
 * @param node The root of the tree to process.
 */
export function showFragments(show: boolean = true, node: Node = document): void {
  return batchUntracked((): void => {
    if (isFragmentNode(node)) {
      if (show) {
        if (!isFragmentVisible(node)) {
          insertBefore(node, createComment(getFragmentStartFlag(node)), getFirstChild(node));
          insertBefore(node, createComment(getFragmentEndFlag(node)), null);
        }
      } else {
        if (isFragmentVisible(node)) {
          removeChild(node, getFirstChild(node)!);
          removeChild(node, getLastChild(node)!);
        }
      }
    }

    if (isElementNode(node) && node.shadowRoot !== null) {
      showFragments(show, node.shadowRoot);
    }

    if (!isLeafNode(node)) {
      let child: ChildNode | null = getFirstChild(node);
      while (child !== null) {
        showFragments(show, child);
        child = getNextSibling(child);
      }
    }
  });
}
