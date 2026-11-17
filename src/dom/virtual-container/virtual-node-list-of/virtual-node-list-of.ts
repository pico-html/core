export interface VirtualNodeListOfSyncFunction<GNode extends Node> {
  (): readonly GNode[];
}

export class VirtualNodeListOf<GNode extends Node> implements NodeListOf<GNode> {
  readonly #sync: VirtualNodeListOfSyncFunction<GNode>;

  #items: readonly GNode[];

  [index: number]: GNode;

  constructor(sync: VirtualNodeListOfSyncFunction<GNode>) {
    this.#sync = sync;
    this.#items = [];
    this.sync();
  }

  get length(): number {
    return this.#items.length;
  }

  item(index: number): GNode {
    if (index < 0 || index >= this.#items.length) {
      throw new RangeError('Index out of range.');
    }
    return this.#items[index];
  }

  forEach(
    callback: (value: GNode, key: number, parent: NodeListOf<GNode>) => void,
    thisArg: any = this,
  ): void {
    for (let i: number = 0; i < this.#items.length; i++) {
      callback(this.#items[i], i, thisArg);
    }
  }

  sync(): this {
    for (let i: number = 0; i < this.#items.length; i++) {
      Reflect.deleteProperty(this, i);
    }
    this.#items = this.#sync();
    for (let i: number = 0; i < this.#items.length; i++) {
      Reflect.set(this, i, this.#items[i]);
    }
    return this;
  }
}
