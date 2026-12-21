import { createElementNS } from '../../../../../../virtual/element/create-element-ns.ts';
import { appendChild } from '../../../../../../virtual/node/node/methods/append-child/append-child.ts';
import { isHTMLTemplateElement } from '../../../../../../virtual/template/is-html-template-element.ts';
import { generatePreCookedAttributeTemplateFromAttr } from '../../../../../attribute-template.private/unresolved/from/attr/generate-pre-cooked-attribute-template-from-attr.ts';
import type { PreCookedAttributeTemplate } from '../../../../../attribute-template.private/unresolved/pre-cooked-attribute-template.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';

import type { PreCookedTemplate } from '../../pre-cooked-template.ts';
import { generatePreCookedTemplateFromNode } from '../node/generate-pre-cooked-template-from-node.ts';

/**
 * Generates a template creating a copy of the provided element: same namespace and tag
 * name, same attributes (static, reactive or directive-based), and reproduced children.
 *
 * @param node The element to reproduce.
 * @returns The template creating the element copy.
 */
export function generateUnresolvedDOMTemplateFromElement(node: Element): PreCookedTemplate {
  const namespace: string = node.namespaceURI!;
  const name: string = node.localName;
  let is: string | undefined;

  // an HTML <template> element stores its children inside its `content` fragment
  // (not as direct children): they are reproduced into the generated template's content
  const isHTMLTemplate: boolean = isHTMLTemplateElement(node);

  const preCookedAttributeTemplates: PreCookedAttributeTemplate[] = [];

  for (let i: number = 0; i < node.attributes.length; i++) {
    const attr: Attr = node.attributes[i];

    if (attr.name === 'is') {
      is = attr.value;
    } else {
      preCookedAttributeTemplates.push(generatePreCookedAttributeTemplateFromAttr(attr));
    }
  }

  const preCookedChildTemplates: PreCookedTemplate[] = [];

  const childParentNode: Node = isHTMLTemplate ? (node as HTMLTemplateElement).content : node;

  let child: Node | null = childParentNode.firstChild;
  while (child !== null) {
    preCookedChildTemplates.push(generatePreCookedTemplateFromNode(child));
    child = child.nextSibling;
  }

  return (variables: DynamicTemplateStringPartIdToValueMap): Element => {
    const element: Element = createElementNS(namespace, name, { is });

    for (const attributeTemplate of preCookedAttributeTemplates) {
      attributeTemplate(variables, element);
    }

    const childContainer: Node = isHTMLTemplate
      ? (element as HTMLTemplateElement).content
      : element;

    for (const childTemplate of preCookedChildTemplates) {
      appendChild(childContainer, childTemplate(variables));
    }

    return element;
  };
}
