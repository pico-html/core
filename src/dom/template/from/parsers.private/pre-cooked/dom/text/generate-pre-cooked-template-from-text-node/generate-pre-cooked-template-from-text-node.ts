import type { PreCookedTemplate } from '../../../pre-cooked-template.ts';
import { generatePreCookedTemplateFromText } from '../generate-pre-cooked-template-from-text.ts';

/**
 * Generates a template rendering the data of the provided text node.
 *
 * @param node The text node to render.
 * @returns The template rendering the text node data.
 */
export function generatePreCookedTemplateFromTextNode(node: Text): PreCookedTemplate {
  return generatePreCookedTemplateFromText(node.data);
}
