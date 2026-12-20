import type { DynamicTemplateStringPartId } from '../parts/dynamic-template-string-part/id/dynamic-template-string-part-id.ts';
import type { DynamicTemplateStringPartIds } from '../parts/dynamic-template-string-part/id/dynamic-template-string-part-ids.ts';
import { DYNAMIC_TEMPLATE_STRING_PART_PLACEHOLDER_REGEXP } from '../parts/dynamic-template-string-part/placeholder/dynamic-template-string-part-placeholder-regexp.ts';
import type { StaticTemplateStringPart } from '../parts/static-template-string-part/static-template-string-part.ts';
import type { StaticTemplateStringParts } from '../parts/static-template-string-part/static-template-string-parts.ts';

/**
 * The static and dynamic parts extracted from a template string.
 */
export interface ExtractedStaticAndDynamicPartsOfTemplateString {
  /** The static strings surrounding each dynamic part. */
  readonly staticParts: StaticTemplateStringParts;
  /** The id of each dynamic part, in order of appearance. */
  readonly ids: DynamicTemplateStringPartIds;
}

/**
 * Extracts static and dynamic parts from the given template string.
 *
 * @param {string} input The input string to extract static and dynamic parts.
 * @returns {ExtractedStaticAndDynamicPartsOfTemplateString} An object containing the static and dynamic parts of the input string.
 */
export function extractStaticAndDynamicPartsOfTemplateString(
  input: string,
): ExtractedStaticAndDynamicPartsOfTemplateString {
  const staticParts: StaticTemplateStringPart[] = [];
  const ids: DynamicTemplateStringPartId[] = [];

  DYNAMIC_TEMPLATE_STRING_PART_PLACEHOLDER_REGEXP.lastIndex = 0;
  let match: RegExpExecArray | null;
  let lastMatchEndIndex: number = 0;

  while ((match = DYNAMIC_TEMPLATE_STRING_PART_PLACEHOLDER_REGEXP.exec(input)) !== null) {
    staticParts.push(input.slice(lastMatchEndIndex, match.index));
    ids.push(parseInt(match[1], 10));
    lastMatchEndIndex = match.index + match[0].length;
  }

  staticParts.push(input.slice(lastMatchEndIndex));

  return {
    staticParts,
    ids,
  };
}
