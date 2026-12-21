import { signal, type Signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { bootstrap } from '../../../../dom/template/dom-template/operations/bootstrap.ts';
import { html } from '../../../../dom/template/from/html/html.ts';
import {
  stringBooleanAttribute,
  type StringBooleanAttributeValue,
} from './string-boolean-attribute.ts';

/* Scratch container mounting the template of the reactive update benchmark. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', 'string-boolean-attribute');
document.body.appendChild(scratchContainer);

const EXPANDED_SIGNAL: WritableSignal<boolean> = signal(false);

/* mounted template of the reactive update benchmark: the mapped signal stays watched */
const ARIA_EXPANDED: Signal<StringBooleanAttributeValue> = stringBooleanAttribute(EXPANDED_SIGNAL);

bootstrap((): Node => html`<button aria-expanded=${ARIA_EXPANDED}>Menu</button>`, {
  parentNode: scratchContainer,
});

describe('stringBooleanAttribute', () => {
  test('create', async ({ bench }): Promise<void> => {
    await bench('create', (): void => {
      stringBooleanAttribute(EXPANDED_SIGNAL);
    }).run();
  });

  test('recompute on signal.set', async ({ bench }): Promise<void> => {
    await bench('recompute on signal.set', (): void => {
      EXPANDED_SIGNAL.set(!EXPANDED_SIGNAL());
    }).run();
  });
});
