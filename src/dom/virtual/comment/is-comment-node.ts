import { isFragmentNode } from '../fragment/is-fragment-node.ts';

export function isCommentNode(node: Node): node is Comment {
  return node.nodeType === Node.COMMENT_NODE && !isFragmentNode(node);
}
