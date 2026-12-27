import { afterRenderEffect, ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, output, signal, viewChild, viewChildren } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { LucideDynamicIcon } from '@lucide/angular';
import { InlineTextPipe } from '@shared/pipes/inline-text.pipe';
import { Interview } from '../../state/interview';
import { QuestionCardComponent } from '../question-card/question-card.component';

export type LibraryFilter = 'all' | 'favorites' | 'notes';

@Component({
  selector: 'app-library',
  imports: [RouterLink, MatButtonModule, MatButtonToggleModule, MatFormFieldModule, MatInputModule, MatListModule,
    LucideDynamicIcon, InlineTextPipe, QuestionCardComponent],
  templateUrl: './library.component.html',
  styleUrl: './library.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LibraryComponent {
  readonly svc = inject(Interview);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly filter = input<LibraryFilter>('all');
  readonly topic = input<string | null>(null);
  readonly selectedId = input<string | null>(null);
  readonly details = output<string>();
  readonly query = signal('');
  readonly selected = computed(() => this.svc.allQuestionsFlat().find(item => item.question.id === this.selectedId()));
  readonly category = computed(() => this.svc.categoryTree().find(item => item.id === this.topic()));
  readonly saved = computed(() => {
    const bookmarks = this.svc.bookmarks();
    const notes = this.svc.notes();
    return this.svc.allQuestionsFlat()
      .map(item => ({ ...item, bookmarked: bookmarks.has(item.question.id), note: notes[item.question.id]?.trim() ?? '' }))
      .filter(item => item.bookmarked || item.note);
  });
  readonly scoped = computed(() => this.saved().filter(item => !this.category() || item.category.id === this.category()?.id));
  readonly filtered = computed(() => {
    const filter = this.filter();
    const q = this.query().trim().toLocaleLowerCase('fr');
    return this.scoped().filter(item => {
      if (filter === 'favorites' && !item.bookmarked || filter === 'notes' && !item.note) return false;
      return !q || [item.question.question, item.category.title, item.note].some(text => text.toLocaleLowerCase('fr').includes(q));
    });
  });
  readonly listHeading = viewChild<ElementRef<HTMLElement>>('listHeading');
  readonly detailHeading = viewChild<ElementRef<HTMLElement>>('detailHeading');
  readonly itemLinks = viewChildren<unknown, ElementRef<HTMLAnchorElement>>('itemLink', { read: ElementRef });

  constructor() {
    let previous: string | null | undefined;
    afterRenderEffect(() => {
      const current = this.selected()?.question.id ?? null;
      if (previous !== undefined && current !== previous && globalThis.matchMedia?.('(max-width: 839px)').matches) {
        const target = current ? this.detailHeading() : this.itemLinks().find(link =>
          link.nativeElement.dataset['questionId'] === previous) ?? this.listHeading();
        target?.nativeElement.focus();
      }
      previous = current;
    });
  }

  changeFilter(filter: LibraryFilter): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: { filter: filter === 'all' ? null : filter, question: null, details: null }, queryParamsHandling: 'merge' });
  }
  search(event: Event): void { this.query.set((event.target as HTMLInputElement).value); }
}
