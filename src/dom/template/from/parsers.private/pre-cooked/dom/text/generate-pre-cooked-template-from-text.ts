import { isPrimitiveValue } from '@xstd/primite-value';
import { isSignal } from '@xstd/signal';
import { weakEffect } from '../../../../../../../libs/weak/weak-effect/weak-effect.ts';
import { createDocumentFragment } from '../../../../../../virtual/document-fragment/create-document-fragment.ts';
import { appendChild } from '../../../../../../virtual/node/node/methods/append-child/append-child.ts';
import { createText } from '../../../../../../virtual/text/create-text.ts';
import {
  type ExtractedStaticAndDynamicPartsOfTemplateString,
  extractStaticAndDynamicPartsOfTemplateString,
} from '../../../../../template-string.private/extract/extract-static-and-dynamic-parts-of-template-string.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';
import { getDynamicTemplateStringPartValue } from '../../../../../template-string.private/parts/dynamic-template-string-part/id/map/operations/get/get-dynamic-template-string-part-value.ts';
import { isPureDynamicTemplateStringPart } from '../../../../../template-string.private/parts/static-template-string-part/is-pure-dynamic-template-string-part/is-pure-dynamic-template-string-part.ts';
import { isPureStaticTemplateStringPart } from '../../../../../template-string.private/parts/static-template-string-part/is-pure-static-template-string-part/is-pure-static-template-string-part.ts';
import { throwUnsupportedTemplateValueType } from '../../../error/throw-unsupported-template-value-type.ts';
import type { PreCookedTemplate } from '../../pre-cooked-template.ts';

/**
 * Generates a template rendering the provided text content.
 *
 * On rendering, primitives are stringified into the text, nodes are inserted as is
 * (mixed content generates a document fragment), and signals create reactive texts.
 *
 * @param input The text content to render.
 * @returns The template rendering the text content.
 */
export function generatePreCookedTemplateFromText(input: string): PreCookedTemplate {
  const { staticParts, ids }: ExtractedStaticAndDynamicPartsOfTemplateString =
    extractStaticAndDynamicPartsOfTemplateString(input);

  return (variables: DynamicTemplateStringPartIdToValueMap): Node => {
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
      return createText(resolvedStaticParts[0]);
    } else if (isPureDynamicTemplateStringPart(resolvedStaticParts)) {
      return unknownValueToNode(values[0]);
    } else {
      const fragment: DocumentFragment = createDocumentFragment();

      for (let i: number = 0; i < values.length; i++) {
        const staticPart: string = resolvedStaticParts[i];
        if (staticPart !== '') {
          appendChild(fragment, createText(staticPart));
        }

        appendChild(fragment, unknownValueToNode(values[i]));
      }

      const staticPart: string = resolvedStaticParts[resolvedStaticParts.length - 1];
      if (staticPart !== '') {
        appendChild(fragment, createText(staticPart));
      }

      return fragment;
    }
  };
}

/* INTERNAL */

function unknownValueToNode(value: unknown): Node {
  if (isSignal(value)) {
    const node: Text = createText();
    weakEffect((node: Text): void => {
      node.data = String(value());
    }, node);
    return node;
  } else if (value instanceof Node) {
    return value;
  } else {
    throwUnsupportedTemplateValueType(value);
  }
}
