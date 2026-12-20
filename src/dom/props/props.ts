import type { Signal } from '@xstd/signal';

/**
 * The properties of an element, where each property accepts either a raw value or a `Signal` of that value.
 *
 * @template GElement The type of the element.
 */
export type Props<GElement extends Element> = {
  readonly [GKey in keyof GElement]?: Signal<GElement[GKey]> | GElement[GKey];
};
