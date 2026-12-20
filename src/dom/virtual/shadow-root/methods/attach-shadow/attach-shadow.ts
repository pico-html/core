import { initNode } from '../../../node/node/init/init-node.ts';

export function attachShadow(element: Element, options: ShadowRootInit): ShadowRoot {
  return initNode(element.attachShadow(options));
}
