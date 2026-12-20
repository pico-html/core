import { signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { html } from '../../../from/html/html.ts';
import { bootstrap } from '../../operations/bootstrap.ts';
import { $switch } from './$switch.ts';

/* Scratch container mounting the benchmarked templates. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', '$switch');
document.body.appendChild(scratchContainer);

/* dedicated signals: the creation benchmark always renders the initial case */
const CREATION_ROUTE: WritableSignal<string> = signal('home');
const TOGGLE_ROUTE: WritableSignal<string> = signal('home');
const SAME_ROUTE: WritableSignal<string> = signal('home');

const cases = [
  ['home', (): Node => html`<div>Home</div>`],
  ['about', (): Node => html`<div>About</div>`],
  ['contact', (): Node => html`<div>Contact</div>`],
] as const;

/* options of the noisiest benchmarks (allocating benchmarks): measured longer to
 * average out the garbage collection pauses */
const BENCH_OPTIONS = { time: 3000, warmupTime: 1000 } as const;

/* mounted templates of the toggle benchmarks */
bootstrap((): Node => html`<nav>${$switch(TOGGLE_ROUTE, [...cases])}</nav>`, {
  parentNode: scratchContainer,
});
bootstrap((): Node => html`<nav>${$switch(SAME_ROUTE, [...cases])}</nav>`, {
  parentNode: scratchContainer,
});

describe('$switch', () => {
  test('create, mount and unmount', async ({ bench }): Promise<void> => {
    await bench('create, mount and unmount', (): void => {
      bootstrap((): Node => html`<nav>${$switch(CREATION_ROUTE, [...cases])}</nav>`, {
        parentNode: scratchContainer,
      })();
    }).run();
  });

  test('switch to another case', async ({ bench }): Promise<void> => {
    await bench('switch to another case', (): void => {
      TOGGLE_ROUTE.set(TOGGLE_ROUTE() === 'home' ? 'about' : 'home');
    }).run(BENCH_OPTIONS);
  });

  test('set the current case (no re-render)', async ({ bench }): Promise<void> => {
    await bench('set the current case (no re-render)', (): void => {
      SAME_ROUTE.set('home');
    }).run();
  });
});
