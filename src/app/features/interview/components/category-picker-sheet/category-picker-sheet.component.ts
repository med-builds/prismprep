import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRippleModule } from '@angular/material/core';
import { LocaleService } from '@core/services/locale.service';
import { categoryIcon } from '../../data/category-icon';
import { Interview } from '../../state/interview';

@Component({
  selector: 'app-category-picker-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatButtonModule, MatIconModule, MatRippleModule],
  template: `
    <div class="sheet-shell">
      <div class="sheet-handle" aria-hidden="true"></div>

      <div class="sheet-header">
        <h2 class="sheet-title">{{ i18n.t('nav.categories') }}</h2>
        <button matIconButton type="button" (click)="close()" [attr.aria-label]="i18n.t('sheet.closeCategories')">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="sheet-search">
        <mat-icon aria-hidden="true">search</mat-icon>
        <input
          type="search"
          class="sheet-search-input"
          [placeholder]="i18n.t('sheet.filterPlaceholder', { count: totalCategories() })"
          [attr.aria-label]="i18n.t('sheet.filterAria')"
          [value]="filter()"
          (input)="filter.set($any($event.target).value)"
        />
        @if (filter()) {
          <button matIconButton type="button" class="clear-btn" (click)="filter.set('')" [attr.aria-label]="i18n.t('sheet.clearFilter')">
            <mat-icon>close</mat-icon>
          </button>
        }
      </div>

      <div class="sheet-list" role="listbox" [attr.aria-label]="i18n.t('sheet.chooseCategory')">
        @if (filteredPinned().length > 0) {
          <p class="group-label">{{ i18n.t('nav.myStack') }}</p>
          @for (cat of filteredPinned(); track cat.id) {
            <div class="cat-row" [class.cat-row--active]="svc.activeCategory() === cat.id">
              <a
                [routerLink]="i18n.categoryLink(cat.id)"
                matRipple
                role="option"
                class="cat-select-btn"
                [attr.aria-selected]="svc.activeCategory() === cat.id"
                (click)="onSelect($event, cat.id)"
              >
                <mat-icon class="category-symbol" [class.icon-filled]="svc.activeCategory() === cat.id" aria-hidden="true">{{ categoryIcon(cat.id) }}</mat-icon>
                <span class="cat-name">{{ cat.title }}</span>
                <span class="cat-count">
                  {{ svc.categoryStats()[cat.id]?.viewed ?? 0 }}/{{ svc.categoryStats()[cat.id]?.total ?? 0 }}
                </span>
              </a>
              <button
                matIconButton
                type="button"
                class="pin-btn pin-btn--active"
                (click)="togglePin(cat.id, $event)"
                [attr.aria-label]="i18n.t('nav.unpinCategory', { title: cat.title })"
              >
                <mat-icon class="icon-filled">push_pin</mat-icon>
              </button>
            </div>
          }
        }

        @if (filteredOther().length > 0) {
          @if (filteredPinned().length > 0) {
            <p class="group-label">{{ i18n.t('nav.allCategories') }}</p>
          }
          @for (cat of filteredOther(); track cat.id) {
            <div class="cat-row" [class.cat-row--active]="svc.activeCategory() === cat.id">
              <a
                [routerLink]="i18n.categoryLink(cat.id)"
                matRipple
                role="option"
                class="cat-select-btn"
                [attr.aria-selected]="svc.activeCategory() === cat.id"
                (click)="onSelect($event, cat.id)"
              >
                <mat-icon class="category-symbol" [class.icon-filled]="svc.activeCategory() === cat.id" aria-hidden="true">{{ categoryIcon(cat.id) }}</mat-icon>
                <span class="cat-name">{{ cat.title }}</span>
                <span class="cat-count">
                  {{ svc.categoryStats()[cat.id]?.viewed ?? 0 }}/{{ svc.categoryStats()[cat.id]?.total ?? 0 }}
                </span>
              </a>
              <button
                matIconButton
                type="button"
                class="pin-btn"
                (click)="togglePin(cat.id, $event)"
                [attr.aria-label]="i18n.t('nav.pinCategory', { title: cat.title })"
              >
                <mat-icon>push_pin</mat-icon>
              </button>
            </div>
          }
        }

        @if (filteredPinned().length === 0 && filteredOther().length === 0) {
          <p class="empty-msg">{{ i18n.t('sheet.noMatch', { filter: filter() }) }}</p>
        }
      </div>
    </div>
  `,
  styles: `
    .sheet-shell {
      display: flex;
      flex-direction: column;
      max-height: 78vh;
      padding: 0.5rem 0.25rem 1rem;
      background: var(--mat-sys-surface-container-low);
      color: var(--mat-sys-on-surface);
    }

    .sheet-handle {
      width: 36px;
      height: 4px;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-outline-variant);
      margin: 0 auto 0.5rem;
    }

    .sheet-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0.25rem 0.5rem 0.75rem;
    }

    .sheet-title {
      margin: 0;
      font-family: var(--prism-font-display);
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--mat-sys-on-surface);
    }

    .sheet-search {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      height: 44px;
      padding: 0 0.5rem 0 0.875rem;
      margin: 0 0.5rem 0.75rem;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-surface-container-high);
      color: var(--mat-sys-on-surface-variant);
    }

    .sheet-search-input {
      flex: 1;
      min-width: 0;
      border: none;
      background: transparent;
      color: var(--mat-sys-on-surface);
      font: var(--mat-sys-body-medium);
      outline: none;
    }

    .clear-btn {
      width: 32px !important;
      height: 32px !important;
      padding: 4px !important;
    }

    .sheet-list {
      overflow-y: auto;
      padding: 0 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .group-label {
      margin: 0.5rem 0 0.25rem 0.5rem;
      font: var(--mat-sys-label-medium);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--mat-sys-on-surface-variant);
    }

    .cat-row {
      display: flex;
      align-items: center;
      border-radius: var(--mat-sys-corner-full);
      transition:
        background-color 180ms var(--prism-motion-standard),
        border-radius 240ms var(--prism-motion-spring-fast);
    }

    .cat-row--active {
      background: var(--mat-sys-primary-container);
      border-radius: var(--mat-sys-corner-medium);
    }

    .cat-select-btn {
      flex: 1;
      min-width: 0;
      min-height: 44px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.375rem 0.5rem 0.375rem 0.75rem;
      border: none;
      background: transparent;
      color: inherit;
      text-align: left;
      text-decoration: none;
      box-sizing: border-box;
      cursor: pointer;
      border-radius: inherit;
    }

    .cat-name {
      font: var(--mat-sys-label-large);
      color: var(--mat-sys-on-surface);
      flex: 1;
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .cat-row--active .cat-name {
      color: var(--mat-sys-on-primary-container);
      font-weight: 700;
    }

    .cat-count {
      font: var(--mat-sys-label-small);
      font-variant-numeric: tabular-nums;
      color: var(--mat-sys-on-surface-variant);
      flex-shrink: 0;
    }

    .cat-row--active .cat-count {
      color: var(--mat-sys-on-primary-container);
    }

    .pin-btn {
      color: var(--mat-sys-on-surface-variant);
      flex-shrink: 0;
    }

    .pin-btn--active {
      color: var(--mat-sys-primary);
    }

    .empty-msg {
      margin: 1.5rem 0;
      text-align: center;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class CategoryPickerSheetComponent {
  protected readonly categoryIcon = categoryIcon;
  protected readonly i18n = inject(LocaleService);
  readonly svc = inject(Interview);
  private readonly sheetRef = inject(MatBottomSheetRef<CategoryPickerSheetComponent, string>);

  readonly filter = signal('');

  readonly totalCategories = computed(
    () => this.svc.pinnedCategories().length + this.svc.otherCategories().length
  );

  readonly filteredPinned = computed(() => {
    const q = this.filter().trim().toLowerCase();
    const list = this.svc.pinnedCategories();
    return q ? list.filter(c => c.title.toLowerCase().includes(q)) : list;
  });

  readonly filteredOther = computed(() => {
    const q = this.filter().trim().toLowerCase();
    const list = this.svc.otherCategories();
    return q ? list.filter(c => c.title.toLowerCase().includes(q)) : list;
  });

  onSelect(event: MouseEvent, categoryId: string): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      this.sheetRef.dismiss();
      return;
    }
    event.preventDefault();
    this.sheetRef.dismiss(categoryId);
  }

  togglePin(categoryId: string, event: Event): void {
    event.stopPropagation();
    this.svc.togglePinnedCategory(categoryId);
  }

  close(): void {
    this.sheetRef.dismiss();
  }
}
