import { batchUntracked } from '../../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { createText } from '../../../../text/create-text.ts';
import { insertBefore } from '../../../node/methods/insert-before/insert-before.ts';
import { removeChild } from '../../../node/methods/remove-child/remove-child.ts';
import { getNextSibling } from '../../../node/properties/next-sibling/next-sibling.ts';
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

    // <node> may be re-inserted as one of its own replacements, so the insertion
    // anchor is its first following sibling not included in <nodes>
    let anchor: ChildNode | null = getNextSibling(node);

    while (anchor !== null && nodes.includes(anchor)) {
      anchor = getNextSibling(anchor);
    }

    const isSelfReplacing: boolean = nodes.includes(node);

    if (isSelfReplacing) {
      // <node> is one of its own replacements: it is detached now and re-inserted
      // below, at its position within <nodes>
      removeChild(parentNode, node);
    }

    for (let i: number = 0; i < nodes.length; i++) {
      const nodeToInsert: Node | string = nodes[i];

      insertBefore(
        parentNode,
        typeof nodeToInsert === 'string' ? createText(nodeToInsert) : nodeToInsert,
        anchor,
      );
    }

    if (!isSelfReplacing) {
      removeChild(parentNode, node);
    }
  });
}
