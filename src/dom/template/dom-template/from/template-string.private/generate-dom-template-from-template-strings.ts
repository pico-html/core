import { generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues } from '../../../template-string.private/parts/dynamic-template-string-part/id/map/operations/generate/generate-dynamic-template-string-part-id-to-value-map-from-template-string-values.ts';
import { replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders } from '../../../template-string.private/parts/dynamic-template-string-part/placeholder/operations/replace/replace-template-string-values-by-dynamic-template-string-part-placeholders.ts';
import { domTemplate, type DOMTemplate } from '../../dom-template.ts';
import type { UnresolvedFastDOMTemplate } from '../../fast.private/unresolved/unresolved-fast-dom-template.ts';

export function generateDOMTemplateFromTemplateStrings(
  parse: (content: string) => UnresolvedFastDOMTemplate,
): DOMTemplateFromTemplateStrings {
  const CACHED_PARTIAL_TEMPLATES: WeakMap<TemplateStringsArray, UnresolvedFastDOMTemplate> =
    new Map();

  return (parts: TemplateStringsArray, ...values: readonly unknown[]): DOMTemplate => {
    let template: UnresolvedFastDOMTemplate | undefined = CACHED_PARTIAL_TEMPLATES.get(parts);

    if (template === undefined) {
      template = parse(
        replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders(parts, values),
      );
      CACHED_PARTIAL_TEMPLATES.set(parts, template);
    }

    return domTemplate(
      template(generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues(values)),
    );
  };
}

export interface DOMTemplateFromTemplateStrings {
  (parts: TemplateStringsArray, ...values: unknown[]): DOMTemplate;
}
