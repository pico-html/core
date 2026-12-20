import type { FunctionType } from '../function-type/function-type.ts';
import { WeakRefGroup } from '../weak-ref-group/weak-ref-group.ts';

/**
 * A callback invoked with the captured arguments.
 */
export interface WeakCallbackFunction<GCapturedArguments extends readonly WeakKey[]> {
  (...capturedArguments: GCapturedArguments): void;
}

/**
 * A callback tied to weakly-referenced captured arguments.
 *
 * It runs while all the captured arguments are alive, and does nothing once any of them
 * has been garbage collected.
 */
export class WeakCallback<GCapturedArguments extends readonly WeakKey[]> {
  readonly #fnc: WeakCallbackFunction<GCapturedArguments>;
  readonly #ref: WeakRefGroup<GCapturedArguments>;
  readonly #boundCall: FunctionType<[], boolean>;

  constructor(fnc: WeakCallbackFunction<GCapturedArguments>, ...args: GCapturedArguments) {
    this.#fnc = fnc;
    this.#ref = new WeakRefGroup<GCapturedArguments>(args);
    this.#boundCall = this.call.bind(this);
  }

  /**
   * The callback as a plain function.
   */
  get fnc(): FunctionType<[], boolean> {
    return this.#boundCall;
  }

  /**
   * Invokes the callback with the captured arguments while they are all alive.
   *
   * @returns `true` if the callback was invoked, `false` if any captured argument has been garbage collected.
   */
  call(): boolean {
    const captured: GCapturedArguments | undefined = this.#ref.deref();

    if (captured === undefined) {
      return false;
    } else {
      Reflect.apply(this.#fnc, undefined, captured);
      return true;
    }
  }
}

export type GenericWeakCallback = WeakCallback<any>;
