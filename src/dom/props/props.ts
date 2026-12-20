import type { Signal } from '@xstd/signal';

export type Props<GElement extends Element> = {
  readonly [GKey in keyof GElement]?: Signal<GElement[GKey]> | GElement[GKey];
};
