import { MatMenuHarness } from '@angular/material/menu/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { providePrismIcons } from '@core/config/icons';
import type { InterviewCategory } from '@core/models/interview.models';
import { ExplorerComponent } from './explorer.component';

const java: InterviewCategory = {
  id: 'java', title: 'Java', color: '', description: '',
  sections: [{ id: 'core', title: 'Core Java', questions: [
    { id: 'one', question: 'Qu’est-ce qu’une interface ?', answer: 'A long answer' },
    { id: 'two', question: 'Qu’est-ce que la JVM ?', answer: 'Another answer' },
  ] }],
};
const angular: InterviewCategory = { id: 'angular', title: 'Angular', color: '', description: '', sections: [] };

describe('ExplorerComponent', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([]), providePrismIcons()] });
    const fixture = TestBed.createComponent(ExplorerComponent);
    fixture.componentRef.setInput('categories', [java, angular]);
    fixture.componentRef.setInput('viewed', new Set(['one']));
    fixture.componentRef.setInput('bookmarks', new Set(['one']));
    fixture.detectChanges();
    return fixture;
  }

  it('shows real topic counts and links without rendering answers', () => {
    const fixture = render();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('h1')?.textContent).toBe('Explorer');
    const links = Array.from(root.querySelectorAll('a'));
    expect(links.find(link => link.getAttribute('href') === '/java')?.textContent).toContain('2 questions');
    expect(root.textContent).not.toContain('A long answer');
  });

  it('groups every existing topic exactly once and keeps new topics discoverable', () => {
    const fixture = render();
    const ids = ['angular','ai','architecture','behavioral','cloud','database','patterns',
      'devops','git','java','linux','methodology','microservices','oop','performance',
      'rest-api','rh','security','spring','sql','system-design','new-topic'];
    fixture.componentRef.setInput('categories', ids.map(id => ({id, title: id, color: '', description: '', sections: []})));
    fixture.detectChanges();
    const groups = fixture.componentInstance.subjectGroups();
    expect(groups.length).toBe(10);
    expect(groups.flatMap(group => group.items.map(item => item.category.id)).sort()).toEqual([...ids].sort());
    expect(groups.at(-1)?.items[0]?.category.id).toBe('new-topic');
    expect(fixture.nativeElement.querySelectorAll('.subject-family a').length).toBe(ids.length);
  });

  it('suggests the next unread question and retains continuous reading in options', async () => {
    const fixture = render();
    fixture.componentRef.setInput('category', java);
    const action = vi.fn();
    fixture.componentInstance.view.subscribe(action);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('h3')?.textContent).toBe('Core Java');
    expect(root.querySelector('[data-question-id="one"]')?.textContent).toContain('Vue');
    expect(root.querySelector('[data-question-id="two"]')?.textContent).not.toContain('Vue');
    expect(root.textContent).not.toContain('A long answer');
    expect(fixture.componentInstance.suggestedQuestion()).toEqual({ id: 'two', action: 'Reprendre' });
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);
    await menu.open();
    await menu.clickItem({ text: 'Lecture continue' });
    expect(action).toHaveBeenCalledWith('continuous');
    fixture.componentRef.setInput('selected', { category: java, question: java.sections[0]!.questions[0]! });
    fixture.detectChanges();
    expect(root.querySelector('[data-question-id="one"]')?.getAttribute('aria-current')).toBe('page');
    expect(root.querySelector('#answer-heading')?.textContent).toBe('Réponse');
  });

  it('distinguishes short queries, matching subjects and questions', () => {
    const fixture = render();
    fixture.componentRef.setInput('query', 'j');
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.textContent).toContain('au moins 2 caractères');
    fixture.componentRef.setInput('query', 'Java');
    fixture.componentRef.setInput('searchResults', [{ category: java, question: java.sections[0]!.questions[1]! }]);
    fixture.detectChanges();
    expect(root.textContent).toContain('1 question');
    expect(root.textContent).toContain('Sujets');
    expect(root.textContent).toContain('Qu’est-ce que la JVM ?');
    fixture.componentRef.setInput('query', 'nonexistent');
    fixture.componentRef.setInput('searchResults', []);
    fixture.detectChanges();
    expect(root.textContent).toContain('Aucun résultat');
  });
});
