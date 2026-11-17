import { styleSheet } from '../../../../../dom/style/style-sheet.ts';
import type { ComponentStyleEntryLike } from '../../component-style-entry-like.ts';

export function componentStyleEntryLikeToCSSStyleSheet(
  input: ComponentStyleEntryLike,
): CSSStyleSheet {
  if (typeof input === 'string') {
    return styleSheet(input);
  } else {
    return input;
  }
}
