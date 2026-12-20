import { computed, type Signal, signal, untracked, type WritableSignal } from '@xstd/signal';

/* STORE */

export type Store<GState extends object> = WritableSignal<GState>;

export function store<GState extends object>(initialValue: GState): Store<GState> {
  return signal<GState>(initialValue);
}

/* SELECTOR */

export interface QuerySelector<GState extends object, GReturn> {
  (state: GState): GReturn;
}

export interface Selector<GState extends object, GReturn> {
  (store: Store<GState>): Signal<GReturn>;

  query(state: GState): GReturn;
}

export function selector<GState extends object, GReturn>(
  query: QuerySelector<GState, GReturn>,
): Selector<GState, GReturn> {
  const map = new WeakMap<Store<GState>, Signal<GReturn>>();

  return Object.assign(
    (store: Store<GState>): Signal<GReturn> => {
      return map.getOrInsertComputed(store, (): Signal<GReturn> => {
        return computed<GReturn>((): GReturn => {
          return query(store());
        });
      });
    },
    {
      query,
    },
  );
}

// export interface QuerySelector<
//   GState extends object,
//   GReturn,
//   GArguments extends readonly unknown[] = [],
// > {
//   (state: GState, ...args: GArguments): GReturn;
// }
//
// export interface Selector<
//   GState extends object,
//   GReturn,
//   GArguments extends readonly unknown[] = [],
// > {
//   (store: Store<GState>, ...args: GArguments): Signal<GReturn>;
//
//   query(state: GState, ...args: GArguments): GReturn;
// }
//
// export function selector<
//   GState extends object,
//   GReturn,
//   GArguments extends readonly unknown[] = [],
// >(query: QuerySelector<GState, GReturn, GArguments>): Selector<GState, GReturn, GArguments> {
//   const map = new WeakMap<Store<GState>, Signal<GReturn>>();
//
//   return Object.assign(
//     (store: Store<GState>, ...args: GArguments): Signal<GReturn> => {
//       return map.getOrInsertComputed(store, (): Signal<GReturn> => {
//         return computed<GReturn>((): GReturn => {
//           return query(store(), ...args);
//         });
//       });
//     },
//     {
//       query,
//     },
//   );
// }

export interface QueryHotSelector<
  GState extends object,
  GArguments extends readonly unknown[],
  GReturn,
> {
  (state: GState, ...args: GArguments): GReturn;
}

export interface HotSelector<
  GState extends object,
  GArguments extends readonly unknown[],
  GReturn,
> {
  (store: Store<GState>, ...args: GArguments): Signal<GReturn>;

  query(state: GState, ...args: GArguments): GReturn;
}

export function hotSelector<GState extends object, GArguments extends readonly unknown[], GReturn>(
  query: QueryHotSelector<GState, GArguments, GReturn>,
): HotSelector<GState, GArguments, GReturn> {
  return Object.assign(
    (store: Store<GState>, ...args: GArguments): Signal<GReturn> => {
      return computed<GReturn>((): GReturn => {
        return query(store(), ...args);
      });
    },
    {
      query,
    },
  );
}

/* ACTION */

export interface InvokeAction<GState extends object, GArguments extends readonly unknown[]> {
  (state: GState, ...args: GArguments): GState;
}

export interface Action<GState extends object, GArguments extends readonly unknown[]> {
  (store: Store<GState>, ...args: GArguments): void;

  invoke(state: GState, ...args: GArguments): GState;
}

export function action<GState extends object, GArguments extends readonly unknown[]>(
  invoke: InvokeAction<GState, GArguments>,
): Action<GState, GArguments> {
  return Object.assign(
    (store: Store<GState>, ...args: GArguments): void => {
      store.set(invoke(untracked(store), ...args));
    },
    {
      invoke,
    },
  );
}

/* ASYNC ACTION */

// export interface AsyncActionInvoke<GState extends object, GArguments extends readonly unknown[]> {
//   (state: GState, ...args: GArguments): Promise<GState>;
// }
//
//
// export function asyncAction<GState extends object, GArguments extends readonly unknown[]>(
//   invoke: ActionInvoke<GState, GArguments>,
// ): Action<GState, GArguments> {
//   return Object.assign(
//     (store: Store<GState>, ...args: GArguments): void => {
//       store.set(invoke(store(), ...args));
//     },
//     {
//       invoke,
//     },
//   );
// }
