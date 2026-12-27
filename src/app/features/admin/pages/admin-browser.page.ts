import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
  ElementRef,
  TemplateRef,
  afterNextRender,
  Injector,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CdkDropList, CdkDrag, CdkDragHandle, type CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AdminContentService, type CategoryRow, type SectionRow, type QuestionRow } from '../data/admin-content.service';
import { CategoryFormDialogComponent } from '../components/category-form-dialog.component';
import { SectionFormDialogComponent } from '../components/section-form-dialog.component';
import { DeleteConfirmDialogComponent } from '../components/delete-confirm-dialog.component';

interface SectionNode {
  row: SectionRow;
  questions: QuestionRow[];
}

interface CategoryNode {
  row: CategoryRow;
  sections: SectionNode[];
}

@Component({
  selector: 'app-admin-browser',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  host: {
    '(window:keydown)': 'onGlobalKeydown($event)',
  },
  templateUrl: './admin-browser.page.html',
  styleUrl: './admin-browser.page.css',
})
export class AdminBrowserPage {
  readonly admin = inject(AdminContentService);
  private readonly dialog = inject(MatDialog);
  private readonly injector = inject(Injector);

  // ─── Search ───────────────────────────────────────────────────────────────
  readonly searchQuery = signal('');
  readonly searchActive = computed(() => this.searchQuery().trim().length > 0);
  readonly totalQuestionCount = computed(() => this.admin.questions().length);

