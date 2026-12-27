import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-note-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatFormFieldModule, MatInputModule],
  styles: `
    :host {
      display: block;
    }

    .note-field {
      width: 100%;
    }
  `,
  template: `
    <mat-form-field appearance="outline" class="note-field" subscriptSizing="dynamic">
      <mat-label>Notes personnelles</mat-label>
      <textarea
        matInput
        rows="3"
        [value]="note()"
        (input)="onNoteChange($event)"
        placeholder="Ajoutez vos notes personnelles…"
      ></textarea>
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
