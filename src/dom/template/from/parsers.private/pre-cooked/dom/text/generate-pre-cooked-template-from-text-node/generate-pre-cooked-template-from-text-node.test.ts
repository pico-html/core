import { describe, expect, test } from 'vitest';
import { generatePlaceholderOfDynamicTemplateStringPartId } from '../../../../../../template-string.private/parts/dynamic-template-string-part/placeholder/operations/generate/generate-placeholder-of-dynamic-template-string-part-id.ts';
import { generatePreCookedTemplateFromTextNode } from './generate-pre-cooked-template-from-text-node.ts';

describe('generatePreCookedTemplateFromTextNode', () => {
  test('Generates a template rendering the text node data', () => {
    const template = generatePreCookedTemplateFromTextNode(document.createTextNode('hello'));

    const node: Node = template(new Map());

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('hello');
  });

  test('Generates a template rendering the text node data with a dynamic part', () => {
    const template = generatePreCookedTemplateFromTextNode(
      document.createTextNode(`hello ${generatePlaceholderOfDynamicTemplateStringPartId(0)}`),
    );

    const node: Node = template(new Map([[0, 'world']]));

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('hello world');
  });
});
