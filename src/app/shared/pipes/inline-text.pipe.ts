import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'inlineText',
  pure: true,
})
export class InlineTextPipe implements PipeTransform {
  transform(text: string): string {
    let result = text;
    // Escape HTML first
    result = result.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    // **bold** → strong
    result = result.replace(/\*\*(.+?)\*\*/g, '<strong class="prism-strong">$1</strong>');
    // *emphasis* → tertiary-container highlight (inline highlight, not italic)
    result = result.replace(/\*(.+?)\*/g, '<em class="prism-em">$1</em>');
    // __underline__ → primary accent underline
    result = result.replace(/__(.+?)__/g, '<u class="prism-u">$1</u>');
    // `code` → styled inline code
    result = result.replace(/`([^`]+)`/g, '<code class="prism-code">$1</code>');
    return result;
  }
}