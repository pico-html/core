import type { UndoFunction } from '@xstd/undo-function';
import { DOMMutations } from '../dom-mutations/dom-mutations.ts';
import { isDocumentFragmentNode } from '../node-types/base/document-fragment/is-document-fragment-node.ts';
import { isDocumentNode } from '../node-types/base/document/is-document-node.ts';
import { isElementNode } from '../node-types/base/element/is-element-node.ts';
import type { DOMTemplate } from '../template/dom-template/dom-template.ts';
import { VirtualNodeListOf } from './virtual-node-list-of/virtual-node-list-of.ts';

export interface VirtualContainerOptions {
  readonly autoSync?: boolean;
}

export interface VirtualContainerChildNodesOptions {
  readonly reverse?: boolean;
}

export interface VirtualContainerSyncAllOptions {
  readonly root?: Node;
  readonly traverseShadowDom?: boolean;
}

export class VirtualContainer extends Comment {
  static syncAll({
    root = document,
    traverseShadowDom = true,
  }: VirtualContainerSyncAllOptions = {}): void {
    const _isVirtualContainer = isVirtualContainer(root);

    if (_isVirtualContainer) {
      root.sync();
    }

    if (
      isDocumentNode(root) ||
      isDocumentFragmentNode(root) ||
      isElementNode(root) ||
      _isVirtualContainer
    ) {
      let child: Node | null = root.firstChild;
      while (child !== null) {
        this.syncAll({
          root: child,
          traverseShadowDom,
        });
        child = child.nextSibling;
      }
    }

    if (traverseShadowDom && isElementNode(root) && root.shadowRoot !== null) {
      this.syncAll({
        root: root.shadowRoot,
        traverseShadowDom,
      });
    }
  }

  readonly #container: DocumentFragment;
  readonly #start: Comment;
  readonly #end: Comment;

  #undoAutoSync: UndoFunction | undefined;

  constructor(name: string, { autoSync = true }: VirtualContainerOptions = {}) {
    super(name);
    this.#container = new DocumentFragment();
    this.#start = this.#container.appendChild(new Comment(`${name}:start`));
    this.#end = this.#container.appendChild(new Comment(`${name}:end`));

    if (autoSync) {
      this.startAutoSync();
    }
  }

  /* # NODE */

  /* ## PROPERTIES */

  override get parentNode(): ParentNode | null {
    return this.#start.parentNode === this.#container ? null : this.#start.parentNode;
  }

  override get firstChild(): ChildNode | null {
    return this.hasChildNodes() ? this.#start.nextSibling : null;
  }

  override get lastChild(): ChildNode | null {
    return this.hasChildNodes() ? this.#end.previousSibling : null;
  }

  override get previousSibling(): ChildNode | null {
    return this.isOutOfSync() ? super.previousSibling : this.#start.previousSibling;
  }

  override get nextSibling(): ChildNode | null {
    return this.isOutOfSync() ? super.nextSibling : this.#end.nextSibling;
  }

  /* ## METHODS */

  /* ### CHILD NODES */

  override hasChildNodes(): boolean {
    return this.#start.nextSibling !== this.#end;
  }

  hasChildNode(child: Node): boolean {
    if (child.parentNode === this.#start.parentNode) {
      let node: ChildNode = this.#start.nextSibling!;
      while (node !== this.#end) {
        if (node === child) {
          return true;
        }
        node = node.nextSibling!;
      }
    }

    return false;
  }

  *virtualChildNodes({
    reverse = false,
  }: VirtualContainerChildNodesOptions = {}): Generator<ChildNode> {
    if (reverse) {
      let node: ChildNode = this.#end.previousSibling!;
      while (node !== this.#start) {
        const previous: ChildNode = node.previousSibling!;
        yield node;
        node = previous;
      }
    } else {
      let node: ChildNode = this.#start.nextSibling!;
      while (node !== this.#end) {
        const next: ChildNode = node.nextSibling!;
        yield node;
        node = next;
      }
    }
  }

  override contains(node: Node | null): boolean {
    // TODO test
    while (node !== null) {
      if (node === this.#container) {
        return true;
      } else if (node === super.parentNode) {
        // TODO fix algorithm
        return this.virtualChildNodes().some((childNode: ChildNode): boolean => childNode === node);
      } else {
        node = node.parentNode;
      }
    }

    return false;
  }

  /* ### MUTATIONS */

  override insertBefore<GNode extends Node>(node: GNode, referenceNode: Node | null): GNode {
    if (referenceNode !== null && !this.hasChildNode(referenceNode)) {
      throw new Error('Invalid <referenceNode>: not a child of this node.');
    }

    this.#start.parentNode!.insertBefore(node, referenceNode === null ? this.#end : referenceNode);

    return node;
  }

  override appendChild<GNode extends Node>(node: GNode): GNode {
    return this.insertBefore<GNode>(node, null);
  }

  override removeChild<GNode extends Node>(node: GNode): GNode {
    if (!this.hasChildNode(node)) {
      throw new Error('Invalid <node>: not a child of this node.');
    }
    (node as unknown as ChildNode).remove();

    return node;
  }

