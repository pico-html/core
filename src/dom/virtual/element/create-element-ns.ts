import { initNode } from '../node/node/init/init-node.ts';

/**
 * Creates an `Element` node.
 */
export function createElementNS(
  namespaceURI: string | null,
  qualifiedName: string,
  options?: ElementCreationOptions,
): Element {
  return initNode(document.createElementNS(namespaceURI, qualifiedName, options));
}
