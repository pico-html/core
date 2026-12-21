import type { StaticTemplateStringParts } from '../static-template-string-parts.ts';

/**
 * Determines if the given static template string parts consist of a single, pure static part.
 *
 * @param staticParts The static parts of a template string.
 * @returns A boolean value indicating whether the static parts contain exactly one static part.
 */
export function isPureStaticTemplateStringPart(staticParts: StaticTemplateStringParts): boolean {
  return staticParts.length === 1;
}
