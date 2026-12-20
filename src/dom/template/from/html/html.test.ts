import { signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { html } from './html.ts';

describe('html', () => {
  test('Generates the element described by the template string', () => {
    const node: Node = html`<div title="hello">world</div>`;

    expect(node).toBeInstanceOf(HTMLDivElement);
    expect((node as HTMLDivElement).getAttribute('title')).toBe('hello');
    expect((node as HTMLDivElement).textContent).toBe('world');
  });

  test('Resolves the dynamic values', () => {
    const className: string = 'container';
    const content: string = 'hello world';

    const node: Node = html`<div class=${className}>${content}</div>`;

    expect(node).toBeInstanceOf(HTMLDivElement);
    expect((node as HTMLDivElement).getAttribute('class')).toBe('container');
    expect((node as HTMLDivElement).textContent).toBe('hello world');
  });

  test('Reuses the parsed template for the same template strings array', () => {
    const template = html`<b>${'x'}</b>`;

    expect(template).toBeInstanceOf(HTMLElement);
    expect((template as HTMLElement).textContent).toBe('x');
  });

  test('Resolves the reactive values', () => {
    const className = signal('a');
    const content = signal('x');

    const node: Node = html`<div class=${className}>${content}</div>`;

    expect(node).toBeInstanceOf(HTMLDivElement);
    expect((node as HTMLDivElement).getAttribute('class')).toBe('a');
    expect((node as HTMLDivElement).textContent).toBe('x');

    className.set('b');
    content.set('y');

    expect((node as HTMLDivElement).getAttribute('class')).toBe('b');
    expect((node as HTMLDivElement).textContent).toBe('y');
  });

  test('Renders the table-context elements outside of a table', () => {
    const node: Node = html`<tr>
      <td>A</td>
    </tr>`;

    expect(node).toBeInstanceOf(HTMLTableRowElement);
    expect((node as Element).children.length).toBe(1);
    expect((node as Element).children[0]).toBeInstanceOf(HTMLTableCellElement);
    expect((node as Element).children[0].textContent).toBe('A');
  });

  test('Renders comments with reactive content', () => {
    const content = signal('static');

    const node: Node = html`<!-- ${content} -->`;

    expect(node).toBeInstanceOf(Comment);
    expect((node as Comment).data).toBe(' static ');

    content.set('dynamic');

    expect((node as Comment).data).toBe(' dynamic ');
  });
});
