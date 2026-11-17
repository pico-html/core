import {
  type AttributesMap,
  getOrInsertAttributesMap,
} from '../accessors/attribute/transformer/attributes-map.private.ts';
import type { HTMLElementConstructor } from '../types/constructors/html-element-constructor.ts';
import type { ClassDecorator } from '../types/decorator/class-decorator.ts';
import type { ComponentStyleLike } from './style/component-style-like.ts';
import { componentStyleLikeToCSSStyleSheets } from './style/to/css-style-sheet.private/component-style-like-to-css-style-sheets.ts';
import type { ComponentTemplate } from './template/component-template.ts';

export interface ComponentOptions<
  GClass extends HTMLElementConstructor,
> extends ElementDefinitionOptions {
  /**
   * The name of the component.
   */
  readonly name: string;

  /**
   * The DOM template function to apply to the component.
   */
  readonly template?: ComponentTemplate<GClass>;

  /**
   * The style to apply to the component.
   */
  readonly style?: ComponentStyleLike;

  /**
   * The `attachShadow` options.
   */
  readonly shadow?: ShadowRootInit;
}

/**
 * A decorator used to define a Custom Element.
 *
 * @param {ComponentOptions<GClass>} options An object containing the options to define the component.
 * @returns {ClassDecorator<GClass>} A class decorator that registers the custom element.
 *
 * @example
 *
 * ```ts
 * @Component({
 *   name: 'demo-component',
 *   template: () => {
 *     return html`Hello world !`;
 *   },
 *   style: `
 *     :host {
 *       display: block;
 *       padding: 1rem;
 *     }
 *   `
 * })
 * export class DemoComponent extends HTMLElement {}
 * ```
 */
export function Component<GClass extends HTMLElementConstructor>({
  name,
  template,
  style,
  shadow,
  ...options
}: ComponentOptions<GClass>): ClassDecorator<GClass> {
  return (value: GClass, context: ClassDecoratorContext<GClass>): GClass => {
    if (customElements.get(name) !== undefined) {
      throw new Error(`Component ${JSON.stringify(name)} already exists.`);
    }

    const attributesMap: AttributesMap = getOrInsertAttributesMap(context);

    const observedAttributesFromAttributeDecorator: readonly string[] = Array.from(
      attributesMap.keys(),
    );

    const observedAttributes: readonly string[] = Object.freeze(
      Array.isArray((value as any).observedAttributes)
        ? [
            ...((value as any).observedAttributes as string[]),
            ...observedAttributesFromAttributeDecorator,
          ]
        : observedAttributesFromAttributeDecorator,
    );

    const styleSheets: readonly CSSStyleSheet[] =
      style === undefined ? [] : componentStyleLikeToCSSStyleSheets(style);

    class Component extends value {
      static get observedAttributes(): readonly string[] {
        return observedAttributes;
      }

      constructor(...args: any[]) {
        super(...args);

        const shadowRoot: ShadowRoot = this.attachShadow({ mode: 'open', ...shadow });

        if (template !== undefined) {
          Reflect.apply(template, this, [this])(shadowRoot, null);
        }

        shadowRoot.adoptedStyleSheets.push(...styleSheets);
      }

      attributeChangedCallback(
        name: string,
        oldValue: string | null,
        newValue: string | null,
      ): void {
        attributesMap.get(name)!(this, newValue);
        // @ts-ignore
        super.attributeChangedCallback?.(name, oldValue, newValue);
      }
    }

    customElements.define(name, Component, options);

    return Component;
  };
}

export function useComponents(_components: Iterable<HTMLElementConstructor>): void {}
