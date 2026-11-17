import { batch, effect, signal, type Signal, untracked, type WritableSignal } from '@xstd/signal';
import {
  type CapturedInjectionContext,
  InjectionContext,
} from '../../../../../injection-context/injection-context.ts';
import { uid } from '../../../../../misc/uid.ts';
import { DOMMutations } from '../../../../dom-mutations/dom-mutations.ts';
import { VirtualContainer } from '../../../../virtual-container/virtual-container.ts';
import { type DOMTemplate, domTemplate } from '../../dom-template.ts';

export interface PicoForLoopTemplateFunction<GItem> {
  (item: GItem, ctx: PicoForLoopTemplateContext): DOMTemplate;
}

export interface PicoForLoopTemplateContext {
  readonly index: Signal<number>;
}

export interface PicoForLoopOptions<GItem> {
  readonly track?: PicoForLoopTrackFunction<GItem>;
}

export interface PicoForLoopTrackFunction<GItem> {
  (item: GItem): unknown;
}

const DEFAULT_FOR_TRACK_FUNCTION: PicoForLoopTrackFunction<unknown> = (item: unknown): unknown =>
  item;

/**
 * Creates a dynamic DOM template that iterates over a signal of items and generates corresponding DOM structures
 * using a template function. The rendered output is updated reactively whenever the signal of items changes.
 *
 * @param {Signal<Iterable<GItem>>} items A signal that provides an iterable collection of items to iterate over.
 * @param {PicoForLoopTemplateFunction<GItem>} template A template function that defines how to render each item.
 * The function receives the current item and its reactive index as arguments.
 * @param {PicoForLoopOptions<GItem>} [options] Optional settings for the loop behavior.
 * @param {PicoForLoopTrackFunction<GItem>} [options.track=DEFAULT_FOR_TRACK_FUNCTION] A function used to generate
 * a tracking value for each item in the iterable, enabling efficient updates.
 * @returns {DOMTemplate} A DOMTemplate function that applies the rendered output to a DOM node.
 */
export function $for<GItem>(
  items: Signal<Iterable<GItem>>,
  template: PicoForLoopTemplateFunction<GItem>,
  { track = DEFAULT_FOR_TRACK_FUNCTION }: PicoForLoopOptions<GItem> = {},
): DOMTemplate {
  return domTemplate((parentNode: Node, referenceNode: Node | null): void => {
    const context: CapturedInjectionContext = InjectionContext.capture();

    const container: VirtualContainer = new VirtualContainer(`for:${uid()}`);
    parentNode.insertBefore(container, referenceNode);

    interface ForLoopEntry {
      readonly node: Node;
      readonly index: WritableSignal<number>;
    }

    // a map from a "tracked" value to the list of entries associated with it
    let currentMappedEntries: Map<unknown, ForLoopEntry[]> = new Map();

    effect((): void => {
      const _items: Iterable<GItem> = items();

      InjectionContext.restore(context, (): void => {
        untracked<void>((): void => {
          batch((): void => {
            DOMMutations.batch((): void => {
              const nextMappedEntries: Map<unknown, ForLoopEntry[]> = new Map();
              // ordered list of entries to insert
              const nextEntries: ForLoopEntry[] = [];

              // for each item
              let index: number = 0;
              for (const item of _items) {
                const trackValue: unknown = track(item);

                // the list of entries for the current iteration
                let iterationCurrentEntries: ForLoopEntry[] | undefined =
                  currentMappedEntries.get(trackValue);
                let entry: ForLoopEntry;

                if (iterationCurrentEntries === undefined) {
                  // => new entry

                  const iterationIndex: WritableSignal<number> = signal(index);
                  // const iterationContainer: VirtualContainer = new VirtualContainer(
                  //   `for:item:${uuid()}`,
                  // );
                  const iterationContainer: DocumentFragment = new DocumentFragment();

                  template(item, {
                    index: iterationIndex.asReadonly(),
                  })(iterationContainer, null);

                  const firstChild: ChildNode | null = iterationContainer.firstChild;

                  entry = {
                    node:
                      firstChild === null || firstChild !== iterationContainer.lastChild
                        ? iterationContainer
                        : firstChild,
                    index: iterationIndex,
                  };
                } else {
                  // => recycle previous entry

                  entry = iterationCurrentEntries.shift()!;
                  entry.index.set(index);
                  if (iterationCurrentEntries.length === 0) {
                    currentMappedEntries.delete(trackValue);
                  }
                }

                nextEntries.push(entry);

                let nextIterationEntries: ForLoopEntry[] | undefined =
                  nextMappedEntries.get(trackValue);

                if (nextIterationEntries === undefined) {
                  nextIterationEntries = [entry];
                  nextMappedEntries.set(trackValue, nextIterationEntries);
                } else {
                  nextIterationEntries.push(entry);
                }

                index++;
              }

              // detach nodes that are no more used
              for (const currentIterationEntries of currentMappedEntries.values()) {
                for (const entry of currentIterationEntries) {
                  (entry.node as ChildNode).remove();
                }
              }

              let referenceNode: Node | null = container.firstChild;

              // insert nodes in order
              for (let i: number = 0; i < nextEntries.length; i++) {
                const node: Node = nextEntries[i].node;
                if (
                  referenceNode === null ||
                  (node.nextSibling !== referenceNode && node !== referenceNode)
                ) {
                  container.insertBefore(node, referenceNode);
                }

                if (referenceNode !== null) {
                  referenceNode = referenceNode.nextSibling;
                }
              }

              currentMappedEntries = nextMappedEntries;
            });
          });
        });
      });
    });
  });
}
