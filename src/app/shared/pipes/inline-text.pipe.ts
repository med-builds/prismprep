import { Pipe, PipeTransform } from '@angular/core';
import { applyFrenchTypography, highlightAccentInsensitive } from '../utils/text-search';

const INLINE_TOKEN_RE = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g;
const NESTED_CODE_RE = /(`[^`]+`)/g;

function renderWithNestedCode(content: string, query: string): string {
  return content
    .split(NESTED_CODE_RE)
    .map(segment => {
      if (!segment) return '';
      if (segment.startsWith('`') && segment.endsWith('`') && segment.length >= 2) {
        return `<code class="prism-code">${highlightAccentInsensitive(segment.slice(1, -1), query)}</code>`;
      }
      return highlightAccentInsensitive(segment, query);
    })
    .join('');
}

@Pipe({
  name: 'inlineText',
  pure: true,
})
export class InlineTextPipe implements PipeTransform {
  transform(text: string, query = ''): string {
    if (!text) return '';
    const formatted = applyFrenchTypography(text);
    const q = query.trim();
    const parts = formatted.split(INLINE_TOKEN_RE);

    return parts
      .map(part => {
        if (!part) return '';
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return `<code class="prism-code">${highlightAccentInsensitive(part.slice(1, -1), q)}</code>`;
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          return `<strong class="prism-strong">${renderWithNestedCode(part.slice(2, -2), q)}</strong>`;
        }
        if (part.startsWith('__') && part.endsWith('__') && part.length >= 4) {
          return `<u class="prism-u">${renderWithNestedCode(part.slice(2, -2), q)}</u>`;
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
          return `<em class="prism-em">${renderWithNestedCode(part.slice(1, -1), q)}</em>`;
        }
        return highlightAccentInsensitive(part, q);
      })
      .join('');
  }
}