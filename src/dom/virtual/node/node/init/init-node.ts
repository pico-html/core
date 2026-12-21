import { setFirstChild } from '../properties/first-child/first-child.ts';
import { setLastChild } from '../properties/last-child/last-child.ts';
import { setNextSibling } from '../properties/next-sibling/next-sibling.ts';
import { setParentNode } from '../properties/parent-node/parent-node.ts';
import { setPreviousSibling } from '../properties/previous-sibling/previous-sibling.ts';

/**
 * Initializes the virtual properties of `node` (`parentNode`, `firstChild`, `lastChild`,
 * `previousSibling` and `nextSibling`) to `null`.
 */
export function initNode<GNode extends Node>(node: GNode): GNode {
  setParentNode(node, null);
  setFirstChild(node, null);
  setLastChild(node, null);
  setPreviousSibling(node, null);
  setNextSibling(node, null);
  return node;
}
