import { batchUntracked } from '../../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { Fragment } from '../../../../fragment/fragment.ts';
import { removeChildren } from '../../../node/methods/remove-children/remove-children.ts';
import { append } from '../append/append.ts';

/**
 * Replaces all children of `node` with `nodes`.
 */
export function replaceChildren(
  node: ParentNode | Fragment,
  nodes: readonly (Node | string)[],
): void {
  return batchUntracked<void>((): void => {
    removeChildren(node);
    append(node, nodes);
  });
}
