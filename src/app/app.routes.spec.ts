import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { studyMatcher } from './app.routes';

@Component({ template: '' })
class HomeStub {}

@Component({ template: '' })
class StudyStub {
  readonly categoryId = input<string>();
  readonly questionId = input<string>();
  readonly questionSlug = input<string>();
  readonly q = input<string>();
}

describe('study workspace routing', () => {
  it('routes / to home and reuses the same workspace across category, Deep Dive and search URLs', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: '', pathMatch: 'full', component: HomeStub },
            { matcher: studyMatcher, component: StudyStub },
          ],
          withComponentInputBinding(),
        ),
      ],
    });
    const harness = await RouterTestingHarness.create();
    const home = await harness.navigateByUrl('/', HomeStub);
    expect(home).toBeInstanceOf(HomeStub);
    const category = await harness.navigateByUrl('/java', StudyStub);
    expect(category.categoryId()).toBe('java');
    const deepDive = await harness.navigateByUrl('/question/java-5', StudyStub);
    expect(deepDive).toBe(category);
    expect(deepDive.categoryId()).toBeUndefined();
    expect(deepDive.questionId()).toBe('java-5');
    expect(deepDive.questionSlug()).toBeUndefined();
    const slugged = await harness.navigateByUrl('/question/java-5/garbage-collector-jvm', StudyStub);
    expect(slugged).toBe(category);
    expect(slugged.questionId()).toBe('java-5');
    expect(slugged.questionSlug()).toBe('garbage-collector-jvm');
    const returned = await harness.navigateByUrl('/java', StudyStub);
    expect(returned).toBe(category);
    expect(returned.questionId()).toBeUndefined();
    const search = await harness.navigateByUrl('/java?q=java', StudyStub);
    expect(search).toBe(category);
    expect(search.q()).toBe('java');
  });
});
