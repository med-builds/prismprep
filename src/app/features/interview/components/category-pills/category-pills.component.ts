import { Component, computed, inject, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Interview } from '../../state/interview';

@Component({
  selector: 'app-category-pills',
  imports: [MatFormFieldModule, MatInputModule],
  template: `
    <mat-form-field appearance="outline" subscriptSizing="dynamic" class="category-picker">
      <mat-label>Sujet</mat-label>
      <select matNativeControl [value]="activeCategory()" (change)="categoryChange.emit($any($event.target).value)">
        @for (cat of categories(); track cat.id) {
          <option [value]="cat.id" [selected]="activeCategory() === cat.id">{{ cat.title }} · {{ categoryTotals()[cat.id] }}</option>
        }
      </select>
    </mat-form-field>
  `,
  styles: `:host, .category-picker { display: block; width: 100%; min-width: 0; }`,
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
