import { effectScope, signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { bootstrap } from '../../dom-template/operations/bootstrap.ts';
import { text } from './text.ts';

/* Scratch container mounting the template of the reactive update benchmark. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', 'text');
document.body.appendChild(scratchContainer);

const CONTENT_SIGNAL: WritableSignal<string> = signal('a');

/* mounted template of the reactive update benchmark */
bootstrap((): Node => text`value: ${CONTENT_SIGNAL}`, { parentNode: scratchContainer });

describe('text', () => {
  describe('native happy-dom baseline', () => {
    // /!\ first group: measured on a clean heap, before the allocating benchmarks

    test('Text.data write', async ({ bench }): Promise<void> => {
      const textNode: Text = document.createTextNode('');

      await bench('Text.data write', (): void => {
        textNode.data = 'x';
      }).run();
    });
  });

  describe('rendering', () => {
    test('static template', async ({ bench }): Promise<void> => {
      await bench('static template', (): void => {
        text`Hello world`;
      }).run();
    });

    test('primitive values', async ({ bench }): Promise<void> => {
      await bench('primitive values', (): void => {
        text`Hello ${'world'} ${42}`;
      }).run();
    });

    test('signal in text position', async ({ bench }): Promise<void> => {
      await bench('signal in text position', (): void => {
        effectScope((): void => {
          text`value: ${CONTENT_SIGNAL}`;
        })();
      }).run();
    });
  });

  describe('reactive updates', () => {
    test('signal.set on a reactive text', async ({ bench }): Promise<void> => {
      await bench('signal.set on a reactive text', (): void => {
        CONTENT_SIGNAL.set(CONTENT_SIGNAL() === 'a' ? 'b' : 'a');
      }).run();
    });
  });
});
