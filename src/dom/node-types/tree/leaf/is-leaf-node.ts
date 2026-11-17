import { isCommentNode } from '../../base/comment/is-comment-node.ts';
import { isTextNode } from '../../base/text/is-text-node.ts';
import type { LeafNode } from './leaf-node.ts';

export function isLeafNode(input: Node): input is LeafNode {
  return isTextNode(input) || isCommentNode(input);
}
