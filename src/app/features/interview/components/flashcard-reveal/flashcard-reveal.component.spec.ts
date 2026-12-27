import { providePrismIcons } from '@core/config/icons';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FlashcardRevealComponent } from './flashcard-reveal.component';

@Component({
  imports: [FlashcardRevealComponent],
  template: `<app-flashcard-reveal [isRevealed]="false" (revealed)="reveal()"><p>Protected answer</p></app-flashcard-reveal>`,
})
class FlashcardHost {
  readonly reveal = vi.fn();
}

describe('Flashcard reveal', () => {
  it('presents one intentional Material action without showing the answer', () => {
    TestBed.configureTestingModule({ imports: [FlashcardHost], providers: [providePrismIcons()] });
    const fixture = TestBed.createComponent(FlashcardHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const buttons = host.querySelectorAll('button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0]?.textContent).toContain('Révéler la réponse');
    expect(host.textContent).not.toContain('Protected answer');
    buttons[0]?.click();
    expect(fixture.componentInstance.reveal).toHaveBeenCalledOnce();
  });
});
