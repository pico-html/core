import { batchUntracked } from '../../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { createText } from '../../../../text/create-text.ts';
import { insertBefore } from '../../../node/methods/insert-before/insert-before.ts';
import { getNextSibling } from '../../../node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../node/properties/parent-node/parent-node.ts';

/**
 * Inserts `nodes` just after `node`.
 */
export function after(node: ChildNode, nodes: readonly (Node | string)[]): void {
  return batchUntracked<void>((): void => {
    const parentNode: Node | null = getParentNode(node);
    const nextSibling: Node | null = getNextSibling(node);

    if (parentNode === null) {
      throw new Error(
        "<node> does not have a parent; therefore, it's not possible to insert <nodes> after it.",
      );
    }

    for (let i: number = 0; i < nodes.length; i++) {
      const nodeToInsert: Node | string = nodes[i];

      insertBefore(
        parentNode,
        typeof nodeToInsert === 'string' ? createText(nodeToInsert) : nodeToInsert,
        nextSibling,
      );
    }
  });
}
