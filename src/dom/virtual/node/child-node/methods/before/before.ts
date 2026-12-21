import { batchUntracked } from '../../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { createText } from '../../../../text/create-text.ts';
import { insertBefore } from '../../../node/methods/insert-before/insert-before.ts';
import { removeChild } from '../../../node/methods/remove-child/remove-child.ts';
import { getFirstChild } from '../../../node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../node/properties/parent-node/parent-node.ts';
import { getPreviousSibling } from '../../../node/properties/previous-sibling/previous-sibling.ts';

/**
 * Inserts `nodes` just before `node`.
 */
export function before(node: ChildNode, nodes: readonly (Node | string)[]): void {
  return batchUntracked<void>((): void => {
    const parentNode: Node | null = getParentNode(node);

    if (parentNode === null) {
      throw new Error(
        "<node> does not have a parent; therefore, it's not possible to insert <nodes> before it.",
      );
    }

    // <node> may be re-inserted as one of <nodes>: compute its insertion anchor now,
    // from its first preceding sibling not included in <nodes>
    let previousSibling: ChildNode | null = getPreviousSibling(node);

    while (previousSibling !== null && nodes.includes(previousSibling)) {
      previousSibling = getPreviousSibling(previousSibling);
    }

    // detach the children of <parentNode> included in <nodes>: they are re-inserted
    // below, at their position within <nodes> (like the DOM spec's conversion into a fragment)
    for (let i: number = 0; i < nodes.length; i++) {
      const nodeToInsert: Node | string = nodes[i];

      if (typeof nodeToInsert !== 'string' && getParentNode(nodeToInsert) === parentNode) {
        removeChild(parentNode, nodeToInsert);
      }
    }

    // insertion anchor: the sibling preceding <node> (its next sibling once the included
    // nodes are detached), or the first child of <parentNode>
    const anchor: Node | null =
      previousSibling === null ? getFirstChild(parentNode) : getNextSibling(previousSibling);

    for (let i: number = 0; i < nodes.length; i++) {
      const nodeToInsert: Node | string = nodes[i];

      insertBefore(
        parentNode,
        typeof nodeToInsert === 'string' ? createText(nodeToInsert) : nodeToInsert,
        anchor,
      );
    }
  });
}
