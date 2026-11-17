export function isElementNode(input: Node): input is Element {
  return input.nodeType === Node.ELEMENT_NODE;
}
