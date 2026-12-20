type WeakRefGroupWeakItems<GItems extends readonly WeakKey[]> = {
  [GKey in keyof GItems]: WeakRef<GItems[GKey]>;
};

/**
 * A group of weakly-referenced items.
 *
 * `deref` returns all the items while they are alive, or `undefined` as soon as any of
 * them has been garbage collected.
 */
export class WeakRefGroup<GItems extends readonly WeakKey[]> {
  /**
   * Creates a `WeakRefGroup` from variadic items.
   */
  static of<GItems extends readonly WeakKey[]>(...items: GItems) {
    return new WeakRefGroup(items);
  }
  readonly #items: WeakRefGroupWeakItems<GItems>;

  constructor(items: GItems) {
    this.#items = items.map(
      (item: WeakKey): WeakRef<WeakKey> => new WeakRef(item),
    ) as WeakRefGroupWeakItems<GItems>;
  }

  /**
   * Returns the items in order, or `undefined` when any of them has been garbage collected.
   */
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
