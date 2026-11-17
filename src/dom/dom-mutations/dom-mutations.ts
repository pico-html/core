import type { UndoFunction } from '@xstd/undo-function';

export interface DOMMutationListener {
  (): void;
}

/**
 * > A utility class providing mechanisms for dispatching and observing DOM mutations efficiently
 *
 * Some DOM mutations cannot be observed properly by a `MutationObserver`: when a parent, next or previous sibling changes, we must observe the whole DOM tree to detect this event.
 * Indeed, we can only observe from a parent perspective the changes in its children and descendents, and, as opposite, we can't observe changes from the child perspective (what happened to its parent, and siblings).
 *
 * As a consequence, detecting if a Node is connected to the DOM or not would be computationally intensive using `MutationObserver`.
 *
 * This class tries to mitigate this issue:
 *
 * - any Node may register a listener on a "DOM mutation" using the `addListener` method.
 * - a "DOM mutation" is an abstract event: it does not describe a real DOM mutation, but simply informs that a "DOM mutation" may have occurred.
 * - we may dispatch such an abstract event using the `dispatch` method, signaling that a DOM mutation may have happened to all the listeners.
 * - then it becomes the responsibility of the listener to check if the DOM mutation actually occurred.
 *
 * This is imperfect and somehow more inefficient than really observing the DOM changes the Node targets, but it garanties detections we can't currently detect efficiently.
 *
 * @example
 *
 * ```ts
 * const node = new Text('abc');
 *
 * const node = new Text('abc');
 *
 * DOMMutations.addListener(() => {
 *   console.log(`node is ${node.isConnected ? 'connected' : 'disconnected'}`);
 * });
 *
 * // every DOM mutation that we perform should be placed into a `batch`:
 * DOMMutations.batch(() => {
 *   document.body.appendChild(node);
 * });
 * ```
 *
 * @example
 *
 * ```ts
 * const node = new Text('current-date');
 *
 * DOMMutations.onConnected(node, () => {
 *   const timer = setInterval(() => node.data = new Date().toLocaleDateString(), 1000);
 *
 *   return () => clearInterval(timer);
 * });
 * ```
 */
export class DOMMutations {
  /* BASE */

  static readonly #maxUnregisteredListenerCount: number = 128;
  static readonly #listeners: DOMMutationListener[] = [];
  static #dispatching: boolean = false;
  static #unregisteredListenerCount: number = 0;

  static #autoCleanUp(): void {
    if (this.#unregisteredListenerCount >= this.#maxUnregisteredListenerCount) {
      this.#cleanUp();
    }
  }

  static #cleanUp(): void {
    for (let i: number = 0; i < this.#listeners.length; i++) {
      let j: number = 0;
      while (this.#listeners[i + j] === NOOP) {
        j++;
      }
      if (j !== 0) {
        this.#listeners.splice(i, j);
        i -= j;
      }
    }
    this.#unregisteredListenerCount = 0;
  }

  /**
   * Registers a listener to observe DOM mutations and returns an undo function to unregister it.
   *
   * @param {DOMMutationListener} listener The listener function to be added for monitoring DOM mutations.
   * @returns {UndoFunction} A function that, when executed, unregisters the listener.
   */
  static addListener(listener: DOMMutationListener): UndoFunction {
    this.#listeners.push(listener);
    let unregistered: boolean = false;
    return (): void => {
      if (!unregistered) {
        unregistered = true;
        this.#listeners[this.#listeners.indexOf(listener)] = NOOP;
        this.#unregisteredListenerCount++;
        if (!this.#dispatching) {
          this.#autoCleanUp();
        }
      }
    };
  }

  /**
   * Dispatches a DOM mutation event to all the listeners.
   *
   * @throws {Error} If an attempt is made to invoke dispatch while another dispatch is in progress.
   */
  static dispatch(): void {
    if (this.#dispatching) {
      throw new Error('Already dispatching');
    }

    this.#dispatching = true;

    for (let i: number = 0; i < this.#listeners.length; i++) {
      this.#listeners[i]();
    }

    this.#dispatching = false;

    this.#autoCleanUp();
  }

  /* ON */

  /**
   *
   * A function used to detect when a `Node` is connected to a Document:
   *
   * - Calls `callback` when `node` is connected to a Document.
   * - when disconnected, the returned `UndoFunction` function is called for a cleaning process.
   */
  static onConnected<GNode extends Node>(
    node: GNode,
    callback: (node: GNode) => UndoFunction,
  ): UndoFunction {
    let undo: UndoFunction | undefined;

    const undoListener: UndoFunction = this.addListener((): void => {
      if (node.isConnected) {
        if (undo === undefined) {
          undo = callback(node);
        }
      } else {
        if (undo !== undefined) {
          undo();
          undo = undefined;
        }
      }
    });

    return (): void => {
      undoListener();

      if (undo !== undefined) {
        undo();
        undo = undefined;
      }
    };
  }

  /* BATCH */

  static #batchCount: number = 0;

  /**
   * Executes a callback function within a batching context. Ensures that the `dispatch` method
   * is invoked when all batches end.
   *
   * @template GReturn The return type of the `callback` function.
   * @param {Function} callback The function to be executed within the batching context.
   * @returns {GReturn} The return value of the provided callback function.
   */
  static batch<GReturn>(callback: () => GReturn): GReturn {
    this.#batchCount++;
    try {
      return callback();
    } finally {
      this.#batchCount--;
      if (this.#batchCount === 0) {
        this.dispatch();
      }
    }
  }

  /* SCHEDULE */

  static #scheduledCount: number = 0;

  /**
   * Schedules a `dispatch` to be executed in a future microtask queue and returns an undo function
   * to unregister the scheduled `dispatch` before execution.
   *
   * @returns {UndoFunction} A function that, when called, will undo the scheduled task.
   */
  static schedule(): UndoFunction {
    this.#scheduledCount++;
    if (this.#scheduledCount === 1) {
      queueMicrotask((): void => {
        if (this.#scheduledCount !== 0) {
          this.dispatch();
        }
      });
    }

    let unregistered: boolean = false;
    return (): void => {
      if (!unregistered) {
        unregistered = true;
        this.#scheduledCount--;
      }
    };
  }

  static #timerLoop(timeout: number): UndoFunction {
    const timer = setInterval((): void => {
      this.dispatch();
    }, timeout);

    return (): void => {
      clearInterval(timer);
    };
  }

  static #frameLoop(): UndoFunction {
    let id: number = -1;

    const loop = (): void => {
      id = requestAnimationFrame((): void => {
        this.dispatch();
        if (id !== -1) {
          loop();
        }
      });
    };

    return (): void => {
      cancelAnimationFrame(id);
      id = -1;
    };
  }

  static #idleLoop(timeout?: number): UndoFunction {
    let id: number = -1;

    const loop = (): void => {
      id = requestIdleCallback(
        (): void => {
          this.dispatch();
          if (id !== -1) {
            loop();
          }
        },
        {
          timeout,
        },
      );
    };

    return (): void => {
      cancelIdleCallback(id);
      id = -1;
    };
  }

  static start(): UndoFunction {
    return this.#idleLoop();
  }

  // static atInterval(ms: number = 16): UndoFunction {
  //   const timer = setInterval(() => {});
  //
  //   return (): void => {
  //     clearInterval(timer);
  //   };
  // }
}

/* INTERNAL */

const NOOP = (): void => {};
