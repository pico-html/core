import { batchUntracked } from '../../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { getFirstChild } from '../../properties/first-child/first-child.ts';
import { removeChild } from '../remove-child/remove-child.ts';

/**
 * Removes all child nodes from the specified `node`.
 */
export function removeChildren(node: Node): void {
  return batchUntracked<void>((): void => {
    let firstChild: ChildNode | null;
    while ((firstChild = getFirstChild(node)) !== null) {
      removeChild(node, firstChild);
    }
  });
}
