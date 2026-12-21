import { generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues } from '../../../template-string.private/parts/dynamic-template-string-part/id/map/operations/generate/generate-dynamic-template-string-part-id-to-value-map-from-template-string-values.ts';
import { replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders } from '../../../template-string.private/parts/dynamic-template-string-part/placeholder/operations/replace/replace-template-string-values-by-dynamic-template-string-part-placeholders.ts';
import type { PreCookedTemplate } from '../pre-cooked/pre-cooked-template.ts';

/**
 * Creates a template string tag function rendering the parsed content of the provided
 * parser.
 *
 * Each template string is parsed only once: the parsed result is cached and re-rendered
 * with the current values on every invocation.
 *
 * @param parse Parses the content of a template string into a template.
 * @returns The tag function rendering template strings.
 */
export function generateDOMTemplateFromTemplateStrings(
  parse: (content: string) => PreCookedTemplate,
): DOMTemplateFromTemplateStrings {
  const CACHED_PARTIAL_TEMPLATES: WeakMap<TemplateStringsArray, PreCookedTemplate> = new WeakMap();

  return (parts: TemplateStringsArray, ...values: readonly unknown[]): Node => {
    let template: PreCookedTemplate | undefined = CACHED_PARTIAL_TEMPLATES.get(parts);

    if (template === undefined) {
      template = parse(
        replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders(parts, values),
      );
      CACHED_PARTIAL_TEMPLATES.set(parts, template);
    }

    return template(generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues(values));
  };
}

/**
 * A template string tag function generating a DOM `Node`.
 */
export interface DOMTemplateFromTemplateStrings {
  (parts: TemplateStringsArray, ...values: unknown[]): Node;
}
