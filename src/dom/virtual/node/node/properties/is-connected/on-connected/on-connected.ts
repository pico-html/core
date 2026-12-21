import type { UndoFunction } from '@xstd/undo-function';
import { weakEffect } from '../../../../../../../libs/weak/weak-effect/weak-effect.ts';
import { isConnected } from '../is-connected.ts';

/**
 * A listener invoked when `node` is connected, returning the undo function of the
 * operations it applied (invoked when `node` is disconnected).
 */
export interface NodeOnConnectedListener<GNode extends Node> {
  (node: GNode): UndoFunction | void | undefined;
}

/**
 * Invokes the `callback` each time `node` is connected to a document (directly or
 * indirectly), and invokes its returned undo function each time it is disconnected.
 *
 * The callback is not invoked while `node` is disconnected. The observation stops
 * once `node` is garbage collected.
 *
 * @example
 * ```ts
 * onConnected(element, (element: HTMLElement): void => {
 *   element.setAttribute('data-ready', '');
 * });
 * ```
 *
 * @param node The node observed for connection changes.
 * @param callback The listener invoked on each connection.
 * @returns A function stopping the observation.
 */
export function onConnected<GNode extends Node>(
  node: GNode,
  callback: NodeOnConnectedListener<GNode>,
): UndoFunction {
  return weakEffect((node: GNode): UndoFunction | void => {
    if (isConnected(node)) {
      return callback(node);
    }
  }, node);
}
