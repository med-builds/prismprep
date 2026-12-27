import { DOCUMENT, Directive, inject } from '@angular/core';

@Directive({
  selector: '[appSearchShortcut]',
  host: {
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class SearchShortcutDirective {
  private readonly doc = inject(DOCUMENT);

  onKeydown(e: KeyboardEvent): void {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const input = this.doc.getElementById('search-input') as HTMLInputElement | null;
      if (input) {
        input.focus();
        input.select();
      }
    }
  }
}
