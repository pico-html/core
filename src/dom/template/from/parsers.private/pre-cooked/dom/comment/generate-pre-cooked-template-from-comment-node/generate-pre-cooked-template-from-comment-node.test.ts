import { describe, expect, test } from 'vitest';
import { generatePreCookedTemplateFromCommentNode } from './generate-pre-cooked-template-from-comment-node.ts';

describe('generatePreCookedTemplateFromCommentNode', () => {
  test('Generates a template rendering the data of the provided comment node', () => {
    const node: Node = generatePreCookedTemplateFromCommentNode(document.createComment('hello'))(
      new Map(),
    );

    expect(node).toBeInstanceOf(Comment);
    expect((node as Comment).data).toBe('hello');
  });
});
