import { MatButtonModule } from '@angular/material/button';
import { Component, computed, input, output } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

export interface AiToolbarAction {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-ai-toolbar',
  imports: [MatButtonModule, LucideDynamicIcon],
  template: `
    <div class="ai-toolbar" role="toolbar" [attr.aria-label]="'AI actions for ' + field()">
      @for (action of actions(); track action.id) {
        <button
          matButton="text" type="button"
          class="toolbar-btn"
          [disabled]="loading() || disabled()"
          (click)="actionSelected.emit(action.id)"
          [attr.aria-label]="action.label + ' ' + field()"
        >
          <svg matButtonIcon [lucideIcon]="action.icon" class="btn-icon" aria-hidden="true" />
          <span class="btn-label">{{ action.label }}</span>
        </button>
      }
    </div>
  `,
  styles: `
    .ai-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; }
    .btn-icon { width: 0.875rem; height: 0.875rem; flex-shrink: 0; }
    .btn-label { line-height: 1; }
  `,
})
export class AiToolbarComponent {
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly field = input.required<'answer' | 'deepDive'>();
  readonly actionSelected = output<string>();

  private readonly allActions: AiToolbarAction[] = [
    { id: 'review', label: 'Review', icon: 'sparkles' },
    { id: 'format', label: 'Format', icon: 'align-left' },
    { id: 'rewrite', label: 'Rewrite', icon: 'refresh-cw' },
    { id: 'expand', label: 'Expand', icon: 'plus' },
    { id: 'code', label: 'Code', icon: 'code' },
  ];
  readonly actions = computed(() => this.field() === 'deepDive'
    ? this.allActions.filter(action => action.id !== 'code')
    : this.allActions);
}