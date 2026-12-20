import { isFragmentNode } from '../fragment/is-fragment-node.ts';

/**
 * Returns `true` if `node` is a `Comment` node.
 */
export function isCommentNode(node: Node): node is Comment {
  return node.nodeType === Node.COMMENT_NODE && !isFragmentNode(node);
}
