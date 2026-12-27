import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MaterialDialogDirective } from '@shared/directives/material-dialog.directive';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormField, disabled, form, required, submit } from '@angular/forms/signals';
import { LucideDynamicIcon } from '@lucide/angular';
import { AdminContentService, type CategoryRow } from '../data/admin-content.service';

interface CategoryModel {
  id: string;
  title: string;
  color: string;
  description: string;
}

const DEFAULT_COLOR = 'background: var(--color-accent); color: white';

const COLOR_PRESETS = [
  { label: 'Accent', value: DEFAULT_COLOR },
  { label: 'Error', value: 'background: var(--color-error); color: white' },
  { label: 'Warning', value: 'background: var(--color-amber); color: white' },
  { label: 'Info', value: 'background: var(--color-info); color: white' },
  { label: 'Success', value: 'background: var(--color-success); color: white' },
];

@Component({
  selector: 'app-category-form-dialog',
  imports: [FormField, LucideDynamicIcon, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MaterialDialogDirective],
  template: `
    <ng-template [appMaterialDialog]="{ width: '512px', ariaLabelledBy: 'cat-dialog-title', role: 'dialog', autoFocus: 'first-tabbable' }" (appDialogDismissed)="onCancel()" [appDialogBusy]="saving()">
      <div mat-dialog-content class="dialog-content">
        <div class="panel-header">
          <h2 id="cat-dialog-title" class="panel-title">
            {{ editing() ? 'Edit category' : 'New category' }}
          </h2>
          <button type="button" matIconButton (click)="onCancel()" [disabled]="saving()" aria-label="Close dialog">
            <svg lucideIcon="x" class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        @if (errorMsg()) {
          <div class="alert" role="alert">{{ errorMsg() }}</div>
        }

        <form (submit)="onSubmit($event)" novalidate>

          <div class="field">
            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>ID slug</mat-label>
                  <input matInput
              id="cat-id"
              type="text"
              [formField]="catForm.id"
              placeholder="java"
              autocomplete="off"
              [attr.aria-describedby]="editing() ? 'cat-id-note' : null"
            />
                </mat-form-field>
            @if (editing()) {
              <span id="cat-id-note" class="field-hint">ID cannot be changed after creation.</span>
            }
            @if (catForm.id().touched() && catForm.id().invalid()) {
              @for (e of catForm.id().errors(); track e.kind) {
                <span class="field-error" role="alert">{{ e.message }}</span>
              }
            }
          </div>

          <div class="field">
            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Title</mat-label>
                  <input matInput id="cat-title" type="text" [formField]="catForm.title" placeholder="Java Fundamentals" />
                </mat-form-field>
            @if (catForm.title().touched() && catForm.title().invalid()) {
              @for (e of catForm.title().errors(); track e.kind) {
                <span class="field-error" role="alert">{{ e.message }}</span>
              }
            }
          </div>

          <div class="field">
            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Description</mat-label>
                  <textarea matInput id="cat-desc" [formField]="catForm.description" rows="2" placeholder="Core Java interview questions covering streams, collections, and OOP principles."></textarea>
                </mat-form-field>
          </div>

          <div class="field">
            
            <div class="color-row">
              <span class="swatch" [style]="model().color" aria-hidden="true"></span>
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full"><mat-label>Color</mat-label><input matInput id="cat-color" type="text" [formField]="catForm.color" placeholder="background: var(--mat-sys-primary); color: white" /></mat-form-field>
            </div>
            <div class="presets" role="group" aria-label="Color presets">
              @for (preset of presets; track preset.value) {
                <button
                  type="button"
                  matButton="outlined"
                  (click)="applyPreset(preset.value)"
                  [attr.aria-pressed]="model().color === preset.value"
                ><span matButtonIcon class="preset-swatch" [style]="preset.value" aria-hidden="true"></span> {{ preset.label }}</button>
              }
            </div>
          </div>

          <div class="actions">
            <button type="button" matButton="outlined" (click)="onCancel()" [disabled]="saving()">Cancel</button>
            <button type="submit" matButton="filled" [disabled]="saving()">
              {{ saving() ? 'Saving…' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </ng-template>
  `,
  styles: `
    .dialog-content { padding-top: 24px; padding-bottom: 24px; }
    .panel-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 1.25rem; padding-bottom: 0.875rem;
      border-bottom: 1.5px solid var(--mat-sys-outline-variant);
    }
    .panel-title {
      font-family: var(--mat-sys-display-large-font); font-size: 1.125rem; font-weight: 700;
      color: var(--mat-sys-on-surface); letter-spacing: 0.01em;
    }

    .alert {
      padding: 0.5rem 0.75rem; margin-bottom: 1rem;
      border-left: 3px solid var(--mat-sys-error);
      background: var(--mat-sys-error-container); color: var(--mat-sys-error);
      font-family: var(--mat-sys-body-large-font); font-size: 0.8125rem;
      animation: slideDown 200ms ease-out;
    }
    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .field { display: flex; flex-direction: column; gap: 0.375rem; margin-bottom: 1rem; }
    .field-label {
      font-family: var(--mat-sys-body-large-font); font-size: 0.6875rem; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.06em;
      color: var(--mat-sys-on-surface-variant);
    }
    .field-hint { font-family: var(--mat-sys-body-large-font); font-size: 0.6875rem; color: var(--mat-sys-on-surface-variant); font-style: italic; }
    .field-error { font-family: var(--mat-sys-body-large-font); font-size: 0.75rem; color: var(--mat-sys-error); }


    .color-row { display: flex; align-items: center; gap: 0.625rem; }
    .swatch {
      display: inline-block; width: 1.75rem; height: 1.75rem;
      border-radius: 0; flex-shrink: 0;
      border: 1.5px solid var(--mat-sys-outline-variant);
    }
    .preset-swatch { display: inline-block; width: 16px; height: 16px; border-radius: var(--mat-sys-corner-extra-small); }
    .presets { display: flex; flex-wrap: wrap; gap: 0.375rem; margin-top: 0.5rem; }

    .actions { display: flex; justify-content: flex-end; gap: 0.625rem; margin-top: 1.5rem; }
  `,
})
export class CategoryFormDialogComponent {
  private readonly admin = inject(AdminContentService);

  readonly category = input<CategoryRow | null>(null);
  readonly saved = output<void>();
  readonly dismissed = output<void>();

  readonly presets = COLOR_PRESETS;
  readonly editing = computed(() => this.category() !== null);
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
    const c = this.category();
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

  onCancel(): void { if (!this.saving()) this.dismissed.emit(); }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.errorMsg.set('');
    submit(this.catForm, {
      action: async () => {
        this.saving.set(true);
        try {
          const m = this.model();
          const existing = this.category();
          const error = existing
            ? await this.admin.updateCategory(existing.id, { title: m.title, color: m.color, description: m.description })
            : await this.admin.createCategory({ id: m.id, title: m.title, color: m.color, description: m.description, sort_order: this.nextSortOrder() });
          if (error) {
            this.errorMsg.set(error.message);
          } else {
            this.saved.emit();
          }
        } finally {
          this.saving.set(false);
        }
      },
    });
  }
}
