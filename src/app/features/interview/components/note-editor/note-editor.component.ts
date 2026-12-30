import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-note-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  styles: `
    :host {
      display: block;
    }

    .note-field {
      width: 100%;
    }

    .note-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      min-height: 28px;
      margin-top: 0.25rem;
    }

    .note-status {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      font: var(--mat-sys-label-small);
      color: var(--prism-success);
      opacity: 0;
      transition: opacity 180ms ease;
    }

    .note-status--visible {
      opacity: 1;
    }

    .note-status mat-icon {
      font-size: 0.875rem;
      width: 0.875rem;
      height: 0.875rem;
    }

    .clear-note-btn {
      font: var(--mat-sys-label-small);
      color: var(--mat-sys-on-surface-variant);
      min-height: 32px;
      padding: 0 0.5rem;
    }
  `,
  template: `
    <mat-form-field appearance="outline" class="note-field" subscriptSizing="dynamic">
      <mat-label>Notes personnelles</mat-label>
      <textarea
        #noteInput
        matInput
        rows="3"
        [value]="note()"
        (input)="onNoteChange($event)"
        placeholder="Ajoutez vos repères, pièges ou exemples personnels…"
      ></textarea>
    </mat-form-field>
    <div class="note-footer">
      <span class="note-status" [class.note-status--visible]="savedVisible()" aria-live="polite">
        <mat-icon aria-hidden="true">check</mat-icon>
        <span>Enregistré</span>
      </span>
      @if (note().trim()) {
        <button matButton="text" type="button" class="clear-note-btn" (click)="clearNote()">
          Effacer
        </button>
      }
    </div>
  `,
})
export class NoteEditorComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly noteInput = viewChild<ElementRef<HTMLTextAreaElement>>('noteInput');

  readonly note = input('');
  readonly noteChange = output<string>();
  readonly savedVisible = signal(false);

  private savedTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    afterNextRender(() => {
      const el = this.noteInput()?.nativeElement;
      if (el) {
        el.focus({ preventScroll: true });
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
    this.destroyRef.onDestroy(() => {
      if (this.savedTimer !== undefined) clearTimeout(this.savedTimer);
    });
  }

  onNoteChange(event: Event): void {
    this.noteChange.emit((event.target as HTMLTextAreaElement).value);
    this.flashSaved();
  }

  clearNote(): void {
    this.noteChange.emit('');
    this.flashSaved();
    this.noteInput()?.nativeElement.focus({ preventScroll: true });
  }

  private flashSaved(): void {
    this.savedVisible.set(true);
    if (this.savedTimer !== undefined) clearTimeout(this.savedTimer);
    this.savedTimer = setTimeout(() => {
      this.savedVisible.set(false);
      this.savedTimer = undefined;
    }, 1800);
  }
}
