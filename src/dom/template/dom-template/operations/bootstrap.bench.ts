import { signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { html } from '../../from/html/html.ts';
import { bootstrap } from './bootstrap.ts';

/* Scratch container mounting the benchmarked templates. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', 'bootstrap');
document.body.appendChild(scratchContainer);

const CONTENT_SIGNAL: WritableSignal<string> = signal('a');

/* options of the allocating benchmarks: measured longer to average out the garbage collection pauses */
const BENCH_OPTIONS = { time: 3000, warmupTime: 1000 } as const;

describe('bootstrap', () => {
  describe('native happy-dom baseline', () => {
    // /!\ first group: measured on a clean heap, before the allocating benchmarks

    test('appendChild and removeChild into a connected parent', async ({
      bench,
    }): Promise<void> => {
      const child: HTMLSpanElement = document.createElement('span');

      await bench('appendChild and removeChild into a connected parent', (): void => {
        scratchContainer.appendChild(child);
        scratchContainer.removeChild(child);
      }).run();
    });
  });

  test('mount and unmount a static template', async ({ bench }): Promise<void> => {
    await bench('mount and unmount a static template', (): void => {
      bootstrap(
        (): Node =>
          html`<main>
            <h1>Hello</h1>
            <p>World</p>
          </main>`,
        {
          parentNode: scratchContainer,
        },
      )();
    }).run(BENCH_OPTIONS);
  });

  test('mount and unmount a template with a reactive binding', async ({ bench }): Promise<void> => {
    await bench('mount and unmount a template with a reactive binding', (): void => {
      bootstrap((): Node => html`<main><p>Hello ${CONTENT_SIGNAL}</p></main>`, {
        parentNode: scratchContainer,
      })();
    }).run(BENCH_OPTIONS);
  });
});
