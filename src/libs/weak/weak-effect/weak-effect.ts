import { effect } from '@xstd/signal';
import type { UndoFunction } from '@xstd/undo-function';
import { WeakRefGroup } from '../weak-ref-group/weak-ref-group.ts';

/**
 * An effect invoked with the captured arguments.
 */
export interface RunWeakEffect<GCapturedArguments extends readonly WeakKey[]> {
  (...capturedArguments: GCapturedArguments): UndoFunction | undefined | void;
}

/**
 * Runs `fnc` with the captured arguments, and re-runs it when the reactive values it
 * reads change.
 *
 * The effect is tied to the lifetime of the captured arguments: it stops once any of
 * them has been garbage collected.
 *
 * @param fnc The effect to run with the captured arguments.
 * @param capturedArguments The arguments tied to the effect's lifetime.
 * @returns A function stopping the effect.
 */
export function weakEffect<GCapturedArguments extends readonly WeakKey[]>(
  fnc: RunWeakEffect<GCapturedArguments>,
  ...capturedArguments: GCapturedArguments
): UndoFunction {
  const weakCapturedArguments = new WeakRefGroup<GCapturedArguments>(capturedArguments);

  let stopEffect: UndoFunction;
  let effectStopped: boolean = false;

  stopEffect = effect((): UndoFunction | undefined | void => {
    const capturedArguments: GCapturedArguments | undefined = weakCapturedArguments.deref();

    if (capturedArguments === undefined) {
      if (stopEffect === undefined) {
        // the effect is still being created: defer the stop to the creation site
        effectStopped = true;
      } else {
        // the stop is deferred outside the effect function: @xstd/signal (>= 1.2.3) rejects
        // stopping an effect from within its own function; no-op if already stopped meanwhile
        queueMicrotask(stopEffect);
      }
    } else {
      return Reflect.apply(fnc, undefined, capturedArguments);
    }
  });

  if (effectStopped) {
    stopEffect();
  }

  return stopEffect;
}
