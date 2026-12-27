import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MaterialDialogDirective } from '@shared/directives/material-dialog.directive';
import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { AdminContentService, type AdminEntityKind, type DependentCounts } from '../data/admin-content.service';

const KIND_LABEL: Record<AdminEntityKind, string> = {
  category: 'category',
  section: 'section',
  question: 'question',
};

@Component({
  selector: 'app-delete-confirm-dialog',
  imports: [LucideDynamicIcon, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MaterialDialogDirective],
  template: `
    <ng-template [appMaterialDialog]="{ width: '448px', ariaLabelledBy: 'del-dialog-title', role: 'alertdialog', autoFocus: 'first-tabbable', ariaDescribedBy: 'del-dialog-desc' }" (appDialogDismissed)="onCancel()" [appDialogBusy]="deleting()">
      <div mat-dialog-content class="dialog-content">
        <div class="panel-header">
          <div class="panel-title-group">
            <svg lucideIcon="triangle-alert" class="warn-icon" aria-hidden="true" />
            <h2 id="del-dialog-title" class="panel-title">Delete {{ kindLabel() }}?</h2>
          </div>
          <button type="button" matIconButton (click)="onCancel()" [disabled]="deleting()" aria-label="Close dialog">
            <svg lucideIcon="x" class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p id="del-dialog-desc" class="entity-name">"{{ label() }}"</p>

        @if (errorMessage(); as message) {
          <p role="alert" class="warning-text">{{ message }}</p>
          <button type="button" matButton="outlined" [disabled]="loading() || deleting()" (click)="loadImpact()">Refresh impact</button>
        }
        @if (loading()) {
          <p class="loading" aria-live="polite">Checking what this affects…</p>
        } @else if (counts() !== null) {
          <div class="impact-section">
            <p class="impact-label">This will affect:</p>
            <ul class="impact-list" aria-label="Dependent items that will be deleted">
              @if (counts()!.sections > 0) {
                <li><strong>{{ counts()!.sections }}</strong> section{{ counts()!.sections === 1 ? '' : 's' }}</li>
              }
              @if (counts()!.questions > 0) {
                <li><strong>{{ counts()!.questions }}</strong> question{{ counts()!.questions === 1 ? '' : 's' }}</li>
              }
              @if (counts()!.bookmarks > 0) {
                <li><strong>{{ counts()!.bookmarks }}</strong> user bookmark{{ counts()!.bookmarks === 1 ? '' : 's' }}</li>
              }
              @if (counts()!.notes > 0) {
                <li><strong>{{ counts()!.notes }}</strong> user note{{ counts()!.notes === 1 ? '' : 's' }}</li>
              }
              @if (counts()!.revealed > 0) {
                <li><strong>{{ counts()!.revealed }}</strong> reveal record{{ counts()!.revealed === 1 ? '' : 's' }}</li>
              }
              @if (counts()!.viewed > 0) {
                <li><strong>{{ counts()!.viewed }}</strong> view record{{ counts()!.viewed === 1 ? '' : 's' }}</li>
              }
              @if (isEmpty()) {
                <li class="safe-item">
                  <svg lucideIcon="circle-check-big" class="safe-icon" aria-hidden="true" />
                  No dependent content at the time of this check.
                </li>
              }
            </ul>
          </div>

          <p class="warning-text">This action cannot be undone.</p>

          @if (requiresTypedConfirm()) {
            <div class="confirm-field">
              <p class="confirm-label">Type <strong>{{ label() }}</strong> to confirm deletion.</p>
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Confirm name</mat-label>
                  <input matInput
                id="confirm-name"
                type="text"
                [value]="typedName()"
                (input)="typedName.set($any($event.target).value)"
                autocomplete="off"
                aria-describedby="confirm-name-hint"
              />
                </mat-form-field>
              <span id="confirm-name-hint" class="sr-only">Enter the exact name of the {{ kindLabel() }} to confirm.</span>
            </div>
          }
        }

        <div class="actions">
          <button type="button" matButton="outlined" [disabled]="deleting()" (click)="onCancel()">Cancel</button>
          <button
            type="button"
            matButton="filled" class="prism-destructive"
            [disabled]="!canConfirm() || deleting()"
            (click)="onConfirm()"
          >
            <svg matButtonIcon lucideIcon="trash-2" class="w-3.5 h-3.5" aria-hidden="true" />
            {{ deleting() ? 'Deleting…' : 'Delete' }}
          </button>
        </div>
      </div>
    </ng-template>
  `,
  styles: `
    .dialog-content { padding-top: 24px; padding-bottom: 24px; }
    .panel-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 0.5rem;
    }
    .panel-title-group { display: flex; align-items: center; gap: 0.5rem; }
    .warn-icon { color: var(--mat-sys-error); flex-shrink: 0; }
    .panel-title {
      font-family: var(--mat-sys-display-large-font); font-size: 1.0625rem; font-weight: 700;
      color: var(--mat-sys-on-surface); letter-spacing: 0.01em;
    }

    .entity-name {
      font-family: var(--font-mono); font-size: 0.75rem; font-weight: 600;
      color: var(--mat-sys-on-surface-variant);
      margin-bottom: 1rem; padding: 0.5rem 0.625rem;
      background: var(--mat-sys-surface-container-low);
      border-left: 3px solid var(--mat-sys-outline);
    }

    .loading {
      font-family: var(--mat-sys-body-large-font); font-size: 0.8125rem;
      color: var(--mat-sys-on-surface-variant); font-style: italic;
    }

    .impact-section { margin-bottom: 0.875rem; }
    .impact-label {
      font-family: var(--mat-sys-body-large-font); font-size: 0.6875rem; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.06em;
      color: var(--mat-sys-on-surface-variant); margin-bottom: 0.5rem;
    }
    .impact-list {
      list-style: none; margin: 0; padding: 0.625rem;
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-outline-variant);
      display: flex; flex-direction: column; gap: 0.25rem;
    }
    .impact-list li {
      font-family: var(--mat-sys-body-large-font); font-size: 0.8125rem;
      color: var(--mat-sys-on-surface-variant);
      padding: 0.125rem 0;
    }
    .impact-list li strong { color: var(--mat-sys-on-surface); font-weight: 700; }

    .safe-item {
      display: flex; align-items: center; gap: 0.375rem;
      color: var(--color-success) !important; font-weight: 500;
    }
    .safe-icon { color: var(--color-success); flex-shrink: 0; }

    .warning-text {
      font-family: var(--mat-sys-body-large-font); font-size: 0.75rem; font-weight: 700;
      color: var(--mat-sys-error); text-transform: uppercase; letter-spacing: 0.04em;
      margin-bottom: 0.875rem;
    }

    .confirm-field { display: flex; flex-direction: column; gap: 0.375rem; margin-bottom: 1rem; }
    .confirm-label {
      font-family: var(--mat-sys-body-large-font); font-size: 0.75rem; font-weight: 600;
      color: var(--mat-sys-on-surface-variant);
    }
    .confirm-label strong { color: var(--mat-sys-on-surface); }

    .sr-only {
      position: absolute; width: 1px; height: 1px;
      padding: 0; margin: -1px; overflow: hidden;
      clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
    }

    .actions { display: flex; justify-content: flex-end; gap: 0.625rem; }
  `,
})
export class DeleteConfirmDialogComponent implements OnInit {
  private readonly admin = inject(AdminContentService);

