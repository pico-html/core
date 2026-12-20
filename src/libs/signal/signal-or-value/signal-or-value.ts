import { isSignal, signal, type Signal } from '@xstd/signal';

/**
 * A value, or a reactive `Signal` of that value.
 */
export type SignalOrValue<GValue> = Signal<GValue> | GValue;

/**
 * Returns the input when it is already a `Signal`, or a new `Signal` of that value otherwise.
 */
export function signalOrValueToSignal<GValue>(input: SignalOrValue<GValue>): Signal<GValue> {
  return isSignal(input) ? input : signal(input);
}
