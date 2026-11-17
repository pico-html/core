import { isPrimitiveValue, type PrimitiveValue } from '@xstd/primite-value';
import { computed, effect, isSignal, type Signal } from '@xstd/signal';

import { isElementReferenceHook } from '../../../../../../reference-hook/element/is-element-reference-hook.ts';

import { throwUnsupportedTemplateValueType } from '../../../../../dom-template/fast.private/error/throw-unsupported-template-value-type.ts';
import {
  type ExtractedStaticAndDynamicPartsOfTemplateString,
  extractStaticAndDynamicPartsOfTemplateString,
} from '../../../../../template-string.private/extract/extract-static-and-dynamic-parts-of-template-string.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';
import { getDynamicTemplateStringPartValue } from '../../../../../template-string.private/parts/dynamic-template-string-part/id/map/operations/get/get-dynamic-template-string-part-value.ts';
import { isPureDynamicTemplateStringPart } from '../../../../../template-string.private/parts/static-template-string-part/is/is-pure-dynamic-template-string-part.ts';
import { isPureStaticTemplateStringPart } from '../../../../../template-string.private/parts/static-template-string-part/is/is-pure-static-template-string-part.ts';
import type { FastAttributeTemplate } from '../../../fast-attribute-template.ts';
import type { UnresolvedFastAttributeTemplate } from '../../unresolved-fast-attribute-template.ts';

/**
 * Generates an "attribute template" based on the provided attribute.
 *
 * It handles various types of attributes, including static, directive, event listener, and template-bound attributes.
 *
 * @param {Attr} attr The `Attr` object to generate the template from.
 * @returns {UnresolvedFastAttributeTemplate} A function that transforms the given attribute into a template function,
 *  producing a `FastAttributeTemplate` capable of binding attribute values
 *  to DOM elements based on the attribute type.
 *  Throws an error for unsupported or incorrectly formatted attributes.
 */
