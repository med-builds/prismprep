import { Component, computed, inject, signal, viewChild, ElementRef, afterNextRender, Injector } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { RouterLink } from '@angular/router';
import { CdkDropList, CdkDrag, CdkDragHandle, type CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { LucideDynamicIcon } from '@lucide/angular';
import { AdminContentService, type AdminEntityKind, type CategoryRow, type SectionRow, type QuestionRow } from '../data/admin-content.service';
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

interface DeleteTarget {
  kind: AdminEntityKind;
  id: string;
  label: string;
}

type MenuKind = 'cat' | 'sec' | 'q';

@Component({
  selector: 'app-admin-browser',
  imports: [
    RouterLink,
    A11yModule,
    LucideDynamicIcon,
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
    CategoryFormDialogComponent,
    SectionFormDialogComponent,
    DeleteConfirmDialogComponent,
  ],
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(window:keydown)': 'onGlobalKeydown($event)',
    '(window:resize)': 'closeMenu()',
    '(window:scroll)': 'closeMenu()',
  },
  templateUrl: './admin-browser.page.html',
  styleUrl: './admin-browser.page.css',
})
export class AdminBrowserPage {
  readonly admin = inject(AdminContentService);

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

  readonly searchHasQuery = computed(() => this.searchQuery().trim().length > 0);

  private readonly injector = inject(Injector);
  readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  readonly inlineSection = viewChild<ElementRef<HTMLInputElement>>('inlineSection');
  readonly inlineQuestion = viewChild<ElementRef<HTMLInputElement>>('inlineQuestion');
  readonly menuPanel = viewChild<ElementRef<HTMLElement>>('menuPanel');
  readonly reorderingDisabled = computed(() => this.searchActive() || this.admin.reordering());
  readonly savingInline = signal(false);
  private menuTrigger: HTMLButtonElement | null = null;

  focusSearch(): void {
    this.searchInputRef()?.nativeElement.focus();
  }

  // ─── Dialog state ──────────────────────────────────────────────────────────
  readonly categoryDialogOpen = signal(false);
  readonly categoryBeingEdited = signal<CategoryRow | null>(null);

  readonly sectionDialogOpen = signal(false);
  readonly sectionBeingEdited = signal<SectionRow | null>(null);
  readonly sectionDialogCategoryId = signal('');

  readonly deleteTarget = signal<DeleteTarget | null>(null);

  // ─── Inline edit ─────────────────────────────────────────────────────────
  readonly editingSectionId = signal<string | null>(null);
  readonly editingSectionTitle = signal('');
  readonly editingQuestionId = signal<string | null>(null);
  readonly editingQuestionText = signal('');

  // ─── Shortcuts help ───────────────────────────────────────────────────────
  readonly showShortcutsHelp = signal(false);

  // ─── Custom menu state ───────────────────────────────────────────────────
  // Which menu is open: { kind, id, rect }
  readonly openMenu = signal<{ kind: MenuKind; id: string; rect: DOMRect } | null>(null);

  openActionMenu(kind: MenuKind, id: string, buttonEl: HTMLButtonElement): void {
    if (this.openMenu()?.id === id && this.openMenu()?.kind === kind) {
      this.closeMenu(true);
    } else {
      this.menuTrigger = buttonEl;
      this.openMenu.set({ kind, id, rect: buttonEl.getBoundingClientRect() });
      afterNextRender(() => this.menuPanel()?.nativeElement.querySelector('button')?.focus(), { injector: this.injector });
    }
  }

  closeMenu(restoreFocus = false): void {
    this.openMenu.set(null);
    if (restoreFocus && this.menuTrigger?.isConnected) this.menuTrigger.focus();
    this.menuTrigger = null;
  }

  onDocumentClick(e: MouseEvent): void {
    const target = e.target;
    if (target instanceof Element && !target.closest('.action-menu, .menu-btn')) this.closeMenu();
  }

