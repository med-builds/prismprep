import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import type { InterviewCategory, InterviewQuestion, InterviewSection } from '@core/models/interview.models';
import type { CategoryStat, StudyFilter } from '../../state/interview';

export interface StudySectionGroup {
  section: InterviewSection;
  questions: InterviewQuestion[];
}

export interface StudyFilterCounts {
  all: number;
  unviewed: number;
  deepDive: number;
}

@Component({
  selector: 'app-study-header',
  imports: [
    RouterLink,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatProgressBarModule,
    MatRippleModule,
    MatTooltipModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="category-hero" [class.category-hero--done]="isCompleted()">
      <div class="hero-top">
        <div class="hero-copy">
          <div class="category-title-group">
            <h1 class="category-title">{{ category().title }}</h1>
            <button
              matIconButton
              type="button"
              class="hero-pin-btn"
              [class.hero-pin-btn--active]="isPinned()"
              [attr.aria-pressed]="isPinned()"
              [matTooltip]="isPinned() ? 'Retirer de Ma stack' : 'Épingler dans Ma stack'"
              [attr.aria-label]="isPinned() ? 'Retirer de Ma stack' : 'Épingler dans Ma stack'"
              (click)="togglePin.emit({ id: category().id, event: $event })"
            >
              <mat-icon [class.icon-filled]="isPinned()">push_pin</mat-icon>
            </button>
          </div>

          @if (category().description) {
            <p class="category-desc">{{ category().description }}</p>
          }
        </div>

        <div
          class="hero-stat-tile"
          [class.hero-stat-tile--done]="isCompleted()"
          aria-label="Progression de la catégorie"
        >
          <span class="hero-stat-value">{{ progress().percent }}%</span>
          <span class="hero-stat-sub">{{ progress().viewed }} / {{ progress().total }} vues</span>
        </div>
      </div>

      <mat-progress-bar
        class="category-progress-bar expressive-progress"
        mode="determinate"
        [value]="progress().percent"
        aria-label="Progression de la catégorie"
      />

      <div class="hero-controls">
        @if (isCompleted() && nextRecommendedCategory(); as nextCat) {
          <a
            matButton="filled"
            [routerLink]="['/', nextCat.id]"
            class="hero-primary-cta"
            (click)="onSelectCategory($event, nextCat.id)"
          >
            <span>Suivant · {{ nextCat.title }}</span>
            <mat-icon iconPositionEnd aria-hidden="true">arrow_forward</mat-icon>
          </a>
        } @else if (progress().viewed > 0 && firstUnviewedPosition(); as nextPos) {
          <button matButton="filled" type="button" class="hero-primary-cta" (click)="jumpToNextOrFirst.emit()">
            <mat-icon aria-hidden="true">arrow_downward</mat-icon>
            <span>Continuer · Q{{ nextPos }}</span>
          </button>
        } @else {
          <button matButton="filled" type="button" class="hero-primary-cta" (click)="jumpToNextOrFirst.emit()">
            <mat-icon aria-hidden="true">play_arrow</mat-icon>
            <span>Commencer</span>
          </button>
        }

        <button
          [matButton]="flashcardMode() ? 'filled' : 'outlined'"
          type="button"
          [attr.aria-pressed]="flashcardMode()"
          (click)="flashcardModeChange.emit(!flashcardMode())"
        >
          <mat-icon aria-hidden="true">{{ flashcardMode() ? 'visibility_off' : 'style' }}</mat-icon>
          <span>Flashcard</span>
        </button>

        <button
          matButton="text"
          type="button"
          class="shuffle-btn"
          matTooltip="Mélanger les questions"
          aria-label="Mélanger les questions"
          (click)="shuffle.emit()"
        >
          <mat-icon aria-hidden="true">shuffle</mat-icon>
          <span class="shuffle-label">Mélanger</span>
        </button>
      </div>
    </header>

    <div class="study-controls-bar">
      <div class="study-filter-scroll">
        <mat-button-toggle-group
          class="study-filter-group"
          [value]="studyFilter()"
          (change)="studyFilterChange.emit($event.value)"
          aria-label="Filtrer les questions de la catégorie"
        >
          <mat-button-toggle value="all">
            Toutes <span class="toggle-count">{{ filterCounts().all }}</span>
          </mat-button-toggle>
          <mat-button-toggle value="unviewed">
            À revoir <span class="toggle-count">{{ filterCounts().unviewed }}</span>
          </mat-button-toggle>
          @if (filterCounts().deepDive > 0) {
            <mat-button-toggle value="deep-dive">
              Deep Dive <span class="toggle-count">{{ filterCounts().deepDive }}</span>
            </mat-button-toggle>
          }
        </mat-button-toggle-group>
      </div>

      @if (flashcardMode()) {
        <div class="flashcard-batch-bar">
          <span class="batch-status">{{ revealedCount() }}/{{ filterCounts().all }} révélées</span>
          @if (revealedCount() < filterCounts().all) {
            <button matButton="tonal" type="button" (click)="revealAllFlashcards.emit()">
              Tout révéler
            </button>
          } @else {
            <button matButton="outlined" type="button" (click)="hideAllFlashcards.emit()">
              Tout masquer
            </button>
          }
        </div>
      }
    </div>

    @if (sections().length >= 2) {
      <nav class="section-jump-row" aria-label="Accès rapide aux sections">
        @for (entry of sections(); track entry.section.id) {
          <button
            type="button"
            matRipple
            class="section-jump-chip"
            (click)="jumpToSection.emit(entry.section.id)"
          >
            <span>{{ entry.section.title }}</span>
            <span class="section-jump-count">{{ entry.questions.length }}</span>
          </button>
        }
      </nav>
    }
  `,
  styles: [`
    :host { display: block; }

    .category-hero {
      margin-bottom: 1.25rem;
      padding: 1.25rem 1.25rem 1.125rem;
      border-radius: var(--mat-sys-corner-extra-large);
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-outline-variant);
    }

    .category-hero--done { border-color: var(--prism-success); }

    @media (min-width: 640px) {
      .category-hero { padding: 1.75rem 2rem 1.5rem; }
    }

    .hero-top {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    @media (min-width: 560px) {
      .hero-top { align-items: center; gap: 1rem; margin-bottom: 1.125rem; }
    }

    .hero-copy { flex: 1; min-width: 0; }
    .category-title-group { display: flex; align-items: center; gap: 0.25rem; min-width: 0; }

    .category-title {
      margin: 0;
      font-family: var(--prism-font-display);
      font-variation-settings: 'SOFT' 60, 'opsz' 64;
      font-size: clamp(1.875rem, 4.5vw, 2.75rem);
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.08;
      color: var(--mat-sys-on-surface);
    }

    .hero-pin-btn { color: var(--mat-sys-on-surface-variant); }
    .hero-pin-btn--active { color: var(--mat-sys-primary); }

    .category-desc {
      margin: 0.45rem 0 0;
      font: var(--mat-sys-body-large);
      color: var(--mat-sys-on-surface-variant);
      line-height: 1.5;
    }

    .hero-stat-tile {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.0625rem;
      min-width: 82px;
      padding: 0.5rem 0.75rem;
      border-radius: var(--mat-sys-corner-large);
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      flex-shrink: 0;
    }

    @media (min-width: 560px) {
      .hero-stat-tile {
        gap: 0.125rem;
        min-width: 108px;
        padding: 0.75rem 1.125rem;
      }
    }

    .hero-stat-tile--done {
      background: var(--prism-success-container);
      color: var(--prism-on-success-container);
    }

    .hero-stat-value {
      font-family: var(--prism-font-display);
      font-variation-settings: 'SOFT' 50, 'opsz' 36;
      font-size: 1.375rem;
      font-weight: 700;
      line-height: 1.05;
      font-variant-numeric: tabular-nums;
    }

    @media (min-width: 560px) { .hero-stat-value { font-size: 1.625rem; } }

    .hero-stat-sub {
      font: var(--mat-sys-label-small);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      opacity: 0.9;
      white-space: nowrap;
    }

    .category-progress-bar {
      margin-bottom: 1rem;
      border-radius: var(--mat-sys-corner-full);
      overflow: hidden;
    }

    .hero-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }

    .hero-primary-cta { height: 42px; font-weight: 600; }

    @media (max-width: 479px) {
      .hero-controls {
        gap: 0.375rem;
      }

      .hero-controls button {
        padding-inline: 0.875rem !important;
      }

      .shuffle-btn {
        min-width: 40px !important;
        width: 40px !important;
        padding: 0 !important;
      }

      .shuffle-btn mat-icon { margin: 0 !important; }
      .shuffle-label { display: none; }
    }

    .study-controls-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .study-filter-scroll {
      max-width: 100%;
      overflow-x: auto;
      scrollbar-width: none;
    }

    .study-filter-scroll::-webkit-scrollbar { display: none; }

    .study-filter-group { flex-shrink: 0; }

    @media (max-width: 479px) {
      .study-filter-group {
        --mat-button-toggle-label-text-size: 0.8125rem;
        --mat-button-toggle-height: 38px;
      }
    }

    .toggle-count {
      margin-left: 0.25rem;
      font: var(--mat-sys-label-small);
      font-variant-numeric: tabular-nums;
      opacity: 0.8;
    }

    .flashcard-batch-bar {
      display: inline-flex;
      align-items: center;
      gap: 0.625rem;
      padding: 0.25rem 0.375rem 0.25rem 0.875rem;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-outline-variant);
    }

    .batch-status {
      font: var(--mat-sys-label-medium);
      font-variant-numeric: tabular-nums;
      color: var(--mat-sys-on-surface-variant);
    }

    .section-jump-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      overflow-x: auto;
      padding: 0.125rem 0 0.5rem;
      margin-bottom: 1.25rem;
      scrollbar-width: none;
    }

    .section-jump-row::-webkit-scrollbar { display: none; }

    .section-jump-chip {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      height: 34px;
      padding: 0 0.875rem;
      border-radius: var(--mat-sys-corner-full);
      border: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-lowest);
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-label-medium);
      font-weight: 500;
      cursor: pointer;
      transition:
        background-color 160ms var(--prism-motion-standard),
        border-radius 240ms var(--prism-motion-spring-fast),
        color 160ms var(--prism-motion-standard);
    }

    .section-jump-chip:hover {
      background: var(--mat-sys-secondary-container);
      color: var(--mat-sys-on-secondary-container);
      border-color: transparent;
      border-radius: var(--mat-sys-corner-medium);
    }

    .section-jump-count {
      font: var(--mat-sys-label-small);
      font-variant-numeric: tabular-nums;
      opacity: 0.75;
    }
  `],
})
export class StudyHeaderComponent {
  readonly category = input.required<InterviewCategory>();
  readonly isPinned = input(false);
  readonly progress = input.required<CategoryStat>();
  readonly isCompleted = input(false);
  readonly nextRecommendedCategory = input<InterviewCategory | null>(null);
  readonly firstUnviewedPosition = input<number | null>(null);
  readonly flashcardMode = input(false);
  readonly studyFilter = input<StudyFilter>('all');
  readonly filterCounts = input.required<StudyFilterCounts>();
  readonly revealedCount = input(0);
  readonly sections = input.required<StudySectionGroup[]>();

  readonly togglePin = output<{ id: string; event: Event }>();
  readonly selectCategory = output<string>();
  readonly jumpToNextOrFirst = output<void>();
  readonly flashcardModeChange = output<boolean>();
  readonly shuffle = output<void>();
  readonly studyFilterChange = output<StudyFilter>();
  readonly revealAllFlashcards = output<void>();
  readonly hideAllFlashcards = output<void>();
  readonly jumpToSection = output<string>();

  onSelectCategory(event: MouseEvent, id: string): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    this.selectCategory.emit(id);
  }
}
