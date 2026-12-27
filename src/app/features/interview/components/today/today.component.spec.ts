import { TestBed } from '@angular/core/testing';
import { providePrismIcons } from '@core/config/icons';
import { TodayComponent } from './today.component';

describe('TodayComponent', () => {
  it('shows factual reading progress and emits existing study actions', () => {
    TestBed.configureTestingModule({ providers: [providePrismIcons()] });
    const fixture = TestBed.createComponent(TodayComponent);
    fixture.componentRef.setInput('recommendation', {
      category: { id: 'java', title: 'Java', description: '', color: '', sections: [] },
      question: { id: 'q-2', question: 'Pourquoi les interfaces ?', answer: 'Answer' },
      viewed: 1, total: 3, action: 'resume',
    });
    fixture.componentRef.setInput('dailyCount', 5);
    fixture.componentRef.setInput('savedCount', 3);
    const component = fixture.componentInstance;
    const read = vi.fn();
    const daily = vi.fn();
    const simulate = vi.fn();
    const review = vi.fn();
    component.read.subscribe(read);
    component.daily.subscribe(daily);
    component.simulate.subscribe(simulate);
    component.reviewSaved.subscribe(review);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.textContent).toContain('1 / 3 réponses vues');
    expect(root.textContent).toContain('Pourquoi les interfaces ?');
    expect(root.textContent).toContain('5 questions');
    expect(root.textContent).not.toContain('Answer');
    expect(root.textContent).not.toContain('Explorer les sujets');
    const buttons = Array.from(root.querySelectorAll('button'));
    buttons.find(button => button.textContent?.includes('Reprendre'))?.click();
    buttons.find(button => button.textContent?.includes('Commencer le défi'))?.click();
    buttons.find(button => button.textContent?.includes('Simulation d’entretien'))?.click();
    expect(read).toHaveBeenCalledWith('q-2');
    expect(daily).toHaveBeenCalledOnce();
    expect(simulate).toHaveBeenCalledOnce();
    buttons.find(button => button.textContent?.includes('Réviser ma bibliothèque'))?.click();
    expect(review).toHaveBeenCalledOnce();
  });
});
