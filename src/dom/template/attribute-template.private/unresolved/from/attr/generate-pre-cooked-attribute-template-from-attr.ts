import { isPrimitiveValue, type PrimitiveValue } from '@xstd/primite-value';
import { computed, isSignal, type Signal } from '@xstd/signal';
import { weakEffect } from '../../../../../../libs/weak/weak-effect/weak-effect.ts';

import { isElementReferenceHook } from '../../../../../reference-hook/element/is-element-reference-hook/is-element-reference-hook.ts';
import { setAttributeNS } from '../../../../../virtual/element/methods/attribute/set-attribute-ns/set-attribute-ns.ts';

import { throwUnsupportedTemplateValueType } from '../../../../from/parsers.private/error/throw-unsupported-template-value-type.ts';
import {
  type ExtractedStaticAndDynamicPartsOfTemplateString,
  extractStaticAndDynamicPartsOfTemplateString,
} from '../../../../template-string.private/extract/extract-static-and-dynamic-parts-of-template-string.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';
import { getDynamicTemplateStringPartValue } from '../../../../template-string.private/parts/dynamic-template-string-part/id/map/operations/get/get-dynamic-template-string-part-value.ts';
import { isPureDynamicTemplateStringPart } from '../../../../template-string.private/parts/static-template-string-part/is-pure-dynamic-template-string-part/is-pure-dynamic-template-string-part.ts';
import { isPureStaticTemplateStringPart } from '../../../../template-string.private/parts/static-template-string-part/is-pure-static-template-string-part/is-pure-static-template-string-part.ts';
import type { PreCookedAttributeTemplate } from '../../pre-cooked-attribute-template.ts';

/**
 * Generates an attribute template applying the provided attribute to an element.
 *
 * The attribute value is rendered from its static content and its template values:
 * primitives set the attribute (`null`, `undefined` and `false` remove it, `true` sets
 * it empty), and signals update it reactively. Event listener attributes (`on...`)
 * attach their function value as listener.
 *
 * @param attr The attribute to apply.
 * @returns The attribute template applying the attribute to an element.
 * @throws When the attribute is the `is` attribute (handled directly by the element
 * template), an unknown directive attribute, or a directive or event listener attribute
 * without a single template value.
 */
export function generatePreCookedAttributeTemplateFromAttr(attr: Attr): PreCookedAttributeTemplate {
  if (attr.name === 'is') {
    throw new Error('"is" attribute must be handled directly by the element.');
  }

  const attributeName: string = attr.name;
  const attributeNamespace: string | null = attr.namespaceURI;

  const { staticParts, ids }: ExtractedStaticAndDynamicPartsOfTemplateString =
    extractStaticAndDynamicPartsOfTemplateString(attr.value);

  if (attributeName.startsWith('#')) {
    // => is directive attribute
    if (isPureDynamicTemplateStringPart(staticParts)) {
      // /!\ directive attributes must have a template variable as value

      const id: number = ids[0];

      switch (attr.name.slice(1)) {
        case 'ref': {
          return (variables: DynamicTemplateStringPartIdToValueMap, element: Element): void => {
            const value: unknown = getDynamicTemplateStringPartValue(variables, id);

            if (!isElementReferenceHook(value)) {
              throw new Error('Expected ElementReferenceHook as #ref value.');
            }

            value(element);
          };
        }
        case 'props': {
          return (variables: DynamicTemplateStringPartIdToValueMap, element: Element): void => {
            const value: unknown = getDynamicTemplateStringPartValue(variables, id);

            if (typeof value !== 'object' || value === null) {
              throw new Error('Expected Records<string, unknown> as #props value.');
            }

            const properties: readonly (readonly [name: string, value: unknown])[] =
              Object.entries(value);

            for (const [name, value] of properties) {
              if (isSignal<unknown>(value)) {
                weakEffect((element: Element): void => {
                  Reflect.set(element, name, value());
                }, element);
              } else {
                Reflect.set(element, name, value);
              }
            }
          };
        }
        default:
          throw new Error(`Unknown directive attribute: ${JSON.stringify(attributeName)}`);
      }
    } else {
      throw new Error(
        `Directive attribute ${JSON.stringify(attributeName)} must reference a template value.`,
      );
    }
  } else if (isPureStaticTemplateStringPart(staticParts)) {
    // => is static attribute
    const value: string = attr.value;
    return (_variables: DynamicTemplateStringPartIdToValueMap, element: Element): void => {
      setAttributeNS(element, attributeNamespace, attributeName, value);
    };
  } else if (attributeName.startsWith('on')) {
    // => is event listener
    if (isPureDynamicTemplateStringPart(staticParts)) {
      // /!\ event listener must have a template variable as value

      const eventName: string = attributeName.slice(2); // removes "on"
      const id: number = ids[0];

      return (variables: DynamicTemplateStringPartIdToValueMap, element: Element): void => {
        const value: unknown = getDynamicTemplateStringPartValue(variables, id);

        if (typeof value === 'function') {
          element.addEventListener(eventName, value as (event: unknown) => void);
        } else {
          throwUnsupportedTemplateValueType(value);
        }
      };
    } else {
      throw new Error(
        `EventListener attribute ${JSON.stringify(attributeName)} must reference a template value.`,
      );
    }
  } else if (isPureDynamicTemplateStringPart(staticParts)) {
    // => is PURE template attribute
    const id: number = ids[0];

    return (variables: DynamicTemplateStringPartIdToValueMap, element: Element): void => {
      const value: unknown = getDynamicTemplateStringPartValue(variables, id);

      if (isPrimitiveValue(value)) {
        if (value === null || value === undefined || value === false) {
          // => no attribute
        } else {
          setAttributeNS(
            element,
            attributeNamespace,
            attributeName,
            value === true ? '' : String(value),
          );
        }
      } else if (isSignal<PrimitiveValue>(value)) {
        weakEffect((element: Element): void => {
          setAttributeValue(element, attributeNamespace, attributeName, value());
        }, element);
      } else {
        throwUnsupportedTemplateValueType(value);
      }
    };
  } else {
    // => is IMPURE template attribute
    return (variables: DynamicTemplateStringPartIdToValueMap, element: Element): void => {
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
        setAttributeNS(element, attributeNamespace, attributeName, resolvedStaticParts[0]);
      } else {
        // => is IMPURE template attribute
        const value: Signal<string> = computed((): string => {
          let value: string = resolvedStaticParts[0];
          for (let i: number = 0; i < values.length; i++) {
            value += values[i]() + resolvedStaticParts[i + 1];
          }
          return value;
        });

        weakEffect((element: Element): void => {
          setAttributeNS(element, attributeNamespace, attributeName, value());
        }, element);
      }
    };
  }
}

/* INTERNAL */

function setAttributeValue(
  node: Element,
  namespace: string | null,
  name: string,
  value: PrimitiveValue,
): void {
  if (value === null || value === undefined || value === false) {
    setAttributeNS(node, namespace, name, null);
  } else {
    setAttributeNS(node, namespace, name, value === true ? '' : String(value));
  }
}

// function setPropertyOrAttribute(node: Element, name: string, value: PrimitiveValue): void {
//   const propertyName: string = name.replace(/-([a-z])/g, (_: string, letter: string): string => letter.toUpperCase());
//   if (Reflect.has(node, propertyName)) {
//     Reflect.set(node, propertyName)
//   }
// }
