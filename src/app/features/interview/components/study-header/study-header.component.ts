import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import type { InterviewCategory, InterviewQuestion, InterviewSection } from '@core/models/interview.models';
import { LocaleService } from '@core/services/locale.service';
import { categoryIcon } from '../../data/category-icon';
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
  imports: [RouterLink, MatButtonModule, MatButtonToggleModule, MatIconModule, MatMenuModule, MatProgressBarModule, MatTooltipModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './study-header.component.html',
  styleUrl: './study-header.component.css',
})
export class StudyHeaderComponent {
  protected readonly i18n = inject(LocaleService);
  protected readonly categoryIcon = categoryIcon;
  readonly category = input.required<InterviewCategory>();
  readonly isPinned = input(false);
  readonly secondaryHeading = input(false);
  readonly progress = input.required<CategoryStat>();
  readonly isCompleted = input(false);
  readonly nextRecommendedCategory = input<InterviewCategory | null>(null);
  readonly flashcardMode = input(false);
  readonly studyFilter = input<StudyFilter>('all');
  readonly filterCounts = input.required<StudyFilterCounts>();
  readonly revealedCount = input(0);
  readonly sections = input.required<StudySectionGroup[]>();
  readonly selectedSection = input.required<string>();
  readonly sectionTitle = computed(
    () => this.sections().find(entry => entry.section.id === this.selectedSection())?.section.title ?? this.i18n.t('header.allSections'),
  );
  readonly shuffled = input(false);
  readonly canResume = input(false);

  readonly togglePin = output<{ id: string; event: Event }>();
  readonly selectCategory = output<string>();
  readonly jumpToNextOrFirst = output<void>();
  readonly flashcardModeChange = output<boolean>();
  readonly shuffle = output<void>();
  readonly resetOrder = output<void>();
  readonly studyFilterChange = output<StudyFilter>();
  readonly revealAllFlashcards = output<void>();
  readonly hideAllFlashcards = output<void>();
  readonly selectSection = output<string>();

  onSelectCategory(event: MouseEvent, id: string): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    this.selectCategory.emit(id);
  }
}
