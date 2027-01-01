import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { LocaleService } from '@core/services/locale.service';
import { type MockSummary } from '../../state/interview';

@Component({
  selector: 'app-mock-summary-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCardModule, MatButtonModule, MatIconModule],
  styles: `
    :host {
      display: block;
    }

    .summary-card {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    @media (min-width: 640px) {
      .summary-card {
        padding: 2rem;
      }
    }

    .summary-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .summary-kicker {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      font: var(--mat-sys-label-medium);
      color: var(--mat-sys-primary);
      margin-bottom: 0.25rem;
    }

    .summary-kicker mat-icon {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
    }

    .summary-title {
      margin: 0;
      font-family: var(--prism-font-display);
      font-size: 1.375rem;
      font-weight: 600;
      line-height: 1.25;
      color: var(--mat-sys-on-surface);
    }

    .summary-time {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.375rem 0.75rem;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-surface-container-high);
      font: var(--mat-sys-label-large);
      font-variant-numeric: tabular-nums;
      color: var(--mat-sys-on-surface);
    }

    .summary-time mat-icon {
      font-size: 1.125rem;
      width: 1.125rem;
      height: 1.125rem;
      color: var(--mat-sys-primary);
    }

    .summary-metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.75rem;
    }

    .metric-cell {
      padding: 0.875rem 1rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-outline-variant);
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .metric-cell--mastered {
      background: var(--prism-success-container);
      border-color: transparent;
      color: var(--prism-on-success-container);
    }

    .metric-cell--review {
      background: var(--mat-sys-tertiary-container);
      border-color: transparent;
      color: var(--mat-sys-on-tertiary-container);
    }

    .metric-value {
      font-family: var(--prism-font-display);
      font-size: 1.5rem;
      font-weight: 700;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }

    .metric-label {
      font: var(--mat-sys-label-medium);
      opacity: 0.9;
    }

    .summary-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.625rem;
      padding-top: 0.25rem;
    }
  `,
  template: `
    <mat-card appearance="outlined" class="summary-card">
      <div class="summary-head">
        <div>
          <div class="summary-kicker">
            <mat-icon aria-hidden="true">check_circle</mat-icon>
            <span>{{ i18n.t('mockSummary.done') }}</span>
          </div>
          <h2 class="summary-title">{{ i18n.t('mockSummary.title', { category: categoryTitle() }) }}</h2>
        </div>

        <div class="summary-time" [attr.aria-label]="i18n.t('mockSummary.elapsedAria')">
          <mat-icon aria-hidden="true">schedule</mat-icon>
          <span>{{ summary().elapsedFormatted }}</span>
        </div>
      </div>

      <div class="summary-metrics">
        <div class="metric-cell metric-cell--mastered">
          <span class="metric-value">{{ summary().mastered }}</span>
          <span class="metric-label">{{ i18n.t('mockSummary.mastered') }}</span>
        </div>
        <div class="metric-cell metric-cell--review">
          <span class="metric-value">{{ summary().review }}</span>
          <span class="metric-label">{{ i18n.t('mockSummary.review') }}</span>
        </div>
        <div class="metric-cell">
          <span class="metric-value">{{ summary().unrated }}</span>
          <span class="metric-label">{{ i18n.t('mockSummary.skipped') }}</span>
        </div>
      </div>

      <div class="summary-actions">
        @if (summary().review > 0) {
          <button matButton="filled" type="button" (click)="retryMissed.emit()">
            <mat-icon aria-hidden="true">refresh</mat-icon>
            <span>{{ i18n.t('mockSummary.retryMissed', { count: summary().review }) }}</span>
          </button>
          <button matButton="tonal" type="button" (click)="bookmarkMissed.emit()">
            <mat-icon aria-hidden="true">star</mat-icon>
            <span>{{ i18n.t('mockSummary.bookmarkMissed') }}</span>
          </button>
        } @else {
          <button matButton="filled" type="button" (click)="restartAll.emit()">
            <mat-icon aria-hidden="true">refresh</mat-icon>
            <span>{{ i18n.t('mockSummary.newMock') }}</span>
          </button>
        }

        <button matButton="text" type="button" (click)="backToStudy.emit()">
          <mat-icon aria-hidden="true">arrow_back</mat-icon>
          <span>{{ i18n.t('mockSummary.backToStudy') }}</span>
        </button>
      </div>
    </mat-card>
  `,
})
export class MockSummaryCardComponent {
  protected readonly i18n = inject(LocaleService);
  readonly categoryTitle = input.required<string>();
  readonly summary = input.required<MockSummary>();

  readonly retryMissed = output<void>();
  readonly restartAll = output<void>();
  readonly bookmarkMissed = output<void>();
  readonly backToStudy = output<void>();
}
