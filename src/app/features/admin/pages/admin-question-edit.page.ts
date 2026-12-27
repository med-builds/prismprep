import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Component, computed, effect, inject, linkedSignal, signal, untracked, DestroyRef } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { LucideDynamicIcon } from '@lucide/angular';
import { AdminContentService, type QuestionRow } from '../data/admin-content.service';
import { MonacoEditorComponent } from '@shared/components/monaco-editor.component';
import { MarkdownEditorComponent } from '@shared/components/markdown-editor.component';
import { AnswerEditorComponent } from '@shared/components/answer-editor.component';
import { AiService } from '@core/ai/ai-provider.service';
import { AiToolbarComponent } from '@shared/components/ai-toolbar.component';
import { AiBannerComponent } from '@shared/components/ai-banner.component';
import type { AiSuggestion, AnswerAction, DeepDiveAction } from '@core/ai/ai-provider.service';

interface QuestionModel {
  id: string;
  question: string;
  answer: string;
  code: string;
  language: string;
  deepDive: string;
}

const EMPTY_MODEL: QuestionModel = {
  id: '', question: '', answer: '', code: '', language: '', deepDive: '',
};

function fromQuestion(row: QuestionRow | null): QuestionModel {
  return row ? {
    id: row.id, question: row.question, answer: row.answer,
    code: row.code ?? '', language: row.language ?? 'typescript', deepDive: row.deep_dive ?? '',
  } : {...EMPTY_MODEL};
}

function sameModel(a: QuestionModel, b: QuestionModel): boolean {
  return a.id === b.id && a.question === b.question && a.answer === b.answer &&
    a.code === b.code && a.language === b.language && a.deepDive === b.deepDive;
}

