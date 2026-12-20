import { effectScope, signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { type Props } from '../../../props/props.ts';
import { bootstrap } from '../../dom-template/operations/bootstrap.ts';
import { html } from './html.ts';

/**
 * Creates a fresh `TemplateStringsArray`: its identity differs on each call, forcing a
 * new parse instead of a cache hit.
 */
function createTemplateStringsArray(parts: readonly string[]): TemplateStringsArray {
  return Object.assign([...parts], { raw: [...parts] }) as TemplateStringsArray;
}

/* Scratch container mounting the templates of the reactive update benchmarks. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', 'html');
document.body.appendChild(scratchContainer);

const TEXT_SIGNAL: WritableSignal<string> = signal('a');
const CLASS_SIGNAL: WritableSignal<string> = signal('a');
const MIXED_CLASS_SIGNAL: WritableSignal<string> = signal('a');
const PLACEHOLDER_SIGNAL: WritableSignal<string> = signal('a');

/* mounted templates of the reactive update benchmarks */
bootstrap((): Node => html`<div>Hello ${TEXT_SIGNAL}</div>`, { parentNode: scratchContainer });
bootstrap((): Node => html`<div class=${CLASS_SIGNAL}></div>`, { parentNode: scratchContainer });
bootstrap((): Node => html`<div class="card ${MIXED_CLASS_SIGNAL}"></div>`, {
  parentNode: scratchContainer,
});

const STATIC_PROPS: Props<HTMLInputElement> = {
  value: 'initial value',
  disabled: false,
};

const REACTIVE_PROPS: Props<HTMLInputElement> = {
  value: 'initial value',
  placeholder: PLACEHOLDER_SIGNAL,
};

/* options of the noisiest benchmarks (allocating benchmarks): measured longer to
 * average out the garbage collection pauses */
const BENCH_OPTIONS = { time: 3000, warmupTime: 1000 } as const;

/* Pre-built node of the cloneNode baseline. */
function createBaselineTemplateNode(): HTMLDivElement {
  const div: HTMLDivElement = document.createElement('div');
  div.setAttribute('class', 'card');
  const span1: HTMLSpanElement = document.createElement('span');
  span1.textContent = 'Hello';
  const span2: HTMLSpanElement = document.createElement('span');
  span2.textContent = 'World';
  div.append(span1, span2);
  return div;
}

const BASELINE_TEMPLATE_NODE: HTMLDivElement = createBaselineTemplateNode();

describe('html', () => {
  describe('native happy-dom baseline', () => {
    // /!\ first group: measured on a clean heap, before the allocating benchmarks

    test('create a 3-element tree with attributes and text', async ({ bench }): Promise<void> => {
      await bench('create a 3-element tree with attributes and text', (): void => {
        const div: HTMLDivElement = document.createElement('div');
        div.setAttribute('class', 'card');
        const span1: HTMLSpanElement = document.createElement('span');
        span1.textContent = 'Hello';
        const span2: HTMLSpanElement = document.createElement('span');
        span2.textContent = 'World';
        div.append(span1, span2);
      }).run(BENCH_OPTIONS);
    });

    test('cloneNode of a prebuilt 3-element tree', async ({ bench }): Promise<void> => {
      await bench('cloneNode of a prebuilt 3-element tree', (): void => {
        BASELINE_TEMPLATE_NODE.cloneNode(true);
      }).run();
    });

    test('setAttribute on a detached element', async ({ bench }): Promise<void> => {
      const element: HTMLDivElement = document.createElement('div');

      await bench('setAttribute on a detached element', (): void => {
        element.setAttribute('class', 'card');
      }).run();
    });
  });

  describe('rendering', () => {
    test('static template', async ({ bench }): Promise<void> => {
      await bench('static template', (): void => {
        html`<div class="card"><span>Hello</span><span>World</span></div>`;
      }).run(BENCH_OPTIONS);
    });

    test('primitives in text and attribute positions', async ({ bench }): Promise<void> => {
      await bench('primitives in text and attribute positions', (): void => {
        html`<div
          id=${42}
          title="static"
        >
          Hello ${'world'} ${42}
        </div>`;
      }).run(BENCH_OPTIONS);
    });

    test('event listener', async ({ bench }): Promise<void> => {
      await bench('event listener', (): void => {
        html`<button onclick=${(): void => undefined}>Click</button>`;
      }).run(BENCH_OPTIONS);
    });

    test('nested templates', async ({ bench }): Promise<void> => {
      await bench('nested templates', (): void => {
        html`<div>${html`<span>Inner</span>`}</div>`;
      }).run(BENCH_OPTIONS);
    });

    test('signal in text position', async ({ bench }): Promise<void> => {
      await bench('signal in text position', (): void => {
        effectScope((): void => {
          html`<div>Hello ${TEXT_SIGNAL}</div>`;
        })();
      }).run(BENCH_OPTIONS);
    });

    test('signal in attribute position', async ({ bench }): Promise<void> => {
      await bench('signal in attribute position', (): void => {
        effectScope((): void => {
          html`<div class=${CLASS_SIGNAL}></div>`;
        })();
      }).run(BENCH_OPTIONS);
    });

    test('signal in mixed content attribute', async ({ bench }): Promise<void> => {
      await bench('signal in mixed content attribute', (): void => {
        effectScope((): void => {
          html`<div class="card ${MIXED_CLASS_SIGNAL}"></div>`;
        })();
      }).run(BENCH_OPTIONS);
    });
  });

  describe('directives', () => {
    // /!\ skipped: happy-dom strips the "#" prefix of directive attribute names while
    // parsing ("#ref" becomes "ref"), so directive attributes cannot be rendered in
    // this environment. Re-enable these benchmarks when running in a DOM following the
    // HTML attribute name rules (browsers).

    test.skip('reference hook', async ({ bench }): Promise<void> => {
      await bench('reference hook', (): void => {
        html`<div #ref=${(node: Element): void => node.setAttribute('data-ready', '')}></div>`;
      }).run();
    });

    test.skip('static properties directive', async ({ bench }): Promise<void> => {
      await bench('static properties directive', (): void => {
        html`<input #props=${STATIC_PROPS} />`;
      }).run();
    });

    test.skip('reactive properties directive', async ({ bench }): Promise<void> => {
      await bench('reactive properties directive', (): void => {
        effectScope((): void => {
          html`<input #props=${REACTIVE_PROPS} />`;
        })();
      }).run();
    });
  });

  describe('parsing', () => {
    test('new template string (parsed on each iteration)', async ({ bench }): Promise<void> => {
      await bench('new template string (parsed on each iteration)', (): void => {
        html(createTemplateStringsArray(['<div class="card">Hello ', '</div>']), 'world');
      }).run(BENCH_OPTIONS);
    });
  });

  describe('reactive updates', () => {
    test('signal.set on a reactive text', async ({ bench }): Promise<void> => {
      await bench('signal.set on a reactive text', (): void => {
        TEXT_SIGNAL.set(TEXT_SIGNAL() === 'a' ? 'b' : 'a');
      }).run();
    });

    test('signal.set on a reactive attribute', async ({ bench }): Promise<void> => {
      await bench('signal.set on a reactive attribute', (): void => {
        CLASS_SIGNAL.set(CLASS_SIGNAL() === 'a' ? 'b' : 'a');
      }).run();
    });

    test('signal.set on a mixed content attribute', async ({ bench }): Promise<void> => {
      await bench('signal.set on a mixed content attribute', (): void => {
        MIXED_CLASS_SIGNAL.set(MIXED_CLASS_SIGNAL() === 'a' ? 'b' : 'a');
      }).run();
    });
  });
});
