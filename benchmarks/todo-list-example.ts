import { $for, $if, appendChild, attachShadow, html, style, StyleTemplate } from '@pico-html/core';
import { computed, signal } from '@xstd/signal';

interface Todo {
  readonly id: number;
  readonly label: string;
  readonly done: boolean;
}

// `:host` selectors are rewritten to a unique `[st-<uuid>]` attribute selector, set on the
// styled element; the other selectors are naturally scoped by the shadow root:
const styles: StyleTemplate = StyleTemplate.parse(`
  :host { display: block; max-width: 20rem; margin: 1rem auto; font-family: sans-serif; }
  :host(:hover) { outline: 1px solid lightgray; }
  form { display: flex; gap: 0.5rem; }
  input { flex: 1; }
  ul { margin: 0.5rem 0; padding: 0; list-style: none; }
  li { display: flex; gap: 0.5rem; align-items: center; padding: 0.25rem 0; }
  s { color: gray; }
  .count { margin: 0.5rem 0; color: gray; font-size: 0.875rem; }
  .empty { color: gray; font-style: italic; }
`);

class TodoList extends HTMLElement {
  readonly #todos = signal<readonly Todo[]>([]);
  readonly #draft = signal('');
  readonly #remaining = computed((): number => this.#todos().filter((todo) => !todo.done).length);
  readonly #isEmpty = computed((): boolean => this.#todos().length === 0);
  #nextId: number = 0;

  connectedCallback(): void {
    if (this.shadowRoot !== null) {
      return; // renders only once, even when the element is moved
    }

    const shadowRoot: ShadowRoot = attachShadow(this, { mode: 'open' });

    appendChild(shadowRoot, this.#render());
  }

  #addTodo(): void {
    const label: string = this.#draft().trim();

    if (label !== '') {
      this.#todos.set([...this.#todos(), { id: this.#nextId++, label, done: false }]);
      this.#draft.set('');
    }
  }

  #toggleTodo(todo: Todo): void {
    this.#todos.set(
      this.#todos().map((other) => (other === todo ? { ...other, done: !other.done } : other)),
    );
  }

  #removeTodo(todo: Todo): void {
    this.#todos.set(this.#todos().filter((other) => other !== todo));
  }

  #render(): Node {
    return html`
      <article #ref=${style(styles)}>
        <form
          onsubmit=${(event: SubmitEvent): void => {
            event.preventDefault();

            this.#addTodo();
          }}
        >
          <input
            #props=${{ value: this.#draft }}
            oninput=${(event: Event): void =>
              this.#draft.set((event.target as HTMLInputElement).value)}
          />
          <button>Add</button>
        </form>
        ${$if(this.#isEmpty, (): Node => html`<p class="empty">Nothing to do yet.</p>`)}
        <ul>
          ${$for(
            this.#todos,
            (todo: Todo): Node => html`
              <li>
                <label>
                  <input
                    type="checkbox"
                    checked=${todo.done}
                    onchange=${(): void => this.#toggleTodo(todo)}
                  />
                  ${todo.done ? html`<s>${todo.label}</s>` : todo.label}
                </label>
                <button onclick=${(): void => this.#removeTodo(todo)}>Remove</button>
              </li>
            `,
          )}
        </ul>
        <p class="count">${this.#remaining} remaining</p>
      </article>
    `;
  }
}

customElements.define('todo-list', TodoList);
