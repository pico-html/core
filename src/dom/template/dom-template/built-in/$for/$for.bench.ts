import { signal, type WritableSignal } from '@xstd/signal';
import { describe, test } from 'vitest';
import { html } from '../../../from/html/html.ts';
import { bootstrap } from '../../operations/bootstrap.ts';
import { $for, type PicoForLoopTemplateContext, type PicoForLoopTrackFunction } from './$for.ts';

interface User {
  readonly id: number;
  readonly name: string;
}

/* Scratch container mounting the benchmarked templates. */
const scratchContainer: HTMLDivElement = document.createElement('div');
scratchContainer.setAttribute('data-bench', '$for');
document.body.appendChild(scratchContainer);

function createUsers(offset: number, count: number): User[] {
  return Array.from({ length: count }, (_: undefined, index: number): User => {
    return { id: offset + index, name: `user-${offset + index}` };
  });
}

const itemTemplate = (user: User, { index }: PicoForLoopTemplateContext): Node =>
  html`<li data-position=${index}>${user.name}</li>`;

const trackById: PicoForLoopTrackFunction<User> = (user: User): unknown => user.id;

/* dedicated signals: the creation benchmarks always render their initial items */
const CREATE_100_ITEMS: WritableSignal<Iterable<User>> = signal(createUsers(0, 100));
const CREATE_1000_ITEMS: WritableSignal<Iterable<User>> = signal(createUsers(0, 1000));

/* pre-built lists of the update benchmarks: same ids for reordering, disjoint ids for replacement */
const REORDER_LIST_A: readonly User[] = createUsers(0, 100);
const REORDER_LIST_B: readonly User[] = [...REORDER_LIST_A].reverse();
const REPLACE_LIST_A: readonly User[] = createUsers(0, 100);
const REPLACE_LIST_B: readonly User[] = createUsers(100, 100);

const REORDER_ITEMS: WritableSignal<Iterable<User>> = signal(REORDER_LIST_A);
const REPLACE_ITEMS: WritableSignal<Iterable<User>> = signal(REPLACE_LIST_A);

/* options of the noisiest benchmarks (allocating benchmarks): measured longer to
 * average out the garbage collection pauses */
const BENCH_OPTIONS = { time: 3000, warmupTime: 1000 } as const;

/* mounted templates of the update benchmarks */
bootstrap(
  (): Node =>
    html`<ul>
      ${$for(REORDER_ITEMS, itemTemplate, { track: trackById })}
    </ul>`,
  {
    parentNode: scratchContainer,
  },
);
bootstrap(
  (): Node =>
    html`<ul>
      ${$for(REPLACE_ITEMS, itemTemplate, { track: trackById })}
    </ul>`,
  {
    parentNode: scratchContainer,
  },
);

describe('$for', () => {
  test('create, mount and unmount 100 items', async ({ bench }): Promise<void> => {
    await bench('create, mount and unmount 100 items', (): void => {
      bootstrap(
        (): Node =>
          html`<ul>
            ${$for(CREATE_100_ITEMS, itemTemplate, { track: trackById })}
          </ul>`,
        { parentNode: scratchContainer },
      )();
    }).run();
  });

  test('create, mount and unmount 1000 items', async ({ bench }): Promise<void> => {
    await bench('create, mount and unmount 1000 items', (): void => {
      bootstrap(
        (): Node =>
          html`<ul>
            ${$for(CREATE_1000_ITEMS, itemTemplate, { track: trackById })}
          </ul>`,
        { parentNode: scratchContainer },
      )();
    }).run();
  });

  test('reorder 100 items (recycled)', async ({ bench }): Promise<void> => {
    await bench('reorder 100 items (recycled)', (): void => {
      REORDER_ITEMS.set(REORDER_ITEMS() === REORDER_LIST_A ? REORDER_LIST_B : REORDER_LIST_A);
    }).run(BENCH_OPTIONS);
  });

  test('replace 100 items (detached and created)', async ({ bench }): Promise<void> => {
    await bench('replace 100 items (detached and created)', (): void => {
      REPLACE_ITEMS.set(REPLACE_ITEMS() === REPLACE_LIST_A ? REPLACE_LIST_B : REPLACE_LIST_A);
    }).run(BENCH_OPTIONS);
  });
});
