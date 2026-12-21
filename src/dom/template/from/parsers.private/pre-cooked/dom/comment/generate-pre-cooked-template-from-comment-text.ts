import { isPrimitiveValue } from '@xstd/primite-value';
import { isSignal, type Signal } from '@xstd/signal';
import { weakEffect } from '../../../../../../../libs/weak/weak-effect/weak-effect.ts';
import { createComment } from '../../../../../../virtual/comment/create-comment.ts';
import {
  type ExtractedStaticAndDynamicPartsOfTemplateString,
  extractStaticAndDynamicPartsOfTemplateString,
} from '../../../../../template-string.private/extract/extract-static-and-dynamic-parts-of-template-string.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';
import { getDynamicTemplateStringPartValue } from '../../../../../template-string.private/parts/dynamic-template-string-part/id/map/operations/get/get-dynamic-template-string-part-value.ts';
import { isPureStaticTemplateStringPart } from '../../../../../template-string.private/parts/static-template-string-part/is-pure-static-template-string-part/is-pure-static-template-string-part.ts';
import { throwUnsupportedTemplateValueType } from '../../../error/throw-unsupported-template-value-type.ts';
import type { PreCookedTemplate } from '../../pre-cooked-template.ts';

/**
 * Generates a template rendering the provided comment content.
 *
 * On rendering, primitives are stringified into the comment, and signals create a
 * reactive comment content. Nodes are not supported inside a comment.
 *
 * @param input The comment content to render.
 * @returns The template rendering the comment content.
 */
export function generatePreCookedTemplateFromCommentText(input: string): PreCookedTemplate {
  const { staticParts, ids }: ExtractedStaticAndDynamicPartsOfTemplateString =
    extractStaticAndDynamicPartsOfTemplateString(input);

  return (variables: DynamicTemplateStringPartIdToValueMap): Node => {
    const resolvedStaticParts: string[] = [staticParts[0]];
    const values: Signal<unknown>[] = [];

    // resolve static parts and values
    for (let i: number = 0; i < ids.length; i++) {
      const value: unknown = getDynamicTemplateStringPartValue(variables, ids[i]);

      if (isPrimitiveValue(value)) {
        resolvedStaticParts[resolvedStaticParts.length - 1] += String(value) + staticParts[i + 1];
      } else if (isSignal(value)) {
        resolvedStaticParts.push(staticParts[i + 1]);
        values.push(value);
      } else {
        throwUnsupportedTemplateValueType(value);
      }
    }

    const node: Comment = createComment();

    if (isPureStaticTemplateStringPart(resolvedStaticParts)) {
      node.data = resolvedStaticParts[0];
    } else {
      weakEffect((node: Comment): void => {
        let content: string = '';
        for (let i: number = 0; i < values.length; i++) {
          content += resolvedStaticParts[i] + String(values[i]());
        }
        content += resolvedStaticParts[resolvedStaticParts.length - 1];
        node.data = content;
      }, node);
    }

    return node;
  };
}
