import { type Signal } from '@xstd/signal';
import { mapSignal } from '../map-signal.ts';

export type BooleanAttributeValue = 'true' | 'false';

export function booleanAttribute(input: Signal<boolean>): Signal<BooleanAttributeValue> {
  return mapSignal(input, (input: boolean): BooleanAttributeValue => (input ? 'true' : 'false'));
}
