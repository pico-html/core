import { createFragment } from '../../../../../../../virtual/fragment/create-fragment.ts';
import type { Fragment } from '../../../../../../../virtual/fragment/fragment.ts';
import { appendChild } from '../../../../../../../virtual/node/node/methods/append-child/append-child.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../../../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';
import type { PreCookedTemplate } from '../../../pre-cooked-template.ts';
import { generatePreCookedTemplateFromNode } from '../generate-pre-cooked-template-from-node.ts';

/**
 * Generates a template reproducing the children of the provided node, in order.
 *
 * @param node The node whose children are reproduced.
 * @returns The template rendering the single reproduced child when there is only one,
 * else a fragment containing all the reproduced children.
 */
export function generatePreCookedTemplateFromChildNodes(node: Node): PreCookedTemplate {
  const preCookedTemplates: PreCookedTemplate[] = [];

  let child: Node | null = node.firstChild;
  while (child !== null) {
    preCookedTemplates.push(generatePreCookedTemplateFromNode(child));
    child = child.nextSibling;
  }

  return (variables: DynamicTemplateStringPartIdToValueMap): Node => {
    const nodes: Node[] = preCookedTemplates.map((partialTemplate: PreCookedTemplate): Node => {
      return partialTemplate(variables);
    });

    if (nodes.length === 1) {
      return nodes[0];
    } else {
      // const fragment: DocumentFragment = createDocumentFragment();
      const fragment: Fragment = createFragment();
      for (const node of nodes) {
        appendChild(fragment, node);
      }
      return fragment;
    }
  };
}
