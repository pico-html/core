import type { PreCookedTemplate } from '../../../pre-cooked-template.ts';
import { generatePreCookedTemplateFromCommentText } from '../generate-pre-cooked-template-from-comment-text.ts';

/**
 * Generates a template rendering the data of the provided comment node.
 *
 * @param node The comment node to render.
 * @returns The template rendering the comment node data.
 */
export function generatePreCookedTemplateFromCommentNode(node: Comment): PreCookedTemplate {
  return generatePreCookedTemplateFromCommentText(node.data);
}
