import { effectScope, signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { bootstrap } from '../../dom-template/operations/bootstrap.ts';
import { svg } from './svg.ts';

/* Scratch container mounting the template of the reactive update benchmark. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', 'svg');
document.body.appendChild(scratchContainer);

const LABEL_SIGNAL: WritableSignal<string> = signal('a');

/* mounted template of the reactive update benchmark */
bootstrap(
  (): Node =>
    svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><text x="0" y="15">${LABEL_SIGNAL}</text></svg>`,
  { parentNode: scratchContainer },
);

describe('svg', () => {
  describe('rendering', () => {
    test('static template', async ({ bench }): Promise<void> => {
      await bench('static template', (): void => {
        svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><circle cx="10" cy="10" r="8"/><rect x="40" y="5" width="20" height="10"/></svg>`;
      }).run();
    });

    test('signal in text position', async ({ bench }): Promise<void> => {
      await bench('signal in text position', (): void => {
        effectScope((): void => {
          svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><text x="0" y="15">${LABEL_SIGNAL}</text></svg>`;
        })();
      }).run();
    });
  });

  describe('reactive updates', () => {
    test('signal.set on a reactive text', async ({ bench }): Promise<void> => {
      await bench('signal.set on a reactive text', (): void => {
        LABEL_SIGNAL.set(LABEL_SIGNAL() === 'a' ? 'b' : 'a');
      }).run();
    });
  });
});
