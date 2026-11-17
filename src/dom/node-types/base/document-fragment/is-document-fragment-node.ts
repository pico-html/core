export function isDocumentFragmentNode(input: Node): input is DocumentFragment {
  return input.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
