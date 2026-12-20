import { isCommentNode } from '../../comment/is-comment-node.ts';
import { isTextNode } from '../../text/is-text-node.ts';
import type { LeafNode } from './leaf-node.ts';

export function isLeafNode(node: Node): node is LeafNode {
  return isTextNode(node) || isCommentNode(node);
}
