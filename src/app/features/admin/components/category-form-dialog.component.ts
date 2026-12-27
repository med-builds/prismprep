import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { FormField, disabled, form, required, submit } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { AdminContentService, type CategoryRow } from '../data/admin-content.service';

export interface CategoryFormDialogData {
  category: CategoryRow | null;
}

interface CategoryModel {
  id: string;
  title: string;
  color: string;
  description: string;
}

const DEFAULT_COLOR = 'background: var(--mat-sys-primary); color: var(--mat-sys-on-primary)';

const COLOR_PRESETS = [
  { label: 'Primary', value: DEFAULT_COLOR },
  { label: 'Error', value: 'background: var(--mat-sys-error); color: var(--mat-sys-on-error)' },
  { label: 'Tertiary', value: 'background: var(--mat-sys-tertiary); color: var(--mat-sys-on-tertiary)' },
  { label: 'Secondary', value: 'background: var(--mat-sys-secondary); color: var(--mat-sys-on-secondary)' },
  { label: 'Success', value: 'background: var(--prism-success); color: white' },
];

@Component({
  selector: 'app-category-form-dialog',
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
        {{ editing() ? 'Edit category' : 'New category' }}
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
            id="cat-id"
            type="text"
            [formField]="catForm.id"
            placeholder="java"
            autocomplete="off"
          />
          @if (editing()) {
            <mat-hint>ID cannot be changed after creation.</mat-hint>
          }
          @if (catForm.id().touched() && catForm.id().invalid()) {
            @for (e of catForm.id().errors(); track e.kind) {
              <mat-error>{{ e.message }}</mat-error>
            }
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Title</mat-label>
          <input matInput id="cat-title" type="text" [formField]="catForm.title" placeholder="Java Fundamentals" />
          @if (catForm.title().touched() && catForm.title().invalid()) {
            @for (e of catForm.title().errors(); track e.kind) {
              <mat-error>{{ e.message }}</mat-error>
            }
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Description</mat-label>
          <textarea
            matInput
            id="cat-desc"
            [formField]="catForm.description"
            rows="2"
            placeholder="Core Java interview questions covering streams, collections, and OOP principles."
          ></textarea>
        </mat-form-field>

        <div class="color-section">
          <div class="color-row">
            <span class="swatch" [style]="model().color" aria-hidden="true"></span>
            <mat-form-field appearance="outline" class="color-input">
              <mat-label>Color</mat-label>
              <input matInput id="cat-color" type="text" [formField]="catForm.color" />
              @if (catForm.color().touched() && catForm.color().invalid()) {
                @for (e of catForm.color().errors(); track e.kind) {
                  <mat-error>{{ e.message }}</mat-error>
                }
              }
            </mat-form-field>
          </div>
          <div class="presets" role="group" aria-label="Color presets">
            @for (preset of presets; track preset.value) {
              <button
                type="button"
                class="preset-btn"
                [style]="preset.value"
                (click)="applyPreset(preset.value)"
                [attr.aria-pressed]="model().color === preset.value"
              >
                {{ preset.label }}
              </button>
            }
          </div>
        </div>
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

    .color-section {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .color-row {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
    }

    .swatch {
      display: inline-block;
      width: 2.25rem;
      height: 2.25rem;
      margin-top: 0.625rem;
      border-radius: var(--mat-sys-corner-small);
      flex-shrink: 0;
      border: 1px solid var(--mat-sys-outline-variant);
    }

    .color-input {
      flex: 1;
    }

    .presets {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .preset-btn {
      border: none;
      border-radius: var(--mat-sys-corner-full);
      padding: 0.375rem 0.75rem;
      font: var(--mat-sys-label-small);
      font-weight: 600;
      cursor: pointer;
    }
  `,
})
export class CategoryFormDialogComponent {
  private readonly admin = inject(AdminContentService);
  private readonly dialogRef = inject(MatDialogRef<CategoryFormDialogComponent>, { optional: true });
  private readonly dialogData = inject<CategoryFormDialogData | null>(MAT_DIALOG_DATA, { optional: true });

  readonly category = input<CategoryRow | null>(null);
  readonly saved = output<void>();
  readonly dismissed = output<void>();

  private readonly resolvedCategory = computed(() => this.dialogData ? this.dialogData.category : this.category());

  readonly presets = COLOR_PRESETS;
  readonly editing = computed(() => this.resolvedCategory() !== null);
  readonly saving = signal(false);
  readonly errorMsg = signal('');

  readonly model = signal<CategoryModel>(this.initialModel());

  readonly catForm = form(this.model, (s) => {
    required(s.id, { message: 'ID is required' });
    required(s.title, { message: 'Title is required' });
    required(s.color, { message: 'Color is required' });
    disabled(s.id, () => this.editing());
  });

  private initialModel(): CategoryModel {
    const c = this.resolvedCategory();
    return c
      ? { id: c.id, title: c.title, color: c.color, description: c.description ?? '' }
      : { id: '', title: '', color: DEFAULT_COLOR, description: '' };
  }

  applyPreset(value: string): void {
    this.model.update(m => ({ ...m, color: value }));
  }

  private nextSortOrder(): number {
    return this.admin.categories().reduce((max, c) => Math.max(max, c.sort_order), -1) + 1;
  }

  onCancel(): void {
    if (this.saving()) return;
    this.dismissed.emit();
    this.dialogRef?.close(false);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.errorMsg.set('');
    submit(this.catForm, {
      action: async () => {
        this.saving.set(true);
        try {
          const m = this.model();
          const existing = this.resolvedCategory();
          const error = existing
            ? await this.admin.updateCategory(existing.id, { title: m.title, color: m.color, description: m.description })
            : await this.admin.createCategory({ id: m.id, title: m.title, color: m.color, description: m.description, sort_order: this.nextSortOrder() });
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
}
