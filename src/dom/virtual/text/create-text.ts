import { initNode } from '../node/node/init/init-node.ts';

/**
 * Creates a `Text` node
 */
export function createText(data?: string): Text {
  return initNode(new Text(data));
}
