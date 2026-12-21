import { batchUntracked } from '../../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { isLeafNode } from '../../../../composite/leaf/is-leaf-node.ts';
import { isRootNode } from '../../../../composite/root/is-root-node.ts';
import { isDocumentFragmentNode } from '../../../../document-fragment/is-document-fragment-node.ts';
import { getFirstChild, setFirstChild } from '../../properties/first-child/first-child.ts';
import { getLastChild, setLastChild } from '../../properties/last-child/last-child.ts';
import { getNextSibling, setNextSibling } from '../../properties/next-sibling/next-sibling.ts';
import { getParentNode, setParentNode } from '../../properties/parent-node/parent-node.ts';
import {
  getPreviousSibling,
  setPreviousSibling,
} from '../../properties/previous-sibling/previous-sibling.ts';
import { resolveAsChildNodes } from '../../resolve-as/resolve-as-child-nodes.ts';
import { resolveAsParentNode } from '../../resolve-as/resolve-as-parent-node.ts';
import { resolveAsReferenceNode } from '../../resolve-as/resolve-as-reference-node.ts';
import { contains } from '../contains/contains.ts';

export interface InsertBeforeOptions {
  /**
   * Moves the `node` instead of re-inserting it, so that stateful behaviours tied
   * to its position are preserved.
   */
  readonly move?: boolean;
}

/**
 * Inserts `node` before `referenceNode` as a child of a `parentNode`.
 */
