import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-note-editor',
  styles: `
    textarea {
      width: 100%;
      min-height: 88px;
      padding: 0.875rem 1rem;
      border: 1px dashed var(--color-border);
      border-radius: var(--radius-lg);
      background: var(--color-surface-raised);
      color: var(--color-text-primary);
      font-family: var(--font-sans);
      font-size: 0.875rem;
      line-height: 1.6;
      resize: none;
      transition: border-color 180ms ease, background 180ms ease, box-shadow 180ms ease;
      box-sizing: border-box;
    }
    textarea::placeholder {
      color: var(--color-text-placeholder);
    }
    textarea:focus {
      outline: none;
      border-style: solid;
      border-color: var(--color-accent);
      background: var(--color-surface);
      box-shadow: 0 0 0 3px var(--color-accent-soft);
    }
  `,
  template: `
    <textarea
      [value]="note()"
      (input)="onNoteChange($event)"
      aria-label="Notes personnelles"
      placeholder="Ajoutez vos notes personnelles...">
    </textarea>
  `,
})
export class NoteEditorComponent {
  readonly note = input('');
  readonly noteChange = output<string>();

  onNoteChange(event: Event): void {
    this.noteChange.emit((event.target as HTMLTextAreaElement).value);
  }
}