@Component({
  selector: 'app-admin-question-edit',
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule, 
    RouterLink,
    FormField,
    LucideDynamicIcon,
    MonacoEditorComponent,
    MarkdownEditorComponent,
    AnswerEditorComponent,
    AiToolbarComponent,
    AiBannerComponent,
  ],
  host: {'(window:beforeunload)': 'onBeforeUnload($event)'},
  templateUrl: './admin-question-edit.page.html',
  styleUrl: './admin-question-edit.page.css',
})
export class AdminQuestionEditPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private aiRequest = 0;
  private suggestionSource: { route: string; model: QuestionModel } | null = null;
  private saveTimer?: ReturnType<typeof setTimeout>;
  readonly admin = inject(AdminContentService);
  readonly ai = inject(AiService);

  readonly aiLoading = signal(false);
  readonly aiError = signal<string | null>(null);
  readonly aiSuggestion = signal<AiSuggestion | null>(null);
  readonly aiField = signal<'answer' | 'deepDive' | null>(null);

  private readonly paramMap = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  private readonly queryParamMap = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

  readonly id = computed(() => this.paramMap().get('id') ?? '');
  readonly isNew = computed(() => this.id() === 'new');
  readonly newCategoryId = computed(() => this.queryParamMap().get('categoryId') ?? '');
  readonly newSectionId = computed(() => this.queryParamMap().get('sectionId') ?? '');

  readonly question = computed(() => this.admin.questions().find(q => q.id === this.id()) ?? null);
  readonly categoryTitle = computed(() =>
    this.admin.categories().find(c => c.id === this.question()?.category_id)?.title ?? '');
  readonly sectionTitle = computed(() =>
    this.admin.sections().find(s => s.id === this.question()?.section_id)?.title ?? '');

  readonly orderedIds = computed(() => this.admin.questions().map(q => q.id));
  readonly currentIndex = computed(() => this.orderedIds().indexOf(this.id()));
  readonly hasPrev = computed(() => !this.isNew() && this.currentIndex() > 0);
  readonly hasNext = computed(
    () => !this.isNew() && this.currentIndex() >= 0 && this.currentIndex() < this.orderedIds().length - 1,
  );

  readonly saving = signal(false);
  readonly savedFlash = signal(false);
  readonly saveError = signal('');

  private readonly routeKey = computed(() => JSON.stringify([this.id(), this.newCategoryId(), this.newSectionId()]));
  private readonly persisted = computed(() => this.isNew() ? {...EMPTY_MODEL} : fromQuestion(this.question()));
  readonly model = linkedSignal({
    source: () => ({ route: this.routeKey(), baseline: this.persisted() }),
    computation: (source, previous): QuestionModel => {
      // Preserve an in-progress edit if an unrelated cache refresh occurs.
      if (previous?.source.route === source.route && !sameModel(previous.value, previous.source.baseline)) return previous.value;
      return {...source.baseline};
    },
  });
  readonly dirty = computed(() => !sameModel(this.model(), this.persisted()));
  readonly editable = computed(() => this.admin.loaded() && (this.isNew()
    ? this.admin.sections().some(section => section.id === this.newSectionId() && section.category_id === this.newCategoryId())
    : this.question() !== null));

  readonly qForm = form(this.model, (s) => {
    required(s.id, { message: 'ID is required' });
    required(s.question, { message: 'Question is required' });
    required(s.answer, { message: 'Answer is required' });
  });

  constructor() {
    if (!this.admin.loaded()) this.admin.load();
    void this.ai.checkAvailability();
    effect(() => {
      this.routeKey();
      untracked(() => {
        this.clearAiState();
        this.saveError.set('');
        this.savedFlash.set(false);
      });
    });
    this.destroyRef.onDestroy(() => {
      this.aiRequest++;
      if (this.saveTimer !== undefined) clearTimeout(this.saveTimer);
    });
  }

  canLeave(): boolean {
    if (this.saving()) return false;
    return !this.dirty() || window.confirm('Discard unsaved changes to this question?');
  }

  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.dirty() || this.saving()) {
      event.preventDefault();
      event.returnValue = '';
    }
  }

  goPrev(): void {
    const i = this.currentIndex();
    if (!this.saving() && i > 0) this.router.navigate(['/admin/questions', this.orderedIds()[i - 1]]);
  }

  goNext(): void {
    const i = this.currentIndex();
    if (!this.saving() && i >= 0 && i < this.orderedIds().length - 1) {
      this.router.navigate(['/admin/questions', this.orderedIds()[i + 1]]);
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    if (this.saving() || !this.editable()) return;
    this.clearAiState();
    this.saveError.set('');
    submit(this.qForm, {
      action: async () => {
        this.saving.set(true);
        try {
          const m = this.model();
          if (this.isNew()) {
            const error = await this.admin.createQuestion({
              id: m.id,
              question: m.question,
              answer: m.answer,
              code: m.code || null,
              language: m.language || null,
              deep_dive: m.deepDive || null,
              category_id: this.newCategoryId(),
              section_id: this.newSectionId(),
              sort_order: this.nextSortOrder(),
            });
            if (error) { this.saveError.set(error.message); return; }
            this.model.set({...EMPTY_MODEL});
            this.saving.set(false);
            void this.router.navigate(['/admin/questions', m.id]);
          } else {
            const error = await this.admin.updateQuestion(m.id, {
              question: m.question,
              answer: m.answer,
              code: m.code || null,
              language: m.language || null,
              deep_dive: m.deepDive || null,
            });
            if (error) { this.saveError.set(error.message); return; }
            // Service updates the persisted row atomically from the write response.
            if (sameModel(this.model(), m) || sameModel(this.model(), this.persisted())) this.model.set(this.persisted());
            this.savedFlash.set(true);
            if (this.saveTimer !== undefined) clearTimeout(this.saveTimer);
            this.saveTimer = setTimeout(() => this.savedFlash.set(false), 3000);
          }
        } finally {
          this.saving.set(false);
        }
      },
    });
  }

  private nextSortOrder(): number {
    return this.admin.questions()
      .filter(q => q.section_id === this.newSectionId())
      .reduce((max, q) => Math.max(max, q.sort_order), -1) + 1;
  }

  async onAiAction(field: 'answer' | 'deepDive', action: string): Promise<void> {
    if (!this.ai.available() || this.aiLoading() || this.saving() || !this.editable()) return;
    this.clearAiState();
    const request = ++this.aiRequest;
    const source = { route: this.routeKey(), model: {...this.model()} };
    this.aiLoading.set(true);
    const current = field === 'answer' ? (action === 'code' ? source.model.code : source.model.answer) : source.model.deepDive;
    try {
      const result = field === 'answer'
        ? await this.ai.actAnswer(action as AnswerAction, current, source.model.question, source.model.language || 'typescript')
        : await this.ai.actDeepDive(action as DeepDiveAction, current);
      if (request !== this.aiRequest || source.route !== this.routeKey()) return;
      if (!sameModel(source.model, this.model())) {
        this.aiError.set('The question changed while AI was working. Generate a new suggestion.');
        return;
      }
      if ('error' in result) { this.aiError.set(result.error.message); return; }
      this.suggestionSource = source;
      this.aiSuggestion.set(result.suggestion);
      this.aiField.set(field);
    } catch {
      if (request === this.aiRequest) this.aiError.set('AI unavailable. Please retry.');
    } finally {
      if (request === this.aiRequest) this.aiLoading.set(false);
    }
  }

  acceptAiSuggestion(): void {
    const s = this.aiSuggestion();
    const field = this.aiField();
    const source = this.suggestionSource;
    if (!s || !field || this.saving()) return;
    if (!source || source.route !== this.routeKey() || !sameModel(source.model, this.model())) {
      this.clearAiState();
      this.aiError.set('The question changed after the suggestion was generated. Generate it again.');
      return;
    }
    if (s.action === 'code') this.model.update(m => ({ ...m, code: s.result }));
    else if (field === 'answer') this.model.update(m => ({ ...m, answer: s.result }));
    else this.model.update(m => ({ ...m, deepDive: s.result }));
    this.clearAiState();
  }

  clearAiState(): void {
    this.aiRequest++;
    this.suggestionSource = null;
    this.aiLoading.set(false);
    this.aiSuggestion.set(null);
    this.aiError.set(null);
    this.aiField.set(null);
  }
}
