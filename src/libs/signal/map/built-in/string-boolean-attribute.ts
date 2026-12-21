import { type Signal } from '@xstd/signal';
import { mapSignal } from '../map-signal.ts';

/**
 * The value of a string-valued boolean attribute: `'true'` or `'false'`.
 *
 * /!\ Not the value of an HTML boolean attribute (like `disabled` or `checked`): those
 * are true whenever present, even when set to `"false"`.
 */
export type StringBooleanAttributeValue = 'true' | 'false';

/**
 * Maps a boolean signal to the `'true'` or `'false'` string value of a string-valued
 * boolean attribute (like the ARIA states `aria-expanded` or `aria-pressed`).
 *
 * /!\ Not for HTML boolean attributes (`disabled`, `checked`, ...): their mere presence
 * makes them true, even when set to `"false"` — set them with a real boolean value.
 */
export function stringBooleanAttribute(
  input: Signal<boolean>,
): Signal<StringBooleanAttributeValue> {
  return mapSignal(input, (input: boolean): StringBooleanAttributeValue =>
    input ? 'true' : 'false',
  );
}
