import { initNode } from '../node/node/init/init-node.ts';

/**
 * Creates a `Comment` node
 */
export function createComment(data?: string): Comment {
  return initNode(new Comment(data));
}
