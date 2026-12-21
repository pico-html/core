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

    if (parentNode === null) {
      throw new Error(
        "<node> does not have a parent; therefore, it's not possible to insert <nodes> after it.",
      );
    }

    // insertion anchor: the first following sibling of <node> not included in <nodes>
    // (<node> and its following siblings included in <nodes> are re-inserted below,
    // at their position within <nodes>)
    let anchor: ChildNode | null = getNextSibling(node);

    while (anchor !== null && nodes.includes(anchor)) {
      anchor = getNextSibling(anchor);
    }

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
