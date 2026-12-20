import type { MapFunction } from '@xstd/map-function';
import { computed, type Signal } from '@xstd/signal';

export function mapSignal<GValue, GNewValue>(
  input: Signal<GValue>,
  map: MapFunction<GValue, GNewValue>,
): Signal<GNewValue> {
  return computed((): GNewValue => map(input()));
}
