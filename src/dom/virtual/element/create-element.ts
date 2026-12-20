import { initNode } from '../node/node/init/init-node.ts';

/**
 * Creates an `Element` node.
 */
export function createElement<GTagName extends keyof HTMLElementTagNameMap>(
  tagName: GTagName,
  options?: ElementCreationOptions,
): HTMLElementTagNameMap[GTagName];
export function createElement(tagName: string, options?: ElementCreationOptions): Element;
export function createElement(tagName: string, options?: ElementCreationOptions): Element {
  return initNode(document.createElement(tagName, options));
}
