import { type Signal } from '@xstd/signal';
import { mapSignal } from '../map-signal.ts';

/**
 * The value of a boolean HTML attribute: `'true'` or `'false'`.
 */
export type BooleanAttributeValue = 'true' | 'false';

/**
 * Maps a boolean signal to its HTML boolean attribute value (`'true'` or `'false'`).
 */
export function booleanAttribute(input: Signal<boolean>): Signal<BooleanAttributeValue> {
  return mapSignal(input, (input: boolean): BooleanAttributeValue => (input ? 'true' : 'false'));
}
