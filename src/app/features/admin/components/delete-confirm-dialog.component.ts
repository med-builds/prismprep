import { ChangeDetectionStrategy, Component, computed, inject, input, output, resource, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminContentService, type AdminEntityKind } from '../data/admin-content.service';

export interface DeleteConfirmDialogData {
  kind: AdminEntityKind;
  id: string;
  label: string;
}

const KIND_LABEL: Record<AdminEntityKind, string> = {
  category: 'category',
  section: 'section',
  question: 'question',
};

@Component({
  selector: 'app-delete-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="dialog-header">
      <div class="title-group">
        <mat-icon class="warn-icon" aria-hidden="true">warning</mat-icon>
        <h2 mat-dialog-title class="dialog-title">Delete {{ kindLabel() }}?</h2>
      </div>
      <button matIconButton type="button" (click)="onCancel()" [disabled]="deleting()" aria-label="Close dialog">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content class="dialog-body">
      <p class="entity-name">"{{ resolvedLabel() }}"</p>

      @if (errorMessage(); as message) {
        <div class="error-banner" role="alert">
          <p class="error-text">{{ message }}</p>
          <button matButton="outlined" type="button" [disabled]="loading() || deleting()" (click)="refreshImpact()">
            Refresh impact
          </button>
        </div>
      }

      @if (loading()) {
        <div class="loading-row" aria-live="polite">
          <mat-spinner diameter="20" aria-label="Checking dependent items" />
          <span>Checking what this affects…</span>
        </div>
      } @else if (counts(); as c) {
        <div class="impact-section">
          <p class="impact-label">This will affect:</p>
          <ul class="impact-list" aria-label="Dependent items that will be deleted">
            @if (c.sections > 0) {
              <li><strong>{{ c.sections }}</strong> section{{ c.sections === 1 ? '' : 's' }}</li>
            }
            @if (c.questions > 0) {
              <li><strong>{{ c.questions }}</strong> question{{ c.questions === 1 ? '' : 's' }}</li>
            }
            @if (c.bookmarks > 0) {
              <li><strong>{{ c.bookmarks }}</strong> user bookmark{{ c.bookmarks === 1 ? '' : 's' }}</li>
            }
            @if (c.notes > 0) {
              <li><strong>{{ c.notes }}</strong> user note{{ c.notes === 1 ? '' : 's' }}</li>
            }
            @if (c.revealed > 0) {
              <li><strong>{{ c.revealed }}</strong> reveal record{{ c.revealed === 1 ? '' : 's' }}</li>
            }
            @if (c.viewed > 0) {
              <li><strong>{{ c.viewed }}</strong> view record{{ c.viewed === 1 ? '' : 's' }}</li>
            }
            @if (isEmpty()) {
              <li class="safe-item">
                <mat-icon class="safe-icon" aria-hidden="true">check_circle</mat-icon>
                <span>No dependent content at the time of this check.</span>
              </li>
            }
          </ul>
        </div>

        <p class="warning-text">This action cannot be undone.</p>

        @if (requiresTypedConfirm()) {
          <mat-form-field appearance="outline" class="confirm-field">
            <mat-label>Type "{{ resolvedLabel() }}" to confirm</mat-label>
            <input
              matInput
              id="confirm-name"
              type="text"
              [value]="typedName()"
              (input)="typedName.set($any($event.target).value)"
              autocomplete="off"
            />
          </mat-form-field>
        }
      }
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button matButton="text" type="button" [disabled]="deleting()" (click)="onCancel()">Cancel</button>
      <button
        matButton="filled"
        type="button"
        class="danger-submit"
        [disabled]="!canConfirm() || deleting()"
        (click)="onConfirm()"
      >
        <mat-icon aria-hidden="true">delete</mat-icon>
        <span>{{ deleting() ? 'Deleting…' : 'Delete' }}</span>
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .dialog-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1rem 0 1.5rem;
    }

    .title-group {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .warn-icon {
      color: var(--mat-sys-error);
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
      gap: 0.875rem;
      padding-top: 0.75rem !important;
    }

    .entity-name {
      margin: 0;
      font-family: var(--prism-font-mono);
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
      padding: 0.625rem 0.875rem;
      border-radius: var(--mat-sys-corner-small);
      background: var(--mat-sys-surface-container);
    }

    .error-banner {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-error-container);
      color: var(--mat-sys-on-error-container);
    }

    .error-text {
      margin: 0;
      font: var(--mat-sys-body-medium);
    }

    .loading-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }

    .impact-label {
      margin: 0 0 0.5rem;
      font: var(--mat-sys-label-medium);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--mat-sys-on-surface-variant);
    }

    .impact-list {
      list-style: none;
      margin: 0;
      padding: 0.75rem 1rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container);
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }

    .impact-list strong {
      color: var(--mat-sys-on-surface);
    }

    .safe-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--prism-success);
      font-weight: 500;
    }

    .safe-icon {
      font-size: 1.125rem;
      width: 1.125rem;
      height: 1.125rem;
      color: var(--prism-success);
    }

    .warning-text {
      margin: 0;
      font: var(--mat-sys-label-large);
      color: var(--mat-sys-error);
    }

    .confirm-field {
      width: 100%;
    }

    .danger-submit {
      --mat-button-filled-container-color: var(--mat-sys-error);
      --mat-button-filled-label-text-color: var(--mat-sys-on-error);
    }
  `,
})
export class DeleteConfirmDialogComponent {
  private readonly admin = inject(AdminContentService);
  private readonly dialogRef = inject(MatDialogRef<DeleteConfirmDialogComponent>, { optional: true });
  private readonly dialogData = inject<DeleteConfirmDialogData | null>(MAT_DIALOG_DATA, { optional: true });

  readonly kind = input<AdminEntityKind>('question');
  readonly id = input<string>('');
  readonly label = input<string>('');

  readonly confirmed = output<void>();
  readonly dismissed = output<void>();

  readonly resolvedKind = computed(() => this.dialogData?.kind ?? this.kind());
  readonly resolvedId = computed(() => this.dialogData?.id ?? this.id());
  readonly resolvedLabel = computed(() => this.dialogData?.label ?? this.label());
  readonly kindLabel = computed(() => KIND_LABEL[this.resolvedKind()]);

  readonly typedName = signal('');
  readonly deleting = signal(false);
  private readonly actionError = signal<string | null>(null);

  private readonly impact = resource({
    params: () => ({ kind: this.resolvedKind(), id: this.resolvedId() }),
    loader: ({ params }) => this.admin.countDependents(params.kind, params.id),
  });

  readonly loading = this.impact.isLoading;
  readonly counts = computed(() => (this.actionError() || this.impact.error() ? null : this.impact.value() ?? null));
  readonly errorMessage = computed(() =>
    this.actionError() ?? (this.impact.error() ? 'The deletion impact could not be verified. Nothing was deleted.' : null),
  );

  readonly isEmpty = computed(() => {
    const c = this.counts();
    return c !== null && c.sections === 0 && c.questions === 0 && c.bookmarks === 0 && c.notes === 0 && c.revealed === 0 && c.viewed === 0;
  });

  readonly requiresTypedConfirm = computed(
    () => this.resolvedKind() === 'category' || (this.counts() !== null && !this.isEmpty()),
  );

  readonly canConfirm = computed(() => {
    if (this.counts() === null || this.loading() || this.errorMessage()) return false;
    if (!this.requiresTypedConfirm()) return true;
    return this.typedName().trim().toLowerCase() === this.resolvedLabel().trim().toLowerCase();
  });

  refreshImpact(): void {
    if (this.loading() || this.deleting()) return;
    this.actionError.set(null);
    this.typedName.set('');
    this.impact.reload();
  }

  onCancel(): void {
    if (this.deleting()) return;
    this.dismissed.emit();
    this.dialogRef?.close(false);
  }

  async onConfirm(): Promise<void> {
    const snapshot = this.counts();
    if (!snapshot || !this.canConfirm() || this.deleting()) return;
    this.deleting.set(true);
    try {
      const error = await this.admin.deleteChecked(this.resolvedKind(), this.resolvedId(), snapshot.revision);
      if (error) {
        this.typedName.set('');
        this.actionError.set(error.message);
        return;
      }
      this.confirmed.emit();
      this.dialogRef?.close(true);
    } catch {
      this.typedName.set('');
      this.actionError.set('Deletion could not be confirmed. Refresh the impact before retrying.');
    } finally {
      this.deleting.set(false);
    }
  }
}
