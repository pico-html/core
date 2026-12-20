import type { Signal } from '@xstd/signal';

export type Props<GElement extends Element> = {
  readonly [GGey in keyof GElement]?: Signal<GElement[GGey]> | GElement[GGey];
};

// export /* @__PURE__ */ function props<
//   GElement extends Element,
//   GProps extends Props<GElement> = Props<GElement>,
// >(props: GProps): GProps {
//   return props;
// }
