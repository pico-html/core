export function isCommentNode(input: Node): input is Comment {
  return input.nodeType === Node.COMMENT_NODE;
}
