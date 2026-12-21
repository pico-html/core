import { batch, untracked } from '@xstd/signal';

/**
 * Runs the callback: the signals it reads are not observed, and the updates it performs
 * notify the observers only once, when it ends.
 */
export function batchUntracked<GReturn>(fn: () => GReturn): GReturn {
  return batch((): GReturn => {
    return untracked((): GReturn => {
      return fn();
    });
  });
}
