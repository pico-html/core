import { signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { html } from '../../../from/html/html.ts';
import { bootstrap } from '../../operations/bootstrap.ts';
import { $if } from './$if.ts';

/* Scratch container mounting the benchmarked templates. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', '$if');
document.body.appendChild(scratchContainer);

/* dedicated signals: the creation benchmark always renders the initial branch */
const CREATION_CONDITION: WritableSignal<boolean> = signal(true);
const TOGGLE_CONDITION: WritableSignal<boolean> = signal(true);

/* options of the noisiest benchmarks (allocating benchmarks): measured longer to
 * average out the garbage collection pauses */
const BENCH_OPTIONS = { time: 3000, warmupTime: 1000 } as const;

const trueTemplate = (): Node => html`<div>Visible</div>`;
const falseTemplate = (): Node => html`<div>Hidden</div>`;

/* mounted template of the toggle benchmark */
bootstrap(
  (): Node => html`<section>${$if(TOGGLE_CONDITION, trueTemplate, falseTemplate)}</section>`,
  { parentNode: scratchContainer },
);

describe('$if', () => {
  test('create, mount and unmount', async ({ bench }): Promise<void> => {
    await bench('create, mount and unmount', (): void => {
      bootstrap(
        (): Node =>
          html`<section>${$if(CREATION_CONDITION, trueTemplate, falseTemplate)}</section>`,
        { parentNode: scratchContainer },
      )();
    }).run();
  });

  test('toggle the condition', async ({ bench }): Promise<void> => {
    await bench('toggle the condition', (): void => {
      TOGGLE_CONDITION.set(!TOGGLE_CONDITION());
    }).run(BENCH_OPTIONS);
  });
});
