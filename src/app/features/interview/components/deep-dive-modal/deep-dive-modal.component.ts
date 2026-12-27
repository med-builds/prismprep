import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MaterialDialogDirective } from '@shared/directives/material-dialog.directive';
import { Component, input, output, signal, computed, viewChild, ElementRef } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { DeepDiveContentComponent } from './deep-dive-content.component';

@Component({
  selector: 'app-deep-dive-modal',
  imports: [LucideDynamicIcon, DeepDiveContentComponent, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MaterialDialogDirective],
  template: `
    <ng-template [appMaterialDialog]="{ width: '800px', ariaLabelledBy: 'deep-dive-title', role: 'dialog', autoFocus: 'first-tabbable' }" (appDialogDismissed)="dismissed.emit()">
      <div mat-dialog-content class="dialog-content" tabindex="-1" (keydown)="onKeydown($event)">
      <header class="reading-header">
        <div class="reading-heading">
          <div class="min-w-0 flex-1">
            <p class="reading-meta">Deep Dive · {{ readingTime() }} min de lecture</p>
            <h2 id="deep-dive-title">{{ question() }}</h2>
          </div>
          <button matIconButton type="button" (click)="toggleSearch()"
            [attr.aria-expanded]="showSearch()" [attr.aria-label]="showSearch() ? 'Fermer la recherche' : 'Rechercher'">
            <svg lucideIcon="search" class="w-5 h-5" aria-hidden="true" />
          </button>
          <button matIconButton type="button" (click)="dismissed.emit()" aria-label="Fermer">
            <svg lucideIcon="x" class="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        @if (showSearch()) {
          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="reading-search prism-search">
            <mat-label>Rechercher dans le contenu</mat-label>
            <input matInput #searchInput type="search" aria-label="Rechercher dans le contenu"
              [value]="searchQuery()" (input)="searchQuery.set($any($event.target).value)"
              (keydown.escape)="clearSearch(); $event.stopPropagation()" />
            <button matIconButton matSuffix type="button" (click)="clearSearch()" aria-label="Effacer">
              <svg lucideIcon="x" class="w-4 h-4" aria-hidden="true" />
            </button>
          </mat-form-field>
          @if (searchQuery().trim()) {
            <p class="reading-meta" role="status">{{ searchResults() }} occurrence{{ searchResults() > 1 ? 's' : '' }}</p>
          }
        }
      </header>

      <!-- Scrollable content -->
      <div class="reading-content">
        <app-deep-dive-content
          [content]="deepDive()"
          [searchQuery]="searchQuery()"
        ></app-deep-dive-content>
      </div>
      </div>
    </ng-template>
  `,
  styles: `
    .dialog-content { padding: 0; }
    .reading-header { position: sticky; top: 0; z-index: 2; background: var(--mat-sys-surface-container-high); padding: 16px; border-bottom: 1px solid var(--mat-sys-outline-variant); }
    .reading-heading { display: flex; align-items: flex-start; gap: 4px; }
    h2 { font: var(--mat-sys-title-large); font-weight: 600; color: var(--mat-sys-on-surface); overflow-wrap: anywhere; }
    .reading-meta { color: var(--mat-sys-on-surface-variant); font: var(--mat-sys-label-medium); margin-block: 4px; }
    .reading-search { display: block; width: 100%; margin-top: 12px; }
    .reading-content { padding: 20px; overflow-wrap: anywhere; }

  `,
})
export class DeepDiveModalComponent {
  question = input.required<string>();
  deepDive = input.required<string>();
  readonly dismissed = output<void>();

  readonly searchQuery = signal('');
  readonly showSearch = signal(false);


  readonly readingTime = computed(() => {
    const words = this.deepDive().split(/\s+/).length;
    return Math.ceil(words / 200);
  });

  readonly searchResults = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return 0;
    const body = this.deepDive().toLowerCase();
    let count = 0;
    let pos = 0;
    while ((pos = body.indexOf(q, pos)) !== -1) {
      count++;
      pos += q.length;
    }
    return count;
  });

  private searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  toggleSearch(): void {
    if (this.showSearch()) this.clearSearch();
    else this.focusSearch();
  }

  private focusSearch(): void {
    this.showSearch.set(true);
    setTimeout(() => this.searchInputRef()?.nativeElement.focus(), 0);
  }

  onKeydown(e: KeyboardEvent): void {
    const editing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
    if ((!editing && e.key === '/') || (e.key === 'f' && (e.metaKey || e.ctrlKey))) {
      e.preventDefault();
      this.focusSearch();
    }
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.showSearch.set(false);
  }
}