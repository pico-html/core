import { computed, signal } from '@xstd/signal';

/* Decomposition variant: the reactivity dependency alone (@xstd/signal), kept in the
 * bundle by an observable side effect so that tree-shaking cannot drop it. */

const count = signal(0);
const double = computed((): number => count() * 2);

if (count() + double() < 0) {
  // unreachable: only here to keep `signal` and `computed` in the bundle
  throw new Error('unreachable');
}
