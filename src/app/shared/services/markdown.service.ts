import { Service } from '@angular/core';
import MarkdownIt, { type Env } from 'markdown-it';
import { slugify, buildCodeBlock, highlightLiteral } from '@shared/utils/tokenizer';

const MAX_RENDER_LENGTH = 100_000;
const MAX_QUERY_LENGTH = 200;

interface RenderContext {
  query: string;
  headingIds: Set<string>;
}

function renderContext(env: Env | undefined): RenderContext {
  return { query: typeof env?.['query'] === 'string' ? env['query'] : '', headingIds: env?.['headingIds'] instanceof Set ? env['headingIds'] : new Set<string>() };
}

@Service()
export class MarkdownService {
  // Linkification and typographer are not required to render authored Markdown.
  // Leaving them off also bounds work on potentially hostile long text.
  private readonly md = new MarkdownIt({ html: false, breaks: false });

  constructor() {
    this.md.renderer.rules['fence'] = (tokens, idx, _options, env) => {
      const token = tokens[idx]!;
      return buildCodeBlock(token.content, token.info.trim().split(/\s+/, 1)[0] ?? 'text', renderContext(env).query) + '\n';
    };
    this.md.renderer.rules['code_block'] = (tokens, idx, _options, env) => buildCodeBlock(tokens[idx]!.content, 'text', renderContext(env).query) + '\n';

    this.md.renderer.rules['heading_open'] = (tokens, idx, options, env, renderer) => {
      const token = tokens[idx]!;
      if (token.tag === 'h2') {
        const heading = slugify(tokens[idx + 1]?.content ?? '') || 'section';
        let id = heading;
        let n = 2;
        while (renderContext(env).headingIds.has(id)) id = `${heading}-${n++}`;
        renderContext(env).headingIds.add(id);
        token.attrSet('id', id);
      }
      return renderer.renderToken(tokens, idx, options);
    };

    this.md.renderer.rules['text'] = (tokens, idx, _opts, env) =>
      highlightLiteral(tokens[idx]!.content, renderContext(env).query);
    this.md.renderer.rules['code_inline'] = (tokens, idx, _opts, env) =>
      '<code>' + highlightLiteral(tokens[idx]!.content, renderContext(env).query) + '</code>';
  }

  render(text: string, searchQuery = ''): string {
    if (!text?.trim()) return '';
    if (text.length > MAX_RENDER_LENGTH) {
      // Do not drop content or parse a multi-megabyte input synchronously.
      return '<pre>' + this.md.utils.escapeHtml(text) + '</pre>';
    }
    return this.md.render(text, {
      query: searchQuery.trim().slice(0, MAX_QUERY_LENGTH),
      headingIds: new Set<string>(),
    } satisfies RenderContext);
  }

}
