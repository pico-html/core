import { insertBefore } from '../insert-before/insert-before.ts';

/**
 * Adds `node` at the end of the `parentNode` children's list and returns the added `node`.
 */
export function appendChild<GNode extends Node>(parentNode: Node, node: GNode): GNode {
  return insertBefore(parentNode, node, null);
}
