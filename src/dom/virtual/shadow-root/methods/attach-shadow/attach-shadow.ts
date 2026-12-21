import { initNode } from '../../../node/node/init/init-node.ts';

/**
 * Attaches a `ShadowRoot` to `element`.
 */
export function attachShadow(element: Element, options: ShadowRootInit): ShadowRoot {
  return initNode(element.attachShadow(options));
}
