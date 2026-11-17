import { isEnumerable } from '@xstd/enumerable';
import { styleSheet } from '../../../../../dom/style/style-sheet.ts';
import type { ComponentStyleEntryLike } from '../../component-style-entry-like.ts';
import type { ComponentStyleLike } from '../../component-style-like.ts';
import { componentStyleEntryLikeToCSSStyleSheet } from './component-style-entry-like-to-css-style-sheet.ts';

export function componentStyleLikeToCSSStyleSheets(input: ComponentStyleLike): CSSStyleSheet[] {
  if (typeof input === 'string') {
    return [styleSheet(input)];
  } else if (isEnumerable(input)) {
    const output: CSSStyleSheet[] = [];
    for (const entry of input as Iterable<ComponentStyleEntryLike>) {
      output.push(componentStyleEntryLikeToCSSStyleSheet(entry));
    }
    return output;
  } else {
    return [input as CSSStyleSheet];
  }
}
