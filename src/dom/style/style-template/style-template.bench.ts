import type { UndoFunction } from '@xstd/undo-function';
import { describe, test } from 'vitest';
import { style } from '../../reference-hook/html-element/built-in/style/style.ts';
import { bootstrap } from '../../template/dom-template/operations/bootstrap.ts';
import { html } from '../../template/from/html/html.ts';
import { StyleTemplate } from './style-template.ts';

/* Scratch container mounting the benchmarked templates. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', 'style-template');
document.body.appendChild(scratchContainer);

const CSS: string = `
  :host { display: inline-block; }
  :host(:hover) { background: ghostwhite; }
  :host-context(.theme-dark) { color: white; }
  @media (min-width: 400px) { :host { padding: 4px; } }
`;

/* template applied by the style hook benchmark */
const TEMPLATE: StyleTemplate = StyleTemplate.parse(CSS);

/* hook invoking the style template: invoked manually since happy-dom strips the "#"
 * prefix of directive attribute names, preventing the "#ref" directive from working */
const styleHook = style(TEMPLATE);

describe('StyleTemplate', () => {
  describe('parse', () => {
    test('parse a new style template', async ({ bench }): Promise<void> => {
      await bench('parse a new style template', (): void => {
        StyleTemplate.parse(CSS);
      }).run();
    });
  });

  describe('style hook', () => {
    test('mount and unmount a styled element', async ({ bench }): Promise<void> => {
      await bench('mount and unmount a styled element', (): void => {
        const undo: UndoFunction = bootstrap(
          (): Node => {
            const button: Node = html`<button>Click</button>`;
            styleHook(button as HTMLElement);
            return button;
          },
          { parentNode: scratchContainer },
        );
        undo();
      }).run();
    });
  });
});
