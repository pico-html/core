export function isTextNode(input: Node): input is Text {
  return input.nodeType === Node.TEXT_NODE;
}
