import { initNode } from '../node/node/init/init-node.ts';

/**
 * Creates a `DocumentFragment` node.
 */
export function createDocumentFragment(): DocumentFragment {
  return initNode(new DocumentFragment());
}
