import { isSignal, signal, type Signal } from '@xstd/signal';

export type SignalOrValue<GValue> = Signal<GValue> | GValue;

export function signalOrValueToSignal<GValue>(input: SignalOrValue<GValue>): Signal<GValue> {
  return isSignal(input) ? input : signal(input);
}
