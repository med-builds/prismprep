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
      <!-- Sticky header bar -->
      <div class="flex items-center gap-3 px-4 py-2" style="border-bottom: 1px solid var(--color-border-subtle)">
        <!-- Left: graduation icon + question + reading time -->
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <div
            class="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
            style="background: var(--color-accent-soft); color: var(--color-accent)"
          >
            <svg lucideIcon="graduation-cap" class="w-3 h-3" />
          </div>
          <div class="min-w-0">
            <p id="deep-dive-title" class="text-xs font-semibold truncate" style="color: var(--color-text-primary)">{{ question() }}</p>
            <p class="text-xs" style="color: var(--color-text-muted)">{{ readingTime() }} min de lecture</p>
          </div>
        </div>

        <!-- Right: action buttons -->
        <div class="flex items-center gap-1">
          <!-- Search toggle -->
          <button matIconButton
            type="button"
            (click)="showSearch.set(!showSearch()); searchQuery.set('')"
            [attr.aria-label]="showSearch() ? 'Fermer la recherche' : 'Rechercher'"
          >
            <svg lucideIcon="search" class="w-3.5 h-3.5" />
          </button>

          <!-- Close button -->
          <button matIconButton
            type="button"
            (click)="dismissed.emit()"
            aria-label="Fermer"
          >
            <svg lucideIcon="x" class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <!-- Search bar -->
      @if (showSearch()) {
        <div class="flex items-center gap-2 px-4 py-2" style="border-bottom: 1px solid var(--color-border-subtle)">
          <svg lucideIcon="search" class="w-3.5 h-3.5 shrink-0" style="color: var(--color-text-muted)" />
          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="flex-1"><mat-label>Rechercher</mat-label><input matInput
            #searchInput
            type="text"
            
            placeholder="Rechercher dans le contenu..." aria-label="Rechercher dans le contenu"
            [value]="searchQuery()"
            (input)="searchQuery.set($any($event.target).value)"
            (keydown.escape)="clearSearch(); $event.stopPropagation()"
          /></mat-form-field>
          @if (searchQuery().trim()) {
            <span class="text-xs" style="color: var(--color-text-muted)">{{ searchResults() }} occurrence{{ searchResults() > 1 ? 's' : '' }}</span>
            <button matIconButton
              type="button"
              (click)="clearSearch()"
              aria-label="Effacer"
            >
              <svg lucideIcon="x" class="w-3 h-3" />
            </button>
          }
        </div>
      }

      <!-- Scrollable content -->
      <div #contentBody class="flex-1 overflow-y-auto p-6">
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

  onKeydown(e: KeyboardEvent): void {
    if (e.key === '/' || (e.key === 'f' && (e.metaKey || e.ctrlKey))) {
      e.preventDefault();
      this.showSearch.set(true);
      setTimeout(() => this.searchInputRef()?.nativeElement.focus(), 0);
    }
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.showSearch.set(false);
  }
}