  override replaceChild<GNode extends Node>(newNode: Node, currentNode: GNode): GNode {
    this.insertBefore(newNode, currentNode);
    (currentNode as unknown as ChildNode).remove();
    return currentNode;
  }

  *virtualQuerySelectorAll<GElement extends Element = Element>(
    selectors: string,
  ): Generator<GElement> {
    return this.virtualChildren().filter((node: Element): boolean => {
      return node.matches(selectors);
    });
  }

  querySelectorAll<GElement extends Element = Element>(selectors: string): NodeListOf<GElement> {
    return new VirtualNodeListOf<GElement>((): readonly GElement[] =>
      Array.from<GElement>(this.virtualQuerySelectorAll<GElement>(selectors)),
    );
  }

  /* # CHILD NODE */

  override after(...nodes: readonly (Node | string)[]): void {
    const parentNode: ParentNode | null = this.parentNode;
    const referenceNode: ChildNode | null = this.nextSibling;

    if (parentNode === null) {
      throw new Error(
        "This node does not have a parent, therefore it's not possible to insert nodes after it.",
      );
    }

    for (let i: number = 0; i < nodes.length; i++) {
      parentNode.insertBefore(nodeOrStringToNode(nodes[i]), referenceNode);
    }
  }

  override before(...nodes: readonly (Node | string)[]): void {
    const parentNode: ParentNode | null = this.parentNode;

    if (parentNode === null) {
      throw new Error(
        "This node does not have a parent, therefore it's not possible to insert nodes before it.",
      );
    }

    for (let i: number = 0; i < nodes.length; i++) {
      parentNode.insertBefore(nodeOrStringToNode(nodes[i]), this);
    }
  }

  override remove(): void {
    if (this.parentNode !== null) {
      for (const node of this.virtualChildNodes()) {
        this.#container.appendChild(node);
      }
      this.#container.insertBefore(this.#start, this.#container.firstChild);
      this.#container.appendChild(this.#end);
      super.remove();
    }
  }

  override replaceWith(...nodes: readonly (Node | string)[]): void {
    this.before(...nodes);
    this.remove();
  }

  /* # PARENT NODE */

  virtualChildren(options?: VirtualContainerChildNodesOptions): IteratorObject<Element> {
    return this.virtualChildNodes(options).filter(isElementNode);
  }

  append(...nodes: readonly (Node | string)[]): void {
    for (let i: number = 0; i < nodes.length; i++) {
      this.insertBefore(nodeOrStringToNode(nodes[i]), null);
    }
  }

  prepend(...nodes: readonly (Node | string)[]): void {
    const firstChild: ChildNode | null = this.firstChild;

    for (let i: number = 0; i < nodes.length; i++) {
      this.insertBefore(nodeOrStringToNode(nodes[i]), firstChild);
    }
  }

  replaceChildren(...nodes: readonly (Node | string)[]): void {
    this.removeChildren();
    for (let i: number = 0; i < nodes.length; i++) {
      this.insertBefore(nodeOrStringToNode(nodes[i]), null);
    }
  }

  /* # CUSTOM */

  removeChildren(): void {
    // let node: Node = this.#start.nextSibling!;
    // while (node !== this.#end) {
    //   const next: Node = node.nextSibling!;
    //   (node as ChildNode).remove();
    //   node = next;
    // }
    for (const node of this.virtualChildNodes()) {
      node.remove();
    }
  }

  applyDOMTemplate(template: DOMTemplate): void {
    template(this.#start.parentNode!, this.#end);
  }

  isOutOfSync(): boolean {
    return super.parentNode === null
      ? this.#start.parentNode !== this.#container
      : super.nextSibling !== this.#start;
  }

  sync(): boolean {
    // console.log(`${this.data} syncing`);

    const superParentNode: ParentNode | null = super.parentNode;

    if (superParentNode === null) {
      if (this.#start.parentNode !== this.#container) {
        for (const node of this.virtualChildNodes()) {
          this.#container.insertBefore(node, null);
        }
        this.#container.insertBefore(this.#start, this.#container.firstChild);
        this.#container.insertBefore(this.#end, null);

        // console.log(`${this.data} synced`);

        return true;
      }
    } else {
      const superNextSibling: ChildNode | null = super.nextSibling;

      if (superNextSibling !== this.#start) {
        for (const node of this.virtualChildNodes()) {
          superParentNode.insertBefore(node, superNextSibling);
        }
        superParentNode.insertBefore(this.#start, super.nextSibling);
        superParentNode.insertBefore(this.#end, superNextSibling);

        // console.log(`${this.data} synced`);

        return true;
      }
    }

    return false;
  }

  startAutoSync(): this {
    if (this.#undoAutoSync === undefined) {
      this.#undoAutoSync = DOMMutations.addListener((): void => {
        this.sync();
      });
    }
    return this;
  }

  stopAutoSync(): this {
    if (this.#undoAutoSync !== undefined) {
      this.#undoAutoSync();
      this.#undoAutoSync = undefined;
    }
    return this;
  }
}

export function isVirtualContainer(input: Node): input is VirtualContainer {
  return input instanceof VirtualContainer;
}

/*---*/

function nodeOrStringToNode(input: Node | string): Node {
  return typeof input === 'string' ? new Text(input) : input;
}
