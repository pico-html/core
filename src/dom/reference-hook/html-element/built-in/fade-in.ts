import type { ElementReferenceHook } from '../../element/element-reference-hook.ts';
import { animate } from './animate.ts';

/**
 * Animates an element, transitioning its opacity from 0 to 100% over a specified duration.
 *
 * @param {number | CSSNumericValue | string} [duration=250] The duration of the fade-in animation. Can be specified as a number in milliseconds, a CSSNumericValue, or a string representing the time. Default value is 250 milliseconds.
 * @returns {ElementReferenceHook} A hook reference to the element being animated, allowing further manipulation or reference after the animation.
 */
export function fadeIn(duration: number | CSSNumericValue | string = 250): ElementReferenceHook {
  return animate([{ opacity: '0' }, { opacity: '100%' }], {
    duration,
    iterations: 1,
  });
}
