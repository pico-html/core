import type { MapFunction } from '@xstd/map-function';
import { computed, type Signal } from '@xstd/signal';

/**
 * Creates a `Signal` of the input signal's value transformed by `map`.
 *
 * @param input The signal whose values are transformed.
 * @param map The function transforming each value.
 * @returns A signal of the transformed values.
 */
export function mapSignal<GValue, GNewValue>(
  input: Signal<GValue>,
  map: MapFunction<GValue, GNewValue>,
): Signal<GNewValue> {
  return computed((): GNewValue => map(input()));
}
