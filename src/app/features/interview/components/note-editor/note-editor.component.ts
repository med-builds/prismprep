import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { Component, input, output } from '@angular/core';

@Component({
  imports: [MatFormFieldModule, MatInputModule],
  selector: 'app-note-editor',
  styles: `.note-field { width: 100%; }`,
  template: `
    <mat-form-field appearance="outline" subscriptSizing="dynamic" class="note-field">
      <mat-label>Notes personnelles</mat-label>
      <textarea matInput rows="3"
      [value]="note()"
      (input)="onNoteChange($event)"
      aria-label="Notes personnelles"
      placeholder="Ajoutez vos notes personnelles...">
    </textarea>
    </mat-form-field>
  `,
})
export class NoteEditorComponent {
  readonly note = input('');
  readonly noteChange = output<string>();

  onNoteChange(event: Event): void {
    this.noteChange.emit((event.target as HTMLTextAreaElement).value);
  }
}
