import { batchUntracked } from '../../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { createText } from '../../../../text/create-text.ts';
import { insertBefore } from '../../../node/methods/insert-before/insert-before.ts';
import { removeChild } from '../../../node/methods/remove-child/remove-child.ts';
import { getParentNode } from '../../../node/properties/parent-node/parent-node.ts';

/**
 * Replaces `node` with `nodes`.
 */
export function replaceWith(node: ChildNode, nodes: readonly (Node | string)[]): void {
  return batchUntracked<void>((): void => {
    const parentNode: ParentNode | null = getParentNode(node);

    if (parentNode === null) {
      // <node> does not have a parent, so we have nothing to do
      return;
    }

    for (let i: number = 0; i < nodes.length; i++) {
      const nodeToInsert: Node | string = nodes[i];

      insertBefore(
        parentNode,
        typeof nodeToInsert === 'string' ? createText(nodeToInsert) : nodeToInsert,
        node,
      );
    }

    removeChild(parentNode, node);
  });
}
