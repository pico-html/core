import type { FastAttributeTemplate } from '../../../../../../attribute-template.private/fast/fast-attribute-template.ts';
import { generateUnresolvedFastAttributeTemplateFromAttr } from '../../../../../../attribute-template.private/fast/unresolved/from/attr/generate-unresolved-fast-attribute-template-from-attr.ts';
import type { UnresolvedFastAttributeTemplate } from '../../../../../../attribute-template.private/fast/unresolved/unresolved-fast-attribute-template.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../../../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';
import type { FastDOMTemplate } from '../../../../fast-dom-template.ts';

import type { UnresolvedFastDOMTemplate } from '../../../unresolved-fast-dom-template.ts';
import { generateUnresolvedFastDOMTemplateFromChildNodes } from '../node/child-nodes/generate-unresolved-fast-dom-template-from-child-nodes.ts';

/**
 * Generates an unresolved DOM template from the provided DOM element.
 * The resulting unresolved template generates a `FastDOMTemplate` when executed
 * with dynamic template variable mappings, which can then be used to
 * create or insert DOM elements and their attributes efficiently.
 *
 * @param {Element} node The DOM element from which to generate the unresolved template.
 *  This node and its attributes define the structure and metadata for the resulting DOM template.
 * @returns {UnresolvedFastDOMTemplate} The unresolved DOM template function. When invoked with
 *  a mapping of dynamic template string parts to their values,
 *  it produces a `FastDOMTemplate` that outlines how to
 *  construct and insert the actual DOM structure.
 */
export function generateUnresolvedFastDOMTemplateFromElement(
  node: Element,
): UnresolvedFastDOMTemplate {
  const namespace: string = node.namespaceURI!;
  const name: string = node.tagName.toLowerCase();
  let is: string | undefined;

  const unresolvedVAttributeTemplates: UnresolvedFastAttributeTemplate[] = [];

  for (let i: number = 0; i < node.attributes.length; i++) {
    const attr: Attr = node.attributes[i];

    if (attr.name === 'is') {
      is = attr.value;
    } else {
      unresolvedVAttributeTemplates.push(generateUnresolvedFastAttributeTemplateFromAttr(attr));
    }
  }

  const unresolvedChildNodeTemplate: UnresolvedFastDOMTemplate =
    generateUnresolvedFastDOMTemplateFromChildNodes(node);

  return (variables: DynamicTemplateStringPartIdToValueMap): FastDOMTemplate => {
    const attributeTemplates: readonly FastAttributeTemplate[] = unresolvedVAttributeTemplates.map(
      (unresolvedVAttributeTemplate: UnresolvedFastAttributeTemplate): FastAttributeTemplate => {
        return unresolvedVAttributeTemplate(variables);
      },
    );

    const childNodeTemplate: FastDOMTemplate = unresolvedChildNodeTemplate(variables);

    return (parentNode: Node, referenceNode: Node | null): void => {
      const element: Element = parentNode.insertBefore(
        document.createElementNS(namespace, name, { is }),
        referenceNode,
      );

      for (let i: number = 0; i < attributeTemplates.length; i++) {
        attributeTemplates[i](element);
      }

      childNodeTemplate(element, null);
    };
  };
}
