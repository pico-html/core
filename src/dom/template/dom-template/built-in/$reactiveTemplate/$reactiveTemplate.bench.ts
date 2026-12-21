import { signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { html } from '../../../from/html/html.ts';
import { bootstrap } from '../../operations/bootstrap.ts';
import { $reactiveTemplate } from './$reactiveTemplate.ts';

/* Scratch container mounting the benchmarked templates. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', '$reactiveTemplate');
document.body.appendChild(scratchContainer);

const firstView = (): Node => html`<div>First view</div>`;
const secondView = (): Node => html`<div>Second view</div>`;

/* options of the noisiest benchmarks (allocating benchmarks): measured longer to
 * average out the garbage collection pauses */
const BENCH_OPTIONS = { time: 3000, warmupTime: 1000 } as const;

/* dedicated signals: the creation benchmark always renders the initial template */
const CREATION_VIEW: WritableSignal<() => Node> = signal(firstView);
const SWAP_VIEW: WritableSignal<() => Node> = signal(firstView);

/* mounted template of the swap benchmark */
bootstrap((): Node => html`<main>${$reactiveTemplate(SWAP_VIEW)}</main>`, {
  parentNode: scratchContainer,
});

describe('$reactiveTemplate', () => {
  test('create, mount and unmount', async ({ bench }): Promise<void> => {
    await bench('create, mount and unmount', (): void => {
      bootstrap((): Node => html`<main>${$reactiveTemplate(CREATION_VIEW)}</main>`, {
        parentNode: scratchContainer,
      })();
    }).run();
  });

  test('swap the rendered template', async ({ bench }): Promise<void> => {
    await bench('swap the rendered template', (): void => {
      SWAP_VIEW.set(SWAP_VIEW() === firstView ? secondView : firstView);
    }).run(BENCH_OPTIONS);
  });
});
