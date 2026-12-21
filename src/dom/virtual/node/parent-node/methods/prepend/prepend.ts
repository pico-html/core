import { batchUntracked } from '../../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import type { Fragment } from '../../../../fragment/fragment.ts';
import { createText } from '../../../../text/create-text.ts';
import { insertBefore } from '../../../node/methods/insert-before/insert-before.ts';
import { getFirstChild } from '../../../node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../node/properties/next-sibling/next-sibling.ts';

/**
 * Inserts `nodes` before the first child of `node`.
 */
export function prepend(node: ParentNode | Fragment, nodes: readonly (Node | string)[]): void {
  return batchUntracked<void>((): void => {
    // insertion anchor: the first child not included in <nodes> (the children included
    // in <nodes> are re-inserted below, at their position within <nodes>)
    let anchor: ChildNode | null = getFirstChild(node);

    while (anchor !== null && nodes.includes(anchor)) {
      anchor = getNextSibling(anchor);
    }

    for (let i: number = 0; i < nodes.length; i++) {
      const nodeToInsert: Node | string = nodes[i];

      insertBefore(
        node,
        typeof nodeToInsert === 'string' ? createText(nodeToInsert) : nodeToInsert,
        anchor,
      );
    }
  });
}
