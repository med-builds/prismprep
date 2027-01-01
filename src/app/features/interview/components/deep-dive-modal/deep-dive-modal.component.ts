import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DeepDiveLink, DeepDivePaneComponent } from '../deep-dive-pane/deep-dive-pane.component';

export interface DeepDiveDialogData {
  question: string;
  deepDive: string;
  deepDiveHref?: string;
  isFrenchFallback?: boolean;
  category?: DeepDiveLink | null;
  prevQuestion?: DeepDiveLink | null;
  nextQuestion?: DeepDiveLink | null;
  relatedQuestions?: readonly DeepDiveLink[];
}

@Component({
  selector: 'app-deep-dive-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DeepDivePaneComponent],
  template: `
    <app-deep-dive-pane
      [question]="resolvedQuestion()"
      [deepDive]="resolvedDeepDive()"
      [deepDiveHref]="dialogData?.deepDiveHref"
      [isFrenchFallback]="dialogData?.isFrenchFallback ?? false"
      [category]="dialogData?.category ?? null"
      [prevQuestion]="dialogData?.prevQuestion ?? null"
      [nextQuestion]="dialogData?.nextQuestion ?? null"
      [relatedQuestions]="dialogData?.relatedQuestions ?? []"
      (closed)="close()"
    />
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
      min-height: 0;
    }
  `,
})
export class DeepDiveModalComponent {
  private readonly dialogRef = inject(MatDialogRef<DeepDiveModalComponent>, { optional: true });
  readonly dialogData = inject<DeepDiveDialogData | null>(MAT_DIALOG_DATA, { optional: true });

  readonly question = input<string>('');
  readonly deepDive = input<string>('');
  readonly dismissed = output<void>();

  readonly resolvedQuestion = computed(() => this.dialogData?.question ?? this.question());
  readonly resolvedDeepDive = computed(() => this.dialogData?.deepDive ?? this.deepDive());

  close(): void {
    this.dismissed.emit();
    this.dialogRef?.close();
  }
}