  readonly filteredQuestionCount = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.totalQuestionCount();
    return this.filteredTree().reduce(
      (sum, cat) => sum + cat.sections.reduce((s2, sec) => s2 + sec.questions.length, 0),
      0,
    );
  });

  readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  readonly inlineSection = viewChild<ElementRef<HTMLInputElement>>('inlineSection');
  readonly inlineQuestion = viewChild<ElementRef<HTMLInputElement>>('inlineQuestion');
  readonly shortcutsDialogTpl = viewChild<TemplateRef<unknown>>('shortcutsDialog');

  readonly reorderingDisabled = computed(() => this.searchActive() || this.admin.reordering());
  readonly savingInline = signal(false);

  // ─── Inline edit ─────────────────────────────────────────────────────────
  readonly editingSectionId = signal<string | null>(null);
  readonly editingSectionTitle = signal('');
  readonly editingQuestionId = signal<string | null>(null);
  readonly editingQuestionText = signal('');

  // ─── Tree ─────────────────────────────────────────────────────────────────
  private readonly tree = computed<CategoryNode[]>(() => {
    const sectionMap = new Map<string, SectionNode[]>();
    const questionMap = new Map<string, QuestionRow[]>();
    for (const question of this.admin.questions()) {
      const siblings = questionMap.get(question.section_id) ?? [];
      siblings.push(question);
      questionMap.set(question.section_id, siblings);
    }
    for (const section of this.admin.sections()) {
      const siblings = sectionMap.get(section.category_id) ?? [];
      siblings.push({ row: section, questions: questionMap.get(section.id) ?? [] });
      sectionMap.set(section.category_id, siblings);
    }
    return this.admin.categories().map(row => ({ row, sections: sectionMap.get(row.id) ?? [] }));
  });

  readonly filteredTree = computed<CategoryNode[]>(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.tree();
    return this.tree()
      .map(cat => ({
        row: cat.row,
        sections: cat.sections
          .map(sec => ({
            row: sec.row,
            questions: sec.questions.filter(
              qq => qq.question.toLowerCase().includes(q) || qq.id.toLowerCase().includes(q),
            ),
          }))
          .filter(sec => sec.questions.length > 0 || sec.row.title.toLowerCase().includes(q)),
      }))
      .filter(cat => cat.sections.length > 0 || cat.row.title.toLowerCase().includes(q));
  });

  constructor() {
    if (!this.admin.loaded()) this.admin.load();
  }

  focusSearch(): void {
    this.searchInputRef()?.nativeElement.focus();
  }

  openShortcutsHelp(): void {
    const tpl = this.shortcutsDialogTpl();
    if (!tpl) return;
    this.dialog.open(tpl, {
      width: '360px',
      maxWidth: '94vw',
      panelClass: 'prism-dialog-panel',
    });
  }

  onGlobalKeydown(e: KeyboardEvent): void {
    if (e.defaultPrevented) return;
    const target = e.target;
    if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;

    if (
      this.dialog.openDialogs.length > 0 ||
      this.editingSectionId() !== null ||
      this.editingQuestionId() !== null
    ) {
      return;
    }

    if (e.key === '/' || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) {
      e.preventDefault();
      this.focusSearch();
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      this.openNewCategory();
    }
  }

  // ─── Expand/collapse ──────────────────────────────────────────────────────
  isCategoryExpanded(id: string): boolean {
    return this.searchActive() || this.admin.expandedCategories().has(id);
  }

  isSectionExpanded(id: string): boolean {
    return this.searchActive() || this.admin.expandedSections().has(id);
  }

  toggleCategory(id: string): void {
    this.admin.toggleCategoryExpanded(id);
  }

  toggleSection(id: string): void {
    this.admin.toggleSectionExpanded(id);
  }

  // ─── Category dialog ────────────────────────────────────────────────────────
  openNewCategory(): void {
    this.dialog.open(CategoryFormDialogComponent, {
      width: '480px',
      maxWidth: '94vw',
      panelClass: 'prism-dialog-panel',
      data: { category: null },
    });
  }

  openEditCategory(row: CategoryRow): void {
    this.dialog.open(CategoryFormDialogComponent, {
      width: '480px',
      maxWidth: '94vw',
      panelClass: 'prism-dialog-panel',
      data: { category: row },
    });
  }

  // ─── Section dialog ────────────────────────────────────────────────────────
  openNewSection(categoryId: string): void {
    this.dialog.open(SectionFormDialogComponent, {
      width: '440px',
      maxWidth: '94vw',
      panelClass: 'prism-dialog-panel',
      data: { section: null, categoryId },
    });
  }

  openEditSection(row: SectionRow): void {
    this.dialog.open(SectionFormDialogComponent, {
      width: '440px',
      maxWidth: '94vw',
      panelClass: 'prism-dialog-panel',
      data: { section: row, categoryId: row.category_id },
    });
  }

  // ─── Inline section edit ──────────────────────────────────────────────────
  startEditSection(row: SectionRow): void {
    this.editingSectionId.set(row.id);
    this.editingSectionTitle.set(row.title);
    afterNextRender(() => this.inlineSection()?.nativeElement.focus(), { injector: this.injector });
  }

  async saveInlineSection(): Promise<void> {
    const id = this.editingSectionId();
    const title = this.editingSectionTitle().trim();
    if (!id || !title || this.savingInline()) return;
    this.savingInline.set(true);
    try {
      const error = await this.admin.updateSection(id, { title });
      if (!error && this.editingSectionId() === id && this.editingSectionTitle().trim() === title) {
        this.editingSectionId.set(null);
      }
    } finally {
      this.savingInline.set(false);
    }
  }

  cancelInlineSection(): void {
    this.editingSectionId.set(null);
  }

  // ─── Inline question edit ─────────────────────────────────────────────────
  startEditQuestion(row: QuestionRow): void {
    this.editingQuestionId.set(row.id);
    this.editingQuestionText.set(row.question);
    afterNextRender(() => this.inlineQuestion()?.nativeElement.focus(), { injector: this.injector });
  }

  async saveInlineQuestion(): Promise<void> {
    const id = this.editingQuestionId();
    const question = this.editingQuestionText().trim();
    if (!id || !question || this.savingInline()) return;
    this.savingInline.set(true);
    try {
      const error = await this.admin.updateQuestion(id, { question });
      if (!error && this.editingQuestionId() === id && this.editingQuestionText().trim() === question) {
        this.editingQuestionId.set(null);
      }
    } finally {
      this.savingInline.set(false);
    }
  }

  cancelInlineQuestion(): void {
    this.editingQuestionId.set(null);
  }

  // ─── Delete ───────────────────────────────────────────────────────────────
  requestDeleteCategory(row: CategoryRow): void {
    this.dialog.open(DeleteConfirmDialogComponent, {
      width: '440px',
      maxWidth: '94vw',
      panelClass: 'prism-dialog-panel',
      role: 'alertdialog',
      data: { kind: 'category', id: row.id, label: row.title },
    });
  }

  requestDeleteSection(row: SectionRow): void {
    this.dialog.open(DeleteConfirmDialogComponent, {
      width: '440px',
      maxWidth: '94vw',
      panelClass: 'prism-dialog-panel',
      role: 'alertdialog',
      data: { kind: 'section', id: row.id, label: row.title },
    });
  }

  requestDeleteQuestion(row: QuestionRow): void {
    this.dialog.open(DeleteConfirmDialogComponent, {
      width: '440px',
      maxWidth: '94vw',
      panelClass: 'prism-dialog-panel',
      role: 'alertdialog',
      data: { kind: 'question', id: row.id, label: row.question },
    });
  }

  // ─── Reorder ──────────────────────────────────────────────────────────────
  // Disable movement while filtering: filtered indexes are not full sibling indexes.
  moveCategory(id: string, direction: -1 | 1): void {
    this.move('categories', null, this.admin.categories().map(c => c.id), id, direction);
  }

  onCategoryDropped(event: CdkDragDrop<CategoryNode[]>): void {
    this.drop('categories', null, this.admin.categories().map(c => c.id), event.previousIndex, event.currentIndex);
  }

  moveSection(categoryId: string, id: string, direction: -1 | 1): void {
    this.move('sections', categoryId, this.admin.sections().filter(s => s.category_id === categoryId).map(s => s.id), id, direction);
  }

  onSectionDropped(categoryId: string, event: CdkDragDrop<SectionNode[]>): void {
    this.drop('sections', categoryId, this.admin.sections().filter(s => s.category_id === categoryId).map(s => s.id), event.previousIndex, event.currentIndex);
  }

  moveQuestion(sectionId: string, id: string, direction: -1 | 1): void {
    this.move('questions', sectionId, this.admin.questions().filter(q => q.section_id === sectionId).map(q => q.id), id, direction);
  }

  onQuestionDropped(sectionId: string, event: CdkDragDrop<QuestionRow[]>): void {
    this.drop('questions', sectionId, this.admin.questions().filter(q => q.section_id === sectionId).map(q => q.id), event.previousIndex, event.currentIndex);
  }

  private move(table: 'categories' | 'sections' | 'questions', parent: string | null, ids: string[], id: string, direction: -1 | 1): void {
    this.drop(table, parent, ids, ids.indexOf(id), ids.indexOf(id) + direction);
  }

  private drop(table: 'categories' | 'sections' | 'questions', parent: string | null, ids: string[], from: number, to: number): void {
    if (this.reorderingDisabled() || from === to || from < 0 || to < 0 || from >= ids.length || to >= ids.length) return;
    const next = [...ids];
    moveItemInArray(next, from, to);
    void this.admin.reorder(table, parent, ids, next);
  }
}
