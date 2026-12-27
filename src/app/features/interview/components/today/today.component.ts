import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { LucideDynamicIcon } from '@lucide/angular';
import { ProgressBarComponent } from '@shared/components/progress-bar/progress-bar.component';
import type { InterviewCategory, InterviewQuestion } from '@core/models/interview.models';
import { InlineTextPipe } from '@shared/pipes/inline-text.pipe';

interface Recommendation {
  category: InterviewCategory;
  question: InterviewQuestion;
  viewed: number;
  total: number;
  action: 'resume' | 'start' | 'review';
}

@Component({
  selector: 'app-today',
  imports: [MatButtonModule, MatListModule, LucideDynamicIcon, ProgressBarComponent, InlineTextPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './today.component.html',
  styleUrl: './today.component.css',
})
export class TodayComponent {
  readonly recommendation = input.required<Recommendation>();
  readonly dailyCount = input.required<number>();
  readonly categoryCount = input.required<number>();

  readonly read = output<string>();
  readonly daily = output<void>();
  readonly explore = output<void>();
  readonly simulate = output<void>();
  readonly practice = output<void>();
}
