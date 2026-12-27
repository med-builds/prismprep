import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DeepDivePaneComponent } from '../deep-dive-pane/deep-dive-pane.component';

export interface DeepDiveDialogData {
  question: string;
  deepDive: string;
}

@Component({
  selector: 'app-deep-dive-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DeepDivePaneComponent],
  template: `
    <app-deep-dive-pane
      [question]="resolvedQuestion()"
      [deepDive]="resolvedDeepDive()"
      (closed)="close()"
    />
  `,
  styles: `
    :host {
      display: block;
      height: 85vh;
      max-height: 85vh;
    }
  `,
})
export class DeepDiveModalComponent {
  private readonly dialogRef = inject(MatDialogRef<DeepDiveModalComponent>, { optional: true });
  private readonly dialogData = inject<DeepDiveDialogData | null>(MAT_DIALOG_DATA, { optional: true });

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
