import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { FormField, disabled, form, required, submit } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { AdminContentService, type SectionRow } from '../data/admin-content.service';

export interface SectionFormDialogData {
  section: SectionRow | null;
  categoryId: string;
}

interface SectionModel {
  id: string;
  title: string;
}

@Component({
  selector: 'app-section-form-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  template: `
    <div class="dialog-header">
      <h2 mat-dialog-title class="dialog-title">
        {{ editing() ? 'Edit section' : 'New section' }}
      </h2>
      <button matIconButton type="button" (click)="onCancel()" [disabled]="saving()" aria-label="Close dialog">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <form (submit)="onSubmit($event)" novalidate>
      <mat-dialog-content class="dialog-body">
        @if (errorMsg()) {
          <div class="alert" role="alert">
            <mat-icon aria-hidden="true">error_outline</mat-icon>
            <span>{{ errorMsg() }}</span>
          </div>
        }

        <mat-form-field appearance="outline">
          <mat-label>ID slug</mat-label>
          <input
            matInput
            id="sec-id"
            type="text"
            [formField]="secForm.id"
            placeholder="java-streams"
            autocomplete="off"
          />
          @if (editing()) {
            <mat-hint>ID cannot be changed after creation.</mat-hint>
          }
          @if (secForm.id().touched() && secForm.id().invalid()) {
            @for (e of secForm.id().errors(); track e.kind) {
              <mat-error>{{ e.message }}</mat-error>
            }
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Title</mat-label>
          <input matInput id="sec-title" type="text" [formField]="secForm.title" placeholder="Java Streams & Lambdas" />
          @if (secForm.title().touched() && secForm.title().invalid()) {
            @for (e of secForm.title().errors(); track e.kind) {
              <mat-error>{{ e.message }}</mat-error>
            }
          }
        </mat-form-field>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button matButton="text" type="button" (click)="onCancel()" [disabled]="saving()">Cancel</button>
        <button matButton="filled" type="submit" [disabled]="saving()">
          {{ saving() ? 'Saving…' : 'Save' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .dialog-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1rem 0 1.5rem;
    }

    .dialog-title {
      margin: 0 !important;
      padding: 0 !important;
      font-family: var(--prism-font-display);
      font-size: 1.25rem;
      font-weight: 600;
    }

    .dialog-body {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding-top: 1rem !important;
    }

    .dialog-body mat-form-field {
      width: 100%;
    }

    .alert {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      margin-bottom: 0.5rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-error-container);
      color: var(--mat-sys-on-error-container);
      font: var(--mat-sys-body-medium);
    }
  `,
})
export class SectionFormDialogComponent {
  private readonly admin = inject(AdminContentService);
  private readonly dialogRef = inject(MatDialogRef<SectionFormDialogComponent>, { optional: true });
  private readonly dialogData = inject<SectionFormDialogData | null>(MAT_DIALOG_DATA, { optional: true });

  readonly section = input<SectionRow | null>(null);
  readonly categoryId = input<string>('');
  readonly saved = output<void>();
  readonly dismissed = output<void>();

  private readonly resolvedSection = computed(() => this.dialogData ? this.dialogData.section : this.section());
  private readonly resolvedCategoryId = computed(() => this.dialogData?.categoryId ?? this.categoryId());

  readonly editing = computed(() => this.resolvedSection() !== null);
  readonly saving = signal(false);
  readonly errorMsg = signal('');

  readonly model = signal<SectionModel>(this.initialModel());

  readonly secForm = form(this.model, (s) => {
    required(s.id, { message: 'ID is required' });
    required(s.title, { message: 'Title is required' });
    disabled(s.id, () => this.editing());
  });

  private initialModel(): SectionModel {
    const s = this.resolvedSection();
    return s ? { id: s.id, title: s.title } : { id: '', title: '' };
  }

  onCancel(): void {
    if (this.saving()) return;
    this.dismissed.emit();
    this.dialogRef?.close(false);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.errorMsg.set('');
    submit(this.secForm, {
      action: async () => {
        this.saving.set(true);
        try {
          const m = this.model();
          const existing = this.resolvedSection();
          const error = existing
            ? await this.admin.updateSection(existing.id, { title: m.title })
            : await this.admin.createSection({ id: m.id, title: m.title, category_id: this.resolvedCategoryId(), sort_order: this.nextSortOrder() });
          if (error) {
            this.errorMsg.set(error.message);
          } else {
            this.saved.emit();
            this.dialogRef?.close(true);
          }
        } finally {
          this.saving.set(false);
        }
      },
    });
  }

  private nextSortOrder(): number {
    return this.admin.sections()
      .filter(s => s.category_id === this.resolvedCategoryId())
      .reduce((max, s) => Math.max(max, s.sort_order), -1) + 1;
  }
}
