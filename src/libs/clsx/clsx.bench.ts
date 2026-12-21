import { signal, type Signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { bootstrap } from '../../dom/template/dom-template/operations/bootstrap.ts';
import { html } from '../../dom/template/from/html/html.ts';
import { clsx } from './clsx.ts';

/* Scratch container mounting the template of the reactive update benchmark. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', 'clsx');
document.body.appendChild(scratchContainer);

const ACTIVE_SIGNAL: WritableSignal<boolean> = signal(true);
const DISABLED_SIGNAL: WritableSignal<boolean> = signal(false);

/* mounted template of the reactive update benchmark: the class name signal stays watched */
const CLASS_NAME: Signal<string> = clsx(
  { 'is-active': ACTIVE_SIGNAL, 'is-disabled': DISABLED_SIGNAL },
  'button',
);

bootstrap((): Node => html`<button class=${CLASS_NAME}>Click</button>`, {
  parentNode: scratchContainer,
});

describe('clsx', () => {
  test('create', async ({ bench }): Promise<void> => {
    await bench('create', (): void => {
      clsx({ 'is-active': ACTIVE_SIGNAL, 'is-disabled': DISABLED_SIGNAL }, 'button');
    }).run();
  });

  test('recompute on signal.set', async ({ bench }): Promise<void> => {
    await bench('recompute on signal.set', (): void => {
      ACTIVE_SIGNAL.set(!ACTIVE_SIGNAL());
    }).run();
  });
});
