import { signal, type WritableSignal } from '@xstd/signal';
import type { VirtualNodeProperty } from './virtual-node-property.private.ts';

/**
 * Creates a reactive virtual property of `Node` from its `propertyKey`.
 *
 * Unlike {@link virtualNodeProperty}, the value is stored in a per-node `Signal`:
 * reading the property inside an effect tracks it, and writing it notifies the
 * readers when the value changes. The signal is created lazily, on the first read
 * or write of the property for a node.
 *
 * @param propertyKey The native property key backed by the virtual property.
 */
export function reactiveNodeProperty<GPropertyKey extends keyof Node>(
  propertyKey: GPropertyKey,
): VirtualNodeProperty<Node[GPropertyKey]> {
  type GValue = Node[GPropertyKey];

  const map: WeakMap<Node, WritableSignal<GValue>> = new WeakMap<Node, WritableSignal<GValue>>();

  return [
    (node: Node): GValue => {
      let reactiveValue: WritableSignal<GValue> | undefined = map.get(node);
      if (reactiveValue === undefined) {
        reactiveValue = signal<GValue>(node[propertyKey]);
        map.set(node, reactiveValue);
      }
      return reactiveValue();
    },
    (node: Node, value: GValue): void => {
      const reactiveValue: WritableSignal<GValue> | undefined = map.get(node);
      if (reactiveValue === undefined) {
        map.set(node, signal<GValue>(value));
      } else {
        reactiveValue.set(value);
      }
    },
  ];
}
