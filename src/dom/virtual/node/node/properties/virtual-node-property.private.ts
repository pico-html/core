/**
 * A virtual property of a `Node`, exposed as a `[getter, setter]` tuple.
 */
export type VirtualNodeProperty<GValue> = readonly [
  get: GetVirtualNodeProperty<GValue>,
  set: SetVirtualNodeProperty<GValue>,
];

export interface GetVirtualNodeProperty<GValue> {
  (node: Node): GValue;
}

export interface SetVirtualNodeProperty<GValue> {
  (node: Node, value: GValue): void;
}

/**
 * Creates a virtual property of `Node` from its `propertyKey`.
 *
 * The getter returns the value set for the `Node`, or its native `node[propertyKey]`
 * value when none was set.
 */
export function virtualNodeProperty<GPropertyKey extends keyof Node>(
  propertyKey: GPropertyKey,
): VirtualNodeProperty<Node[GPropertyKey]> {
  type GValue = Node[GPropertyKey];

  const map: WeakMap<Node, GValue> = new WeakMap<Node, GValue>();

  return [
    (node: Node): GValue => {
      const value: GValue | undefined = map.get(node);
      return value === undefined ? node[propertyKey] : value;
    },
    (node: Node, value: GValue): void => {
      map.set(node, value);
    },
  ];
}
