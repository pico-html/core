type WeakRefGroupWeKItems<GItems extends readonly WeakKey[]> = {
  [GKey in keyof GItems]: WeakRef<GItems[GKey]>;
};

export class WeakRefGroup<GItems extends readonly WeakKey[]> {
  static of<GItems extends readonly WeakKey[]>(...items: GItems) {
    return new WeakRefGroup(items);
  }
  readonly #items: WeakRefGroupWeKItems<GItems>;

  constructor(items: GItems) {
    this.#items = items.map(
      (item: WeakKey): WeakRef<WeakKey> => new WeakRef(item),
    ) as WeakRefGroupWeKItems<GItems>;
  }

  deref(): GItems | undefined {
    const items: WeakKey[] = [];

    for (let i: number = 0; i < this.#items.length; i++) {
      const item: WeakKey | undefined = this.#items[i].deref();
      if (item === undefined) {
        return undefined;
      }
      items[i] = item;
    }

    return items as unknown as GItems;
  }
}
