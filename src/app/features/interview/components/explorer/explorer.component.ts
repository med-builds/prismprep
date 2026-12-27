import { afterRenderEffect, ChangeDetectionStrategy, Component, computed, ElementRef, input, output, viewChild, viewChildren } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { LucideDynamicIcon } from '@lucide/angular';
import type { InterviewCategory, InterviewQuestion } from '@core/models/interview.models';
import { ProgressBarComponent } from '@shared/components/progress-bar/progress-bar.component';
import { InlineTextPipe } from '@shared/pipes/inline-text.pipe';

interface QuestionItem {
  category: InterviewCategory;
  question: InterviewQuestion;
}

// Editorial families organize discovery only. Canonical topic and question IDs,
// user preferences, deep links and history remain unchanged.
const SUBJECT_FAMILIES = [
  { id: 'java', title: 'Java & JVM', topics: ['java'] },
  { id: 'backend', title: 'Spring & backend', topics: ['spring'] },
  { id: 'frontend', title: 'Frontend & Angular', topics: ['angular'] },
  { id: 'data', title: 'Bases de données & SQL', topics: ['database', 'sql'] },
  { id: 'architecture', title: 'Conception & architecture', topics: ['oop', 'patterns', 'architecture', 'microservices', 'system-design'] },
  { id: 'web', title: 'API web & sécurité', topics: ['rest-api', 'security'] },
  { id: 'platform', title: 'Infrastructure & livraison', topics: ['git', 'linux', 'devops', 'cloud', 'performance'] },
  { id: 'interviews', title: 'Méthodes & entretiens', topics: ['methodology', 'rh', 'behavioral'] },
  { id: 'ai', title: 'IA pour les développeurs', topics: ['ai'] },
];

export type ExplorerView = 'continuous' | 'flashcards' | 'favorites' | 'simulation';

@Component({
  selector: 'app-explorer',
  imports: [RouterLink, MatButtonModule, MatListModule, MatMenuModule, LucideDynamicIcon, InlineTextPipe, ProgressBarComponent],
  templateUrl: './explorer.component.html',
  styleUrl: './explorer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExplorerComponent {
  readonly categories = input.required<InterviewCategory[]>();
  readonly category = input<InterviewCategory | null>(null);
  readonly viewed = input.required<Set<string>>();
  readonly bookmarks = input.required<Set<string>>();
  readonly query = input('');
  readonly searchResults = input<QuestionItem[]>([]);
  readonly selected = input<QuestionItem | null>(null);

  readonly view = output<ExplorerView>();
  readonly shuffle = output<void>();

  readonly topicStats = computed(() => {
    const viewed = this.viewed();
    return this.categories().map(category => {
      const questions = category.sections.flatMap(section => section.questions);
      return { category, count: questions.length, seen: questions.filter(question => viewed.has(question.id)).length };
    });
  });
  readonly subjectGroups = computed(() => {
    const topics = new Map(this.topicStats().map(item => [item.category.id, item]));
    const groups = SUBJECT_FAMILIES.map(family => ({
      id: family.id, title: family.title,
      items: family.topics.flatMap(id => {
        const item = topics.get(id);
        topics.delete(id);
        return item ? [item] : [];
      }),
    })).filter(group => group.items.length);
    // Newly created topics are immediately discoverable, before editorial classification.
    if (topics.size) groups.push({ id: 'other', title: 'Autres sujets', items: [...topics.values()] });
    return groups;
  });
  readonly topic = computed(() => this.topicStats().find(item => item.category.id === this.category()?.id));
  readonly suggestedQuestion = computed(() => {
    const questions = this.category()?.sections.flatMap(section => section.questions) ?? [];
    const seen = this.viewed();
    const unread = questions.find(question => !seen.has(question.id));
    return questions.length ? {
      id: (unread ?? questions[0]!).id,
      action: unread ? questions.some(question => seen.has(question.id)) ? 'Reprendre' : 'Commencer' : 'Réviser',
    } : null;
  });
  readonly matches = computed(() => {
    const query = this.query().trim().toLocaleLowerCase('fr');
    return query.length < 2 ? [] : this.topicStats().filter(item => item.category.title.toLocaleLowerCase('fr').includes(query));
  });
  readonly listHeading = viewChild<ElementRef<HTMLElement>>('listHeading');
  readonly detailHeading = viewChild<ElementRef<HTMLElement>>('detailHeading');
  readonly questionLinks = viewChildren<unknown, ElementRef<HTMLAnchorElement>>('questionLink', { read: ElementRef });

  constructor() {
    let previous: string | null | undefined;
    afterRenderEffect(() => {
      const current = this.selected()?.question.id ?? null;
      if (previous !== undefined && previous !== current && globalThis.matchMedia?.('(max-width: 839px)').matches) {
        const target = current ? this.detailHeading() : this.questionLinks().find(link =>
          link.nativeElement.dataset['questionId'] === previous) ?? this.listHeading();
        target?.nativeElement.focus();
      }
      previous = current;
    });
  }
}
