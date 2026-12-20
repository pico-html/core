import { signal, type Signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { bootstrap } from '../../dom/template/dom-template/operations/bootstrap.ts';
import { html } from '../../dom/template/from/html/html.ts';
import { stlx } from './stlx.ts';

/* Scratch container mounting the template of the reactive update benchmark. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', 'stlx');
document.body.appendChild(scratchContainer);

const COLOR_SIGNAL: WritableSignal<string> = signal('red');
const DISPLAY_SIGNAL: WritableSignal<string> = signal('block');

/* mounted template of the reactive update benchmark: the style signal stays watched */
const STYLE: Signal<string> = stlx(
  { color: COLOR_SIGNAL, display: DISPLAY_SIGNAL },
  'font-weight: bold',
);

bootstrap((): Node => html`<span style=${STYLE}>Text</span>`, {
  parentNode: scratchContainer,
});

describe('stlx', () => {
  test('create', async ({ bench }): Promise<void> => {
    await bench('create', (): void => {
      stlx({ color: COLOR_SIGNAL, display: DISPLAY_SIGNAL }, 'font-weight: bold');
    }).run();
  });

  test('recompute on signal.set', async ({ bench }): Promise<void> => {
    await bench('recompute on signal.set', (): void => {
      COLOR_SIGNAL.set(COLOR_SIGNAL() === 'red' ? 'blue' : 'red');
    }).run();
  });
});
