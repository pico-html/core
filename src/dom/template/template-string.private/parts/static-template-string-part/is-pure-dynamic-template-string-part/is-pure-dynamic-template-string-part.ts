import type { StaticTemplateStringParts } from '../static-template-string-parts.ts';

/**
 * Determines whether the given static parts of a template string represent a purely dynamic template string part.
 *
 * A purely dynamic template string part is identified when the static parts array contains exactly
 * two elements, both of which are empty strings.
 *
 * @param {StaticTemplateStringParts} staticParts The static parts of a template string.
 * @returns {boolean} Returns true if the static parts represent a purely dynamic template string part, otherwise false.
 */
export function isPureDynamicTemplateStringPart(staticParts: StaticTemplateStringParts): boolean {
  return staticParts.length === 2 && staticParts[0] === '' && staticParts[1] === '';
}