  readonly kind = input.required<AdminEntityKind>();
  readonly id = input.required<string>();
  readonly label = input.required<string>();

  readonly confirmed = output<void>();
  readonly dismissed = output<void>();

  readonly kindLabel = computed(() => KIND_LABEL[this.kind()]);
  readonly counts = signal<DependentCounts | null>(null);
  readonly typedName = signal('');
  readonly deleting = signal(false);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly requiresTypedConfirm = computed(() => this.kind() === 'category' || (this.counts() !== null && !this.isEmpty()));
  readonly isEmpty = computed(() => {
    const c = this.counts();
    return c !== null && c.sections === 0 && c.questions === 0 && c.bookmarks === 0 && c.notes === 0 && c.revealed === 0 && c.viewed === 0;
  });

  readonly canConfirm = computed(() => {
    if (this.counts() === null || this.loading() || this.errorMessage()) return false;
    if (!this.requiresTypedConfirm()) return true;
    return this.typedName().trim().toLowerCase() === this.label().trim().toLowerCase();
  });

  ngOnInit(): void {
    void this.loadImpact();
  }

  async loadImpact(): Promise<void> {
    if (this.loading() || this.deleting()) return;
    this.loading.set(true);
    this.counts.set(null);
    this.typedName.set('');
    this.errorMessage.set(null);
    try {
      this.counts.set(await this.admin.countDependents(this.kind(), this.id()));
    } catch {
      this.errorMessage.set('The deletion impact could not be verified. Nothing was deleted.');
    } finally {
      this.loading.set(false);
    }
  }

  onCancel(): void {
    if (!this.deleting()) this.dismissed.emit();
  }

  async onConfirm(): Promise<void> {
    const snapshot = this.counts();
    if (!snapshot || !this.canConfirm() || this.deleting()) return;
    this.deleting.set(true);
    try {
      const error = await this.admin.deleteChecked(this.kind(), this.id(), snapshot.revision);
      if (error) {
        // Invalidate the previous confirmation on any failed execution.
        this.counts.set(null);
        this.typedName.set('');
        this.errorMessage.set(error.message);
        return;
      }
      this.confirmed.emit();
    } catch {
      this.counts.set(null);
      this.typedName.set('');
      this.errorMessage.set('Deletion could not be confirmed. Refresh the impact before retrying.');
    } finally {
      this.deleting.set(false);
    }
  }
}
