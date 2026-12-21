import { batchUntracked } from '../../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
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

/**
 * Replaces the `child` of `parentNode` with `node` and returns the replaced `child`.
 */
export function replaceChild<GNode extends Node>(
  parentNode: Node,
  node: Node,
  child: GNode,
): GNode {
  return batchUntracked((): GNode => {
    const childPreviousSibling: ChildNode | null = getPreviousSibling(child);
    const childNextSibling: ChildNode | null = getNextSibling(child);

    const nodeParentNode: ParentNode | null = getParentNode(node);
    const nodePreviousSibling: ChildNode | null = getPreviousSibling(node);
    const nodeNextSibling: ChildNode | null = getNextSibling(node);

    // PERFORM CHECKS

    // check if <child> is a child of <parentNode>.
    if (getParentNode(child) !== parentNode) {
      throw new Error('<node> is not a child of this node.');
    }

    if (node === child) {
      // <node> and <child> are the same node, so we have nothing to do
      return child;
    }

    // check if we may attach <node> to <parentNode>.
    if (isRootNode(node) && !isDocumentFragmentNode(node)) {
      throw new Error('<node> is a root node, therefore, it cannot be attached to another node.');
    }

    // check if there is no circularity
    if (contains(node, parentNode)) {
      throw new Error('The provided <node> is parent of <parentNode> (circular hierarchy).');
    }

    // resolve the Nodes belonging to <child> and <node> before any mutation
    const resolvedChildNodes: readonly Node[] = resolveAsChildNodes(child, []);
    const resolvedNodeChildNodes: readonly Node[] = resolveAsChildNodes(node, []);

    // MUTATE THE DOM

    // mutating the native DOM before updating the internal state ensures that a
    // native rejection (ex: an unallowed hierarchy) leaves both trees unchanged

    // convert <parentNode> as a _resolved_ ParentNode
    const resolvedParentNode: ParentNode | null = resolveAsParentNode(parentNode);

    if (resolvedParentNode === null) {
      // <parentNode> resolves to no native Node: <node> is moved into a detached
      // Fragment, so its _resolved_ Nodes are detached from the native DOM
      for (let i: number = 0; i < resolvedNodeChildNodes.length; i++) {
        const resolvedNodeChildNode: Node = resolvedNodeChildNodes[i];
        if (isDocumentFragmentNode(resolvedNodeChildNode)) {
          // a DocumentFragment is never attached: its children are flattened into
          // <parentNode> virtually, so they are detached from it
          while (resolvedNodeChildNode.firstChild !== null) {
            resolvedNodeChildNode.removeChild(resolvedNodeChildNode.firstChild);
          }
        } else {
          const resolvedNodeChildNodeParentNode: ParentNode | null =
            resolvedNodeChildNode.parentNode;
          if (resolvedNodeChildNodeParentNode !== null) {
            resolvedNodeChildNodeParentNode.removeChild(resolvedNodeChildNode);
          }
        }
      }
    } else {
      // insert the _resolved_ Nodes belonging to <node> where <child> was, before
      // removing the ones of <child>: the native DOM validates the replacement at
      // the insertion, before mutating anything
      if (resolvedNodeChildNodes.length > 0) {
        // get the _resolved_ Node relative to the child's next sibling; when <node> is
        // the child's next sibling, the reference is searched after <node>, else it
        // would resolve to one of the _resolved_ Nodes of <node> itself
        const referenceNode: ChildNode | null =
          childNextSibling === node ? getNextSibling(node) : childNextSibling;
        const resolvedReferenceNode: Node | null = resolveAsReferenceNode(
          parentNode,
          referenceNode,
        );

        // the _resolved_ Nodes of <node> take the place of the ones of <child>, so
        // the first one of them is the anchor when it exists, else the node after <child>
        const anchor: Node | null = resolvedChildNodes[0] ?? resolvedReferenceNode;

        // if the last's node next sibling is already at its final position, we may skip the insertion
        const last: Node = resolvedNodeChildNodes[resolvedNodeChildNodes.length - 1];
        const isAlreadyInFinalNativePosition: boolean =
          last.parentNode === resolvedParentNode &&
          (last.nextSibling === anchor ||
            (anchor !== resolvedReferenceNode && last.nextSibling === resolvedReferenceNode));

        if (!isAlreadyInFinalNativePosition) {
          for (let i: number = 0; i < resolvedNodeChildNodes.length; i++) {
            resolvedParentNode.insertBefore(resolvedNodeChildNodes[i], anchor);
          }
        }
      }

      // remove the _resolved_ Nodes belonging to <child>
      for (let i: number = 0; i < resolvedChildNodes.length; i++) {
        resolvedParentNode.removeChild(resolvedChildNodes[i]);
      }
    }

    // UPDATE THE INTERNAL STATE

    // remove <child> from <parentNode>'s children
    if (childPreviousSibling === null) {
      // <child> is the first child
      setFirstChild(parentNode, childNextSibling);
    } else {
      setNextSibling(childPreviousSibling, childNextSibling);
    }

    if (childNextSibling === null) {
      // <child> is the last child
      setLastChild(parentNode, childPreviousSibling);
    } else {
      setPreviousSibling(childNextSibling, childPreviousSibling);
    }

    setPreviousSibling(child, null);
    setNextSibling(child, null);
    setParentNode(child, null);

    if (isDocumentFragmentNode(node)) {
      // move <node>'s children where <child> was
      let insertionPreviousSibling: ChildNode | null = childPreviousSibling;
      let current: Node | null = getFirstChild(node);

      while (current !== null) {
        const next: ChildNode | null = getNextSibling(current);

        // detach <current> from <node>
        setFirstChild(node, next);
        if (next === null) {
          setLastChild(node, null);
        } else {
          setPreviousSibling(next, null);
        }

        // link <current> between <insertionPreviousSibling> and <childNextSibling>
        setPreviousSibling(current, insertionPreviousSibling);
        setNextSibling(current, childNextSibling);

        if (insertionPreviousSibling === null) {
          // <current> is the first child
          setFirstChild(parentNode, current as ChildNode);
        } else {
          setNextSibling(insertionPreviousSibling, current as ChildNode);
        }

        if (childNextSibling === null) {
          // <current> is the last child
          setLastChild(parentNode, current as ChildNode);
        } else {
          setPreviousSibling(childNextSibling, current as ChildNode);
        }

        setParentNode(current, parentNode as ParentNode);

        insertionPreviousSibling = current as ChildNode;
        current = next;
      }
    } else {
      // check if <node> is already where <child> was
      const isAlreadyInPlace: boolean =
        nodeParentNode === parentNode &&
        (childNextSibling === node ||
          (childNextSibling === null
            ? getLastChild(parentNode) === node
            : getNextSibling(node) === childNextSibling));

      if (!isAlreadyInPlace) {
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

        // link <node> where <child> was
        setPreviousSibling(node, childPreviousSibling);
        setNextSibling(node, childNextSibling);

        if (childPreviousSibling === null) {
          // <node> is the first child
          setFirstChild(parentNode, node as ChildNode);
        } else {
          setNextSibling(childPreviousSibling, node as ChildNode);
        }

        if (childNextSibling === null) {
          // <node> is the last child
          setLastChild(parentNode, node as ChildNode);
        } else {
          setPreviousSibling(childNextSibling, node as ChildNode);
        }

        setParentNode(node, parentNode as ParentNode);
      }
    }

    return child;
  });
}
