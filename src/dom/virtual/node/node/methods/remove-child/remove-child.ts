import { batchUntracked } from '../../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { setFirstChild } from '../../properties/first-child/first-child.ts';
import { setLastChild } from '../../properties/last-child/last-child.ts';
import { getNextSibling, setNextSibling } from '../../properties/next-sibling/next-sibling.ts';
import { getParentNode, setParentNode } from '../../properties/parent-node/parent-node.ts';
import {
  getPreviousSibling,
  setPreviousSibling,
} from '../../properties/previous-sibling/previous-sibling.ts';
import { resolveAsChildNodes } from '../../resolve-as/resolve-as-child-nodes.ts';
import { resolveAsParentNode } from '../../resolve-as/resolve-as-parent-node.ts';

/**
 * Removes the child `node` from its parent `parentNode` and returns the removed `node`.
 */
export function removeChild<GNode extends Node>(parentNode: Node, node: GNode): GNode {
  return batchUntracked((): GNode => {
    if (getParentNode(node) !== parentNode) {
      throw new Error('<node> is not a child of this node.');
    }

    const nodePreviousSibling: ChildNode | null = getPreviousSibling(node);
    const nodeNextSibling: ChildNode | null = getNextSibling(node);

    // UPDATE THE INTERNAL STATE

    if (nodePreviousSibling === null) {
      // <node> is the first child
      setFirstChild(parentNode, nodeNextSibling);
    } else {
      setNextSibling(nodePreviousSibling, nodeNextSibling);
    }

    if (nodeNextSibling === null) {
      // <node> is the last child
      setLastChild(parentNode, nodePreviousSibling);
    } else {
      setPreviousSibling(nodeNextSibling, nodePreviousSibling);
    }

    setPreviousSibling(node, null);
    setNextSibling(node, null);
    setParentNode(node, null);

    // MUTATE THE DOM

    // convert <parentNode> as a _resolved_ ParentNode
    const resolvedParentNode: ParentNode | null = resolveAsParentNode(parentNode);

    if (resolvedParentNode !== null) {
      // get the _resolved_ Nodes belonging to <node>
      const resolvedChildNodes: readonly Node[] = resolveAsChildNodes(node, []);

      for (let i: number = 0; i < resolvedChildNodes.length; i++) {
        resolvedParentNode.removeChild(resolvedChildNodes[i]);
      }
    }

    return node;
  });
}
