import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MaterialDialogDirective } from '@shared/directives/material-dialog.directive';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormField, disabled, form, required, submit } from '@angular/forms/signals';
import { LucideDynamicIcon } from '@lucide/angular';
import { AdminContentService, type SectionRow } from '../data/admin-content.service';

interface SectionModel {
  id: string;
  title: string;
}

@Component({
  selector: 'app-section-form-dialog',
  imports: [FormField, LucideDynamicIcon, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MaterialDialogDirective],
  template: `
    <ng-template [appMaterialDialog]="{ width: '448px', ariaLabelledBy: 'sec-dialog-title', role: 'dialog', autoFocus: 'first-tabbable' }" (appDialogDismissed)="onCancel()" [appDialogBusy]="saving()">
      <div mat-dialog-content class="dialog-content">
        <div class="panel-header">
          <h2 id="sec-dialog-title" class="panel-title">
            {{ editing() ? 'Edit section' : 'New section' }}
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
              id="sec-id"
              type="text"
              [formField]="secForm.id"
              placeholder="java-streams"
              autocomplete="off"
              [attr.aria-describedby]="editing() ? 'sec-id-note' : null"
            />
                </mat-form-field>
            @if (editing()) {
              <span id="sec-id-note" class="field-hint">ID cannot be changed after creation.</span>
            }
            @if (secForm.id().touched() && secForm.id().invalid()) {
              @for (e of secForm.id().errors(); track e.kind) {
                <span class="field-error" role="alert">{{ e.message }}</span>
              }
            }
          </div>

          <div class="field">
            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Title</mat-label>
                  <input matInput id="sec-title" type="text" [formField]="secForm.title" placeholder="Java Streams & Lambdas" />
                </mat-form-field>
            @if (secForm.title().touched() && secForm.title().invalid()) {
              @for (e of secForm.title().errors(); track e.kind) {
                <span class="field-error" role="alert">{{ e.message }}</span>
              }
            }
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


    .actions { display: flex; justify-content: flex-end; gap: 0.625rem; margin-top: 1.5rem; }
  `,
})
export class SectionFormDialogComponent {
  private readonly admin = inject(AdminContentService);

  readonly section = input<SectionRow | null>(null);
  readonly categoryId = input.required<string>();
  readonly saved = output<void>();
  readonly dismissed = output<void>();

  readonly editing = computed(() => this.section() !== null);
  readonly saving = signal(false);
  readonly errorMsg = signal('');

  readonly model = signal<SectionModel>(this.initialModel());

  readonly secForm = form(this.model, (s) => {
    required(s.id, { message: 'ID is required' });
    required(s.title, { message: 'Title is required' });
    disabled(s.id, () => this.editing());
  });

  private initialModel(): SectionModel {
    const s = this.section();
    return s ? { id: s.id, title: s.title } : { id: '', title: '' };
  }

  onCancel(): void { if (!this.saving()) this.dismissed.emit(); }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.errorMsg.set('');
    submit(this.secForm, {
      action: async () => {
        this.saving.set(true);
        try {
          const m = this.model();
          const existing = this.section();
          const error = existing
            ? await this.admin.updateSection(existing.id, { title: m.title })
            : await this.admin.createSection({ id: m.id, title: m.title, category_id: this.categoryId(), sort_order: this.nextSortOrder() });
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

  private nextSortOrder(): number {
    return this.admin.sections()
      .filter(s => s.category_id === this.categoryId())
      .reduce((max, s) => Math.max(max, s.sort_order), -1) + 1;
  }
}
