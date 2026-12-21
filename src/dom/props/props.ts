import type { Signal } from '@xstd/signal';

/**
 * The properties of an element, where each property accepts either a raw value or a `Signal` of that value.
 *
 * Intended to type the record passed to the `#props` directive, which sets each entry as
 * an element property.
 *
 * @example
 * ```ts
 * const props: Props<HTMLInputElement> = {
 *   value: 'initial value',
 *   disabled: disabledSignal,
 * };
 *
 * const input = html`<input #props=${props}/>`;
 * ```
 *
 * @template GElement The type of the element.
 */
export type Props<GElement extends Element> = {
  readonly [GKey in keyof GElement]?: Signal<GElement[GKey]> | GElement[GKey];
};
