import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { InterviewCategory } from '@core/models/interview.models';
import { AuthService } from '@core/services/auth.service';
import { Haptics } from '@core/services/haptics';
import { LazyDialog } from '@core/services/lazy-dialog.service';
import { SeoService } from '@core/services/seo.service';
import { ThemeService } from '@core/services/theme.service';
import { Interview, type CategoryStat } from '../state/interview';
import { HomePage } from './home.page';

const SAMPLE_CATEGORIES: InterviewCategory[] = [
  {
    id: 'java',
    title: 'Java',
    color: '#6d28d9',
    description: 'Langage et JVM',
    sections: [{ id: 's1', title: 'Base', questions: [{ id: 'q1', question: 'Q1', answer: 'A1' }] }],
  },
  {
    id: 'angular',
    title: 'Angular',
    color: '#be123c',
    description: 'Signals et composants',
    sections: [{ id: 's2', title: 'Base', questions: [{ id: 'q2', question: 'Q2', answer: 'A2' }] }],
  },
];

describe('HomePage', () => {
  const stats = signal<Record<string, CategoryStat>>({
    java: { viewed: 0, total: 36, percent: 0 },
    angular: { viewed: 0, total: 28, percent: 0 },
  });
  const activeCategory = signal<InterviewCategory>(SAMPLE_CATEGORIES[0]!);
  const interview = {
    loaded: signal(true),
    totalQuestions: signal(64),
    categoryCount: signal(2),
    categoryTree: signal(SAMPLE_CATEGORIES),
    activeCategories: signal(SAMPLE_CATEGORIES),
    categoryStats: stats,
    category: activeCategory,
    questions: { error: signal<string | null>(null), load: vi.fn() },
    toggleTheme: vi.fn(),
    setShowGuidedStudy: vi.fn(),
    finishHydration: vi.fn(),
  };
  const auth = {
    loading: signal(false),
    locale: signal(null),
    user: signal<{ email?: string } | null>(null),
    isAdmin: signal(false),
    signOut: vi.fn(),
  };
  const seo = { updatePage: vi.fn() };
  const theme = { isDark: signal(false) };
  const dialog = { get: vi.fn() };
  const haptics = {
    notePointer: vi.fn(),
    noteKeyboard: vi.fn(),
    pulseOnTouch: vi.fn().mockReturnValue(true),
    pulse: vi.fn().mockReturnValue(true),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    stats.set({
      java: { viewed: 0, total: 36, percent: 0 },
      angular: { viewed: 0, total: 28, percent: 0 },
    });
    activeCategory.set(SAMPLE_CATEGORIES[0]!);

    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        { provide: Interview, useValue: interview },
        { provide: AuthService, useValue: auth },
        { provide: Haptics, useValue: haptics },
        { provide: SeoService, useValue: seo },
        { provide: ThemeService, useValue: theme },
        { provide: LazyDialog, useValue: dialog },
      ],
    }).compileComponents();
  });

  it('renders the Material 3 hero and direct links to all catalog domains', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('h1')?.textContent).toContain('Préparez vos entretiens techniques');
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('.topic-link'));
    expect(links.map(link => link.getAttribute('href'))).toEqual(['/java', '/angular']);
    expect(el.querySelector('.hero-cta-primary')?.textContent).toContain('Commencer à étudier');
  });

  it('adapts the primary CTA to resume progress for returning learners', () => {
    stats.set({
      java: { viewed: 5, total: 36, percent: 14 },
      angular: { viewed: 0, total: 28, percent: 0 },
    });
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const cta = fixture.nativeElement.querySelector('.hero-cta-primary') as HTMLAnchorElement | null;
    expect(cta?.textContent).toContain('Reprendre · Java');
    expect(cta?.textContent).toContain('(5/36)');
    expect(cta?.getAttribute('href')).toBe('/java');
  });

  it('starts guided practice directly when clicking Parcours guidé', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    fixture.componentInstance.openGuidedPractice();
    expect(interview.setShowGuidedStudy).toHaveBeenCalledWith(true);
    expect(navigate).toHaveBeenCalledWith(['/', 'java']);
  });

  it('updates the contextual domain description on hover or focus', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('.topic-link'));

    expect(el.querySelector('.catalog-subtitle')?.textContent).toContain('Choisissez un thème');

    links[1]!.dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();
    expect(el.querySelector('.catalog-subtitle')?.textContent).toContain('Angular');
    expect(el.querySelector('.catalog-subtitle')?.textContent).toContain('Signals et composants');

    links[1]!.dispatchEvent(new Event('mouseleave'));
    fixture.detectChanges();
    expect(el.querySelector('.catalog-subtitle')?.textContent).toContain('Choisissez un thème');
  });

  it('routes directly to workspace search when submitting the M3 search bar', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    fixture.componentInstance.searchText.set('Signals');
    fixture.componentInstance.submitSearch(new Event('submit'));

    expect(navigate).toHaveBeenCalledWith(['/', 'java'], { queryParams: { q: 'Signals' } });
  });

  it('paginates 12 domains into three swipeable M3 carousel steps of 4 on mobile', () => {
    const twelveCategories: InterviewCategory[] = Array.from({ length: 12 }, (_, idx) => ({
      id: `cat-${idx + 1}`,
      title: `Domaine ${idx + 1}`,
      color: '#6d28d9',
      description: `Programme ${idx + 1}`,
      sections: [{ id: `s-${idx + 1}`, title: 'Base', questions: [{ id: `q-${idx + 1}`, question: 'Q', answer: 'A' }] }],
    }));
    interview.activeCategories.set(twelveCategories);
    interview.categoryCount.set(12);

    try {
      const fixture = TestBed.createComponent(HomePage);
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;

      expect(fixture.componentInstance.mobilePageCount()).toBe(3);
      const toggles = Array.from(el.querySelectorAll('mat-button-toggle'));
      expect(toggles.map(node => node.textContent?.trim())).toEqual(['1–4', '5–8', '9–12']);

      fixture.componentInstance.goToMobilePage(1);
      fixture.detectChanges();
      expect(fixture.componentInstance.activeMobilePage()).toBe(1);
      expect(haptics.pulseOnTouch).toHaveBeenCalledWith('tick', undefined);
    } finally {
      interview.activeCategories.set(SAMPLE_CATEGORIES);
      interview.categoryCount.set(SAMPLE_CATEGORIES.length);
    }
  });

  it('triggers subtle haptic cues on touch taps and swipe page transitions', () => {
    const twelveCategories: InterviewCategory[] = Array.from({ length: 12 }, (_, idx) => ({
      id: `cat-${idx + 1}`,
      title: `Domaine ${idx + 1}`,
      color: '#6d28d9',
      description: `Programme ${idx + 1}`,
      sections: [{ id: `s-${idx + 1}`, title: 'Base', questions: [{ id: `q-${idx + 1}`, question: 'Q', answer: 'A' }] }],
    }));
    interview.activeCategories.set(twelveCategories);
    interview.categoryCount.set(12);

    try {
      const fixture = TestBed.createComponent(HomePage);
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;

      const touchClick = Object.assign(new Event('click'), { pointerType: 'touch' });
      fixture.componentInstance.toggleTheme(touchClick);
      expect(haptics.pulseOnTouch).toHaveBeenCalledWith('tap', touchClick);
      expect(interview.toggleTheme).toHaveBeenCalledTimes(1);

      fixture.componentInstance.onPrimaryCtaClick(touchClick);
      expect(haptics.pulseOnTouch).toHaveBeenCalledWith('action', touchClick);

      fixture.componentInstance.onTopicClick(touchClick);
      expect(haptics.pulseOnTouch).toHaveBeenCalledWith('tap', touchClick);

      const deck = el.querySelector('.topic-grid') as HTMLUListElement;
      Object.defineProperty(deck, 'clientWidth', { configurable: true, value: 360 });
      Object.defineProperty(deck, 'scrollWidth', { configurable: true, value: 1020 });
      Object.defineProperty(deck, 'scrollLeft', { configurable: true, writable: true, value: 330 });

      fixture.componentInstance.onDeckPointerDown({ pointerType: 'touch' } as PointerEvent);
      fixture.componentInstance.onDeckScroll();

      expect(fixture.componentInstance.activeMobilePage()).toBe(1);
      expect(haptics.pulse).toHaveBeenCalledWith('tick');
    } finally {
      interview.activeCategories.set(SAMPLE_CATEGORIES);
      interview.categoryCount.set(SAMPLE_CATEGORIES.length);
    }
  });

  it('reveals and cycles the Question express flashcard teaser and toggles mobile header search', () => {
    stats.set({
      java: { viewed: 16, total: 36, percent: 44 },
      angular: { viewed: 0, total: 28, percent: 0 },
    });
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('.express-question')?.textContent).toContain('Q1');
    expect(el.querySelector('.hero-progress')?.textContent).toContain('16/64');
    expect(el.querySelector('.hero-progress')?.textContent).toContain('25%');

    fixture.componentInstance.toggleExpressAnswer();
    fixture.detectChanges();
    expect(el.querySelector('.express-answer')?.textContent).toContain('A1');

    fixture.componentInstance.nextExpressCard();
    fixture.detectChanges();
    expect(fixture.componentInstance.expressRevealed()).toBe(false);
    expect(el.querySelector('.express-question')?.textContent).toContain('Q2');

    fixture.componentInstance.openMobileSearch();
    fixture.detectChanges();
    expect(el.querySelector('.mobile-header-search-input')).not.toBeNull();

    fixture.componentInstance.closeMobileSearch();
    fixture.detectChanges();
    expect(el.querySelector('.mobile-header-search-input')).toBeNull();
  });
});
