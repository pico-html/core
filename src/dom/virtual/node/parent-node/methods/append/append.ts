import { batch } from '@xstd/signal';
import type { Fragment } from '../../../../fragment/fragment.ts';
import { createText } from '../../../../text/create-text.ts';
import { insertBefore } from '../../../node/methods/insert-before/insert-before.ts';

/**
 * Inserts `nodes` after the last child of `node`.
 */
export function append(node: ParentNode | Fragment, nodes: readonly (Node | string)[]): void {
  return batch<void>((): void => {
    for (let i: number = 0; i < nodes.length; i++) {
      const nodeToInsert: Node | string = nodes[i];

      insertBefore(
        node,
        typeof nodeToInsert === 'string' ? createText(nodeToInsert) : nodeToInsert,
        null,
      );
    }
  });
}