export function generateUnresolvedFastAttributeTemplateFromAttr(
  attr: Attr,
): UnresolvedFastAttributeTemplate {
  if (attr.name === 'is') {
    throw new Error('"is" attribute must be handled directly by the element.');
  }

  const attributeName: string = attr.name;

  const { staticParts, ids }: ExtractedStaticAndDynamicPartsOfTemplateString =
    extractStaticAndDynamicPartsOfTemplateString(attr.value);

  if (attributeName.startsWith('#')) {
    // => is directive attribute
    if (isPureDynamicTemplateStringPart(staticParts)) {
      // /!\ directive attributes must have a template variable as value

      const id: number = ids[0];

      switch (attr.name.slice(1)) {
        case 'ref': {
          return (variables: DynamicTemplateStringPartIdToValueMap): FastAttributeTemplate => {
            const value: unknown = getDynamicTemplateStringPartValue(variables, id);

            if (!isElementReferenceHook(value)) {
              throw new Error('Expected ElementReferenceHook as #ref value.');
            }

            return value;
          };
        }
        case 'props': {
          return (variables: DynamicTemplateStringPartIdToValueMap): FastAttributeTemplate => {
            const value: unknown = getDynamicTemplateStringPartValue(variables, id);

            if (typeof value !== 'object' || value === null) {
              throw new Error('Expected Records<string, unknown> as #props value.');
            }

            const properties: readonly (readonly [name: string, value: unknown])[] =
              Object.entries(value);

            return (node: Element): void => {
              for (const [name, value] of properties) {
                if (isSignal<unknown>(value)) {
                  effect((): void => {
                    Reflect.set(node, name, value());
                  });
                } else {
                  Reflect.set(node, name, value);
                }
              }
            };
          };
        }
        default:
          throw new Error(`Unknown directive attribute: ${JSON.stringify(attr.name)}`);
      }
    } else {
      throw new Error(
        `Directive attribute ${JSON.stringify(attr.name)} must reference a template value.`,
      );
    }
  } else if (isPureStaticTemplateStringPart(staticParts)) {
    // => is static attribute
    const value: string = attr.value;
    return (): FastAttributeTemplate => {
      return (node: Element): void => {
        node.setAttribute(attributeName, value);
      };
    };
  } else if (attr.name.startsWith('on')) {
    // => is event listener
    if (isPureDynamicTemplateStringPart(staticParts)) {
      // /!\ event listener must have a template variable as value

      const eventName: string = attr.name.slice(2); // removes "on"
      const id: number = ids[0];

      return (variables: DynamicTemplateStringPartIdToValueMap): FastAttributeTemplate => {
        const value: unknown = getDynamicTemplateStringPartValue(variables, id);

        if (typeof value === 'function') {
          return (node: Element): void => {
            node.addEventListener(eventName, value as (event: unknown) => void);
          };
        } else {
          throwUnsupportedTemplateValueType(value);
        }
      };
    } else {
      throw new Error(
        `EventListener attribute ${JSON.stringify(attr.name)} must reference a template value.`,
      );
    }
  } else if (isPureDynamicTemplateStringPart(staticParts)) {
    // => is PURE template attribute
    const id: number = ids[0];

    return (variables: DynamicTemplateStringPartIdToValueMap): FastAttributeTemplate => {
      const value: unknown = getDynamicTemplateStringPartValue(variables, id);

      if (isPrimitiveValue(value)) {
        if (value === null || value === undefined || value === false) {
          // => no attribute
          return (): void => {};
        } else {
          const attributeValue: string = value === true ? '' : String(value);
          return (node: Element): void => {
            node.setAttribute(attributeName, attributeValue);
          };
        }
      } else if (isSignal<PrimitiveValue>(value)) {
        const name: string = attr.name;
        return (node: Element): void => {
          effect((): void => {
            setAttributeValue(node, name, value());
          });
        };
      } else {
        throwUnsupportedTemplateValueType(value);
      }
    };
  } else {
    // => is IMPURE template attribute
    return (variables: DynamicTemplateStringPartIdToValueMap): FastAttributeTemplate => {
      const resolvedStaticParts: string[] = [staticParts[0]];
      const values: Signal<PrimitiveValue>[] = [];

      for (let i: number = 0; i < ids.length; i++) {
        const value: unknown = getDynamicTemplateStringPartValue(variables, ids[i]);

        if (isPrimitiveValue(value)) {
          if (value === null || value === undefined || typeof value === 'boolean') {
            throwUnsupportedTemplateValueType(value);
          } else {
            resolvedStaticParts[resolvedStaticParts.length - 1] +=
              String(value) + staticParts[i + 1];
          }
        } else if (isSignal<PrimitiveValue>(value)) {
          values.push(value);
          resolvedStaticParts.push(staticParts[i + 1]);
        } else {
          throwUnsupportedTemplateValueType(value);
        }
      }

      if (resolvedStaticParts.length === 1) {
        // => is static attribute
        const value: string = resolvedStaticParts[0];
        return (node: Element): void => {
          node.setAttribute(attributeName, value);
        };
      } else if (isPureDynamicTemplateStringPart(staticParts)) {
        // => is PURE template attribute
        const value: Signal<PrimitiveValue> = values[0];
        return (node: Element): void => {
          effect((): void => {
            setAttributeValue(node, attributeName, value());
          });
        };
      } else {
        // => is IMPURE template attribute
        return (node: Element): void => {
          const value: Signal<string> = computed((): string => {
            let value: string = resolvedStaticParts[0];
            for (let i: number = 0; i < values.length; i++) {
              value += values[i]() + resolvedStaticParts[i + 1];
            }
            return value;
          });

          effect((): void => {
            node.setAttribute(attributeName, value());
          });
        };
      }
    };
  }
}

function setAttributeValue(node: Element, name: string, value: PrimitiveValue): void {
  if (value === null || value === undefined || value === false) {
    node.removeAttribute(name);
  } else {
    node.setAttribute(name, value === true ? '' : String(value));
  }
}
