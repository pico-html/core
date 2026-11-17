import type { DynamicTemplateStringPartIdToValueMap } from '../../../../../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';
import type { FastDOMTemplate } from '../../../../../fast-dom-template.ts';
import type { UnresolvedFastDOMTemplate } from '../../../../unresolved-fast-dom-template.ts';
import { generateUnresolvedFastDOMTemplateFromNode } from '../generate-unresolved-fast-dom-template-from-node.ts';

/**
 * Generates an unresolved DOM template function from the child nodes of a given DOM node.
 *
 * This method processes the child nodes of the specified DOM node, generates unresolved templates for each child,
 * and combines them into a single unresolved DOM template. The resulting template function becomes resolvable later
 * with specific variable mappings and can be applied to a target DOM structure.
 *
 * @param {Node} node The DOM node whose child nodes will be used to generate the unresolved DOM template.
 * @returns {UnresolvedFastDOMTemplate} A function representing the unresolved DOM template, which can be resolved with variables
 *  and applied to any target node structure.
 */
export function generateUnresolvedFastDOMTemplateFromChildNodes(
  node: Node,
): UnresolvedFastDOMTemplate {
  const partialTemplates: UnresolvedFastDOMTemplate[] = [];

  let child: Node | null = node.firstChild;
  while (child !== null) {
    partialTemplates.push(generateUnresolvedFastDOMTemplateFromNode(child));
    child = child.nextSibling;
  }

  return (variables: DynamicTemplateStringPartIdToValueMap): FastDOMTemplate => {
    const templates: FastDOMTemplate[] = partialTemplates.map(
      (partialTemplate: UnresolvedFastDOMTemplate): FastDOMTemplate => {
        return partialTemplate(variables);
      },
    );

    return (parentNode: Node, referenceNode: Node | null): void => {
      for (let i: number = 0; i < templates.length; i++) {
        templates[i](parentNode, referenceNode);
      }
    };
  };
}
