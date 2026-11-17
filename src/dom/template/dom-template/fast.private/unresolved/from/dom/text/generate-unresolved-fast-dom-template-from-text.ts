import { isPrimitiveValue, type PrimitiveValue } from '@xstd/primite-value';
import { effect, isSignal } from '@xstd/signal';
import {
  type ExtractedStaticAndDynamicPartsOfTemplateString,
  extractStaticAndDynamicPartsOfTemplateString,
} from '../../../../../../template-string.private/extract/extract-static-and-dynamic-parts-of-template-string.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../../../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';
import { getDynamicTemplateStringPartValue } from '../../../../../../template-string.private/parts/dynamic-template-string-part/id/map/operations/get/get-dynamic-template-string-part-value.ts';
import { isPureStaticTemplateStringPart } from '../../../../../../template-string.private/parts/static-template-string-part/is/is-pure-static-template-string-part.ts';
import { isDOMTemplate } from '../../../../../is-dom-template.ts';
import { throwUnsupportedTemplateValueType } from '../../../../error/throw-unsupported-template-value-type.ts';
import type { FastDOMTemplate } from '../../../../fast-dom-template.ts';
import type { UnresolvedFastDOMTemplate } from '../../../unresolved-fast-dom-template.ts';

/**
 * Generates an unresolved DOM template from the provided input string. The method parses the input
 * string into static and dynamic parts, enabling efficient DOM manipulation by separating static
 * content from dynamic values. The returned function resolves the dynamic values when invoked with
 * appropriate variables.
 *
 * @param {string} input The input string containing a mix of static and dynamic parts. The dynamic
 * parts are identified by specific placeholders.
 * @returns {UnresolvedFastDOMTemplate} A function that, when executed with a variable map, produces a
 * DOM template capable of attaching resolved content to the DOM.
 */
export function generateUnresolvedFastDOMTemplateFromText(
  input: string,
): UnresolvedFastDOMTemplate {
  const { staticParts, ids }: ExtractedStaticAndDynamicPartsOfTemplateString =
    extractStaticAndDynamicPartsOfTemplateString(input);

  return (variables: DynamicTemplateStringPartIdToValueMap): FastDOMTemplate => {
    const resolvedStaticParts: string[] = [staticParts[0]];
    const values: unknown[] = [];

    // resolve static parts and values
    for (let i: number = 0; i < ids.length; i++) {
      const value: unknown = getDynamicTemplateStringPartValue(variables, ids[i]);

      if (isPrimitiveValue(value)) {
        resolvedStaticParts[resolvedStaticParts.length - 1] += String(value) + staticParts[i + 1];
      } else {
        resolvedStaticParts.push(staticParts[i + 1]);
        values.push(value);
      }
    }

    if (isPureStaticTemplateStringPart(resolvedStaticParts)) {
      // => is static content
      const value: string = resolvedStaticParts[0];
      if (value === '') {
        return (): void => {};
      } else {
        return (parentNode: Node, referenceNode: Node | null): void => {
          parentNode.insertBefore(new Text(value), referenceNode);
        };
      }
    } else {
      return (parentNode: Node, referenceNode: Node | null): void => {
        for (let i: number = 0; i < values.length; i++) {
          const staticPart: string = resolvedStaticParts[i + 1];
          if (staticPart !== '') {
            parentNode.insertBefore(new Text(staticPart), referenceNode);
          }

          const value: unknown = values[i];

          if (isPrimitiveValue(value)) {
            parentNode.insertBefore(new Text(String(value)), referenceNode);
          } else if (isSignal<PrimitiveValue>(value)) {
            const textNode: Text = parentNode.insertBefore(new Text(), referenceNode);
            effect((): void => {
              textNode.data = String(value());
            });
          } else if (value instanceof Node) {
            parentNode.insertBefore(value, referenceNode);
          } else if (isDOMTemplate(value)) {
            value(parentNode, referenceNode);
          } else {
            throwUnsupportedTemplateValueType(value);
          }
        }

        const staticPart: string = resolvedStaticParts[0];
        if (staticPart !== '') {
          parentNode.insertBefore(new Text(staticPart), referenceNode);
        }
      };
    }
  };
}
