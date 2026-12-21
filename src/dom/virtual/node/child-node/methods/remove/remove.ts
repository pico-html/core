import { untracked } from '@xstd/signal';
import { removeChild } from '../../../node/methods/remove-child/remove-child.ts';
import { getParentNode } from '../../../node/properties/parent-node/parent-node.ts';

/**
 * Removes `node` from its parent node.
 */
export function remove(node: ChildNode): void {
  return untracked<void>((): void => {
    const parentNode: ParentNode | null = getParentNode(node);
    if (parentNode !== null) {
      removeChild(parentNode, node);
    }
  });
}
