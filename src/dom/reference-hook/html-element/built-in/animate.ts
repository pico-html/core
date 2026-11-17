import type { UndoFunction } from '@xstd/undo-function';
import { DOMMutations } from '../../../dom-mutations/dom-mutations.ts';
import type { ElementReferenceHook } from '../../element/element-reference-hook.ts';
import { htmlElementReferenceHook } from '../htm-l-element-reference-hook.ts';

/**
 * Creates an animation using the provided keyframes and options, and ensures that the animation is canceled when appropriate.
 *
 * @param {readonly Keyframe[] | PropertyIndexedKeyframes | null} keyframes An array of Keyframe objects or a PropertyIndexedKeyframes object representing the keyframes for the animation, or null.
 * @param {number | KeyframeAnimationOptions} [options] Either the duration of the animation in milliseconds or a KeyframeAnimationOptions object for more detailed configuration.
 * @returns {ElementReferenceHook} An `ElementReferenceHook` that applies the animation to an Element and handles its lifecycle.
 */
export function animate(
  keyframes: readonly Keyframe[] | PropertyIndexedKeyframes | null,
  options?: number | KeyframeAnimationOptions,
): ElementReferenceHook {
  return htmlElementReferenceHook((node: HTMLElement): void => {
    DOMMutations.onConnected(node, (): UndoFunction => {
      const animation: Animation = node.animate(
        keyframes as Keyframe[] | PropertyIndexedKeyframes | null,
        options,
      );

      return (): void => {
        animation.cancel();
      };
    });
  });
}
