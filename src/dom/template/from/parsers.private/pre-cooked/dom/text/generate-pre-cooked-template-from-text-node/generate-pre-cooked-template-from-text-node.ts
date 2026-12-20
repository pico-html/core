import type { PreCookedTemplate } from '../../../pre-cooked-template.ts';
import { generatePreCookedTemplateFromText } from '../generate-pre-cooked-template-from-text.ts';

export function generatePreCookedTemplateFromTextNode(node: Text): PreCookedTemplate {
  return generatePreCookedTemplateFromText(node.data);
}
