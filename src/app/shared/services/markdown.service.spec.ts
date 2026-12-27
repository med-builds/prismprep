import { MarkdownService } from './markdown.service';

describe('MarkdownService', () => {
  function render(text: string, query = ''): HTMLDivElement {
    const node = document.createElement('div');
    node.innerHTML = new MarkdownService().render(text, query);
    return node;
  }

  it('highlights rendered text without mutating attributes or injecting markup', () => {
    const node = render('[class](https://example.com/class) and `<class>`', 'class');
    expect(node.querySelector('a')?.getAttribute('href')).toBe('https://example.com/class');
    expect(node.querySelectorAll('mark')).toHaveLength(2);
    expect(node.querySelector('code')?.textContent).toBe('<class>');
    expect(node.textContent?.trim()).toBe('class and <class>');
  });

  it('escapes raw HTML and unsafe code', () => {
    const node = render('<img src=x onerror=alert(1)>\n\n```ts\nconst $x = "<svg>"\n```');
    expect(node.querySelector('img')).toBeNull();
    expect(node.querySelector('code')?.textContent).toContain('const $x = "<svg>"');
  });

  it('assigns distinct stable ids to duplicate headings and supports empty queries', () => {
    const node = render('## A title\n\n## A title');
    expect(Array.from(node.querySelectorAll('h2')).map(el => el.id)).toEqual(['a-title', 'a-title-2']);
  });

  it('bounds synchronous Markdown parsing of oversized content', () => {
    const big = 'x'.repeat(101_000);
    const node = render(big, 'x');
    expect(node.querySelector('pre')?.textContent).toBe(big);
    expect(node.querySelector('mark')).toBeNull();
  });
});