export function insertBefore<GNode extends Node>(
  parentNode: Node,
  node: GNode,
  referenceNode: Node | null,
  { move = false }: InsertBeforeOptions = {},
): GNode {
  return batchUntracked((): GNode => {
    const nodeParentNode: ParentNode | null = getParentNode(node);
    const nodePreviousSibling: ChildNode | null = getPreviousSibling(node);
    const nodeNextSibling: ChildNode | null = getNextSibling(node);

    // PERFORM CHECKS

    // check if we may attach <node> to <parentNode>.
    if (isRootNode(node) && !isDocumentFragmentNode(node)) {
      throw new Error('<node> is a root node, therefore, it cannot be attached to another node.');
    }

    // check if <parentNode> may be used as a parent node.
    if (isLeafNode(parentNode)) {
      throw new Error('<parentNode> is a leaf, therefore, it cannot have children.');
    }

    // check if any mutation is necessary (else, we return early)
    if (referenceNode === null) {
      if (
        nodeParentNode === parentNode &&
        getLastChild(nodeParentNode) === (node as unknown as ChildNode)
      ) {
        // <node> is already the last child of <parentNode>, so we have nothing to do
        return node;
      }
    } else {
      // check if <referenceNode> is not a root node.
      if (isRootNode(referenceNode)) {
        throw new Error(
          '<referenceNode> is a root node, therefore, it cannot be used as a reference.',
        );
      }

      // check if <referenceNode> is a child of <parentNode>.
      if (getParentNode(referenceNode) !== parentNode) {
        throw new Error("<referenceNode>'s parent node must be <parentNode>.");
      }

      if (referenceNode === node || nodeNextSibling === referenceNode) {
        // <node> is already before <referenceNode>, so we have nothing to do
        return node;
      }
    }

    // check if there is no circularity
    if (contains(node, parentNode)) {
      throw new Error('The provided <node> is parent of <parentNode> (circular hierarchy).');
    }

    if (isDocumentFragmentNode(node)) {
      // TODO improve later with a faster algorithm
      let child: Node | null = getFirstChild(node);
      while (child !== null) {
        let next: Node | null = getNextSibling(child);
        insertBefore(parentNode, child, referenceNode);
        child = next;
      }
      return node;
    }

    // UPDATE THE INTERNAL STATE

    // "softly" detach <node> from its parent
    if (nodeParentNode !== null) {
      if (nodePreviousSibling === null) {
        // <node> is the first child
        setFirstChild(nodeParentNode, nodeNextSibling);
      } else {
        setNextSibling(nodePreviousSibling, nodeNextSibling);
      }

      if (nodeNextSibling === null) {
        // <node> is the last child
        setLastChild(nodeParentNode, nodePreviousSibling);
      } else {
        setPreviousSibling(nodeNextSibling, nodePreviousSibling);
      }
    }

    // capture the values used to link <node> into <parentNode>, so that they may
    // be restored if the native mutation fails
    const parentNodeLastChild: ChildNode | null =
      referenceNode === null ? getLastChild(parentNode) : null;
    const referenceNodePreviousSibling: ChildNode | null =
      referenceNode === null ? null : getPreviousSibling(referenceNode);

    // update <parentNode> relative to the provided <referenceNode>
    if (referenceNode === null) {
      setPreviousSibling(node, parentNodeLastChild);

      if (parentNodeLastChild === null) {
        // empty list
        setFirstChild(parentNode, node as unknown as ChildNode);
      } else {
        setNextSibling(parentNodeLastChild, node as unknown as ChildNode);
      }

      setLastChild(parentNode, node as unknown as ChildNode);
    } else {
      setPreviousSibling(node, referenceNodePreviousSibling);

      if (referenceNodePreviousSibling === null) {
        // <referenceNode> is first child
        setFirstChild(parentNode, node as unknown as ChildNode);
      } else {
        setNextSibling(referenceNodePreviousSibling, node as unknown as ChildNode);
      }

      setPreviousSibling(referenceNode, node as unknown as ChildNode);
    }

    setNextSibling(node, referenceNode as ChildNode);
    setParentNode(node, parentNode as ParentNode);

    // MUTATE THE DOM

    try {
      // convert <parentNode> as a _resolved_ ParentNode
      const resolvedParentNode: ParentNode | null = resolveAsParentNode(parentNode);

      // verify if parent node exists
      if (resolvedParentNode === null) {
        // <parentNode> resolves to no native Node: <node> is moved into a detached
        // Fragment, so its _resolved_ child Nodes are detached from their native parents
        const resolvedChildNodes: readonly Node[] = resolveAsChildNodes(node, []);

        for (let i: number = 0; i < resolvedChildNodes.length; i++) {
          const resolvedChildNodeParentNode: ParentNode | null = resolvedChildNodes[i].parentNode;
          if (resolvedChildNodeParentNode !== null) {
            resolvedChildNodeParentNode.removeChild(resolvedChildNodes[i]);
          }
        }
      } else {
        // get the _resolved_ child Nodes belonging to <node>
        const resolvedChildNodes: readonly Node[] = resolveAsChildNodes(node, []);

        if (resolvedChildNodes.length > 0) {
          // get the _resolved_ Node relative to <referenceNode>
          const resolvedReferenceNode: Node | null = resolveAsReferenceNode(
            parentNode,
            referenceNode,
          );

          // if the last's node next sibling is the reference node, we may skip the insertion
          const last: Node = resolvedChildNodes[resolvedChildNodes.length - 1];
          if (
            last.parentNode !== resolvedParentNode ||
            last.nextSibling !== resolvedReferenceNode
          ) {
            // insert the Nodes in the DOM.
            const method: 'moveBefore' | 'insertBefore' = move ? 'moveBefore' : 'insertBefore';
            for (let i: number = 0; i < resolvedChildNodes.length; i++) {
              resolvedParentNode[method as 'insertBefore'](
                resolvedChildNodes[i],
                resolvedReferenceNode,
              );
            }
          }
        }
      }
    } catch (error) {
      // the native mutation failed: restore the internal state, <node> is put
      // back where it was
      if (nodeParentNode !== null) {
        if (nodePreviousSibling === null) {
          // <node> was the first child
          setFirstChild(nodeParentNode, node as unknown as ChildNode);
        } else {
          setNextSibling(nodePreviousSibling, node as unknown as ChildNode);
        }

        if (nodeNextSibling === null) {
          // <node> was the last child
          setLastChild(nodeParentNode, node as unknown as ChildNode);
        } else {
          setPreviousSibling(nodeNextSibling, nodePreviousSibling);
        }
      }

      if (referenceNode === null) {
        setLastChild(parentNode, parentNodeLastChild);

        if (parentNodeLastChild === null) {
          // empty list
          setFirstChild(parentNode, null);
        } else {
          setNextSibling(parentNodeLastChild, null);
        }
      } else {
        setPreviousSibling(referenceNode, referenceNodePreviousSibling);

        if (referenceNodePreviousSibling === null) {
          // <referenceNode> was the first child
          setFirstChild(parentNode, referenceNode as ChildNode);
        } else {
          setNextSibling(referenceNodePreviousSibling, referenceNode as ChildNode);
        }
      }

      setPreviousSibling(node, nodePreviousSibling);
      setNextSibling(node, nodeNextSibling);
      setParentNode(node, nodeParentNode);

      throw error;
    }

    return node;
  });
}