  onMenuKeydown(event: KeyboardEvent): void {
    const buttons = Array.from(this.menuPanel()?.nativeElement.querySelectorAll<HTMLButtonElement>('button') ?? []);
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    let next: number;
    switch (event.key) {
      case 'ArrowDown': next = (index + 1) % buttons.length; break;
      case 'ArrowUp': next = (index - 1 + buttons.length) % buttons.length; break;
      case 'Home': next = 0; break;
      case 'End': next = buttons.length - 1; break;
      case 'Escape': event.preventDefault(); this.closeMenu(true); return;
      case 'Tab': this.closeMenu(true); return;
      default: return;
    }
    event.preventDefault();
    buttons[next]?.focus();
  }

  // ─── Menu helpers ────────────────────────────────────────────────────────
  findCategory(id: string): CategoryRow | undefined {
    return this.filteredTree().find(c => c.row.id === id)?.row;
  }

  findSection(id: string): SectionRow | undefined {
    return this.filteredTree().flatMap(c => c.sections).find(s => s.row.id === id)?.row;
  }

  // ─── Menu actions ────────────────────────────────────────────────────────
  onMenuAction(action: string, cat?: CategoryRow, sec?: SectionRow): void {
    this.closeMenu(true);
    switch (action) {
      case 'add-section':    if (cat) this.openNewSection(cat.id); break;
      case 'edit-category':  if (cat) this.openEditCategory(cat); break;
      case 'delete-category': if (cat) this.requestDeleteCategory(cat); break;
      case 'rename-section': if (sec) this.startEditSection(sec); break;
      case 'delete-section': if (sec) this.requestDeleteSection(sec); break;
    }
  }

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
      siblings.push({row: section, questions: questionMap.get(section.id) ?? []});
      sectionMap.set(section.category_id, siblings);
    }
    return this.admin.categories().map(row => ({row, sections: sectionMap.get(row.id) ?? []}));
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

  onGlobalKeydown(e: KeyboardEvent): void {
    if (e.defaultPrevented) return;
    if (e.key === 'Escape' && this.openMenu()) { this.closeMenu(true); return; }
    if (e.key === 'Escape' && this.showShortcutsHelp()) { this.showShortcutsHelp.set(false); return; }
    const target = e.target;
    if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;

    if (
      this.categoryDialogOpen() ||
      this.sectionDialogOpen() ||
      this.deleteTarget() ||
      this.showShortcutsHelp() ||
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
    this.categoryBeingEdited.set(null);
    this.categoryDialogOpen.set(true);
  }

  openEditCategory(row: CategoryRow): void {
    this.categoryBeingEdited.set(row);
    this.categoryDialogOpen.set(true);
  }

  closeCategoryDialog(): void {
    this.categoryDialogOpen.set(false);
  }

  // ─── Section dialog ────────────────────────────────────────────────────────
  openNewSection(categoryId: string): void {
    this.sectionBeingEdited.set(null);
    this.sectionDialogCategoryId.set(categoryId);
    this.sectionDialogOpen.set(true);
  }

  openEditSection(row: SectionRow): void {
    this.sectionBeingEdited.set(row);
    this.sectionDialogCategoryId.set(row.category_id);
    this.sectionDialogOpen.set(true);
  }

  closeSectionDialog(): void {
    this.sectionDialogOpen.set(false);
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
      if (!error && this.editingSectionId() === id && this.editingSectionTitle().trim() === title) this.editingSectionId.set(null);
    } finally { this.savingInline.set(false); }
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
      if (!error && this.editingQuestionId() === id && this.editingQuestionText().trim() === question) this.editingQuestionId.set(null);
    } finally { this.savingInline.set(false); }
  }

  cancelInlineQuestion(): void {
    this.editingQuestionId.set(null);
  }

  // ─── Delete ───────────────────────────────────────────────────────────────
  requestDeleteCategory(row: CategoryRow): void {
    this.deleteTarget.set({ kind: 'category', id: row.id, label: row.title });
  }

  requestDeleteSection(row: SectionRow): void {
    this.deleteTarget.set({ kind: 'section', id: row.id, label: row.title });
  }

  requestDeleteQuestion(row: QuestionRow): void {
    this.deleteTarget.set({ kind: 'question', id: row.id, label: row.question });
  }

  cancelDelete(): void {
    this.deleteTarget.set(null);
  }

  confirmDelete(): void {
    this.deleteTarget.set(null);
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
