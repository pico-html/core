import type { DOMTemplate } from '../../../dom/template/dom-template/dom-template.ts';
import type { HTMLElementConstructor } from '../../types/constructors/html-element-constructor.ts';

/**
 * The DOM template function to apply to a component.
 *
 * It receives the component instance as an argument and returns a DOMTemplate object to be injected into its shadow DOM.
 */
export interface ComponentTemplate<GClass extends HTMLElementConstructor> {
  (this: InstanceType<GClass>, self: InstanceType<GClass>): DOMTemplate;
}
