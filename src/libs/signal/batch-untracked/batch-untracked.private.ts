import { batch, untracked } from '@xstd/signal';

export function batchUntracked<GReturn>(fn: () => GReturn): GReturn {
  return batch((): GReturn => {
    return untracked((): GReturn => {
      return fn();
    });
  });
}
