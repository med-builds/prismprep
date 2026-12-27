import { Component, computed, inject, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatInputModule } from '@angular/material/input';
import { Interview } from '../../state/interview';

@Component({
  selector: 'app-category-pills',
  imports: [MatFormFieldModule, MatButtonToggleModule, MatInputModule],
  template: `
    <mat-form-field appearance="outline" subscriptSizing="dynamic" class="category-picker">
      <mat-label>Catégorie</mat-label>
      <select matNativeControl [value]="activeCategory()" (change)="categoryChange.emit($any($event.target).value)">
        @for (cat of categories(); track cat.id) {
          <option [value]="cat.id" [selected]="activeCategory() === cat.id">{{ cat.title }} · {{ categoryTotals()[cat.id] }}</option>
        }
      </select>
    </mat-form-field>
    <nav class="category-rail" aria-label="Catégories de préparation">
      <h2>Catégories</h2>
      <mat-button-toggle-group vertical class="category-list" [value]="activeCategory()" aria-label="Catégories de préparation" (change)="categoryChange.emit($event.value)">
        @for (cat of categories(); track cat.id) {
          <mat-button-toggle [value]="cat.id"><span class="category-label">{{ cat.title }}</span><span class="category-count">{{ categoryTotals()[cat.id] }}</span></mat-button-toggle>
        }
      </mat-button-toggle-group>
    </nav>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .category-picker { display: block; width: 100%; }
    .category-rail { display: none; }
    .category-list { width: 100%; }
    .category-label { white-space: normal; overflow-wrap: anywhere; }
    .category-count { font: var(--mat-sys-label-small); margin-inline-start: 8px; }
    @media (min-width: 1024px) {
      .category-picker { display: none; }
      .category-rail {
        display: block;
        max-height: calc(100dvh - 144px);
        overflow: auto;
        padding: 12px 8px;
        border-radius: var(--mat-sys-corner-large);
        background: var(--mat-sys-surface-container-low);
      }
      h2 {
        font: var(--mat-sys-title-medium);
        color: var(--mat-sys-on-surface);
        margin: 4px 12px 8px;
      }
    }
  `,
})
export class CategoryPillsComponent {
  private readonly svc = inject(Interview);
  readonly activeCategory = input('rh');
  readonly categoryChange = output<string>();
  readonly categories = computed(() => this.svc.activeCategories());
  readonly categoryTotals = computed(() => Object.fromEntries(
    this.categories().map(cat => [cat.id, cat.sections.reduce((total, section) => total + section.questions.length, 0)]),
  ));

}
