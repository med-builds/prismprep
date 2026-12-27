import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface AiToolbarAction {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-ai-toolbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="ai-toolbar" role="toolbar" [attr.aria-label]="'AI actions for ' + field()">
      @for (action of actions(); track action.id) {
        <button
          matButton="outlined"
          type="button"
          class="toolbar-btn"
          [disabled]="loading() || disabled()"
          (click)="actionSelected.emit(action.id)"
          [attr.aria-label]="action.label + ' ' + field()"
        >
          <mat-icon aria-hidden="true">{{ action.icon }}</mat-icon>
          <span>{{ action.label }}</span>
        </button>
      }
    </div>
  `,
  styles: `
    .ai-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }

    .toolbar-btn {
      min-height: 36px;
    }
  `,
})
export class AiToolbarComponent {
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly field = input.required<'answer' | 'deepDive'>();
  readonly actionSelected = output<string>();

  private readonly allActions: AiToolbarAction[] = [
    { id: 'review', label: 'Review', icon: 'auto_awesome' },
    { id: 'format', label: 'Format', icon: 'format_align_left' },
    { id: 'rewrite', label: 'Rewrite', icon: 'refresh' },
    { id: 'expand', label: 'Expand', icon: 'add' },
    { id: 'code', label: 'Code', icon: 'code' },
  ];

  readonly actions = computed(() => this.field() === 'deepDive'
    ? this.allActions.filter(action => action.id !== 'code')
    : this.allActions);
}
