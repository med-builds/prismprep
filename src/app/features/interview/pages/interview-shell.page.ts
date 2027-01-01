import { BreakpointObserver } from '@angular/cdk/layout';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  debounced,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  injectAsync,
  Injector,
  PLATFORM_ID,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import type { MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatTooltipModule } from '@angular/material/tooltip';
import type { AuthModalComponent } from '@core/components/auth-modal/auth-modal.component';
import type { UserPreferencesComponent } from '@core/components/user-preferences/user-preferences.component';
import { AuthService } from '@core/services/auth.service';
import { LazyDialog } from '@core/services/lazy-dialog.service';
import { LanguageSwitcherComponent } from '@core/components/language-switcher/language-switcher.component';
import { LocaleService } from '@core/services/locale.service';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import {
  SITE_BASE_URL,
  SeoService,
  buildHreflangLinks,
  categoryOgImage,
  categorySearchTitle,
  questionSearchTitle,
  answerSnippet,
  prismOrganizationSchema,
} from '@core/services/seo.service';
import { ThemeService } from '@core/services/theme.service';
import { SectionHeaderComponent } from '@shared/components/section-header/section-header.component';
import { SearchShortcutDirective } from '@shared/directives/search-shortcut.directive';
import {
  categoryRoutePath,
  homeRoutePath,
  questionPathSegments,
  questionRoutePath,
  slugifyQuestion,
} from '@shared/utils/slug';
import { buildDeepDiveNavigation, categoryEditorialIntro, relatedCategories } from '../data/category-seo';
import { Interview, type StudyFilter } from '../state/interview';
import type { DeepDiveModalComponent } from '../components/deep-dive-modal/deep-dive-modal.component';
import { DeepDivePaneComponent } from '../components/deep-dive-pane/deep-dive-pane.component';
import { InterviewAdaptiveNavComponent } from '../components/interview-adaptive-nav/interview-adaptive-nav.component';
import { InterviewDrawerContentComponent } from '../components/interview-drawer-content/interview-drawer-content.component';
import { InterviewStudyFooterComponent } from '../components/interview-study-footer/interview-study-footer.component';
import { QuestionCardComponent } from '../components/question-card/question-card.component';
import { QuestionListComponent } from '../components/question-list/question-list.component';
import { SearchResultsComponent } from '../components/search-results/search-results.component';
import { GuidedStudyComponent } from '../components/guided-study/guided-study.component';
import { StudyHeaderComponent, type StudySectionGroup } from '../components/study-header/study-header.component';

/** M3 Window Size Classes (m3.material.io/foundations): Compact <600, Medium 600-839, Expanded >=840 */
const BP_COMPACT = '(max-width: 599.98px)';
const BP_MEDIUM = '(min-width: 600px) and (max-width: 839.98px)';
const BP_EXPANDED = '(min-width: 840px)';
const BP_SIDE_PANE = '(min-width: 1120px)';

@Component({
  selector: 'app-interview-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    LanguageSwitcherComponent,
    RouterLink,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatSidenavModule,
    MatTooltipModule,
    SearchShortcutDirective,
    DeepDivePaneComponent,
    GuidedStudyComponent,
    InterviewAdaptiveNavComponent,
    InterviewDrawerContentComponent,
    InterviewStudyFooterComponent,
    QuestionCardComponent,
    QuestionListComponent,
    SearchResultsComponent,
    SectionHeaderComponent,
    StudyHeaderComponent,
  ],
  host: {
    '(window:keydown)': 'onGlobalKeydown($event)',
  },
  templateUrl: './interview-shell.page.html',
  styleUrl: './interview-shell.page.css',
})
export class InterviewShellPage {
  readonly svc = inject(Interview);
  readonly auth = inject(AuthService);
  protected readonly i18n = inject(LocaleService);
  private readonly themeService = inject(ThemeService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(LazyDialog);
  private readonly bottomSheet = injectAsync(() => import('@angular/material/bottom-sheet').then(m => m.MatBottomSheet));
  private readonly snackBar = injectAsync(() => import('@angular/material/snack-bar').then(m => m.MatSnackBar));
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  /** Route params & query param bound directly via withComponentInputBinding(). */
  readonly categoryId = input<string | undefined>(undefined);
  readonly questionId = input<string | undefined>(undefined);
  readonly questionSlug = input<string | undefined>(undefined);
  readonly q = input('', { transform: (value: string | undefined) => value ?? '' });

  readonly isDark = this.themeService.isDark;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly hydrating = inject(PRERENDER_HYDRATION);
  readonly isPrerender = computed(() => !this.browser || this.hydrating());
  readonly isMac = typeof navigator !== 'undefined' && navigator.platform.toUpperCase().includes('MAC');

  /** Single shared CDK BreakpointObserver subscription for all M3 window size classes. */
  private readonly bp = toSignal(
    inject(BreakpointObserver).observe([BP_COMPACT, BP_MEDIUM, BP_EXPANDED, BP_SIDE_PANE]),
    { initialValue: null },
  );

  readonly isCompact = computed(() =>
    !this.isPrerender() && (this.bp()?.breakpoints[BP_COMPACT] ?? (typeof window !== 'undefined' && window.innerWidth < 600)),
  );

  readonly isMedium = computed(() =>
    !this.isPrerender() && (this.bp()?.breakpoints[BP_MEDIUM] ?? (typeof window !== 'undefined' && window.innerWidth >= 600 && window.innerWidth < 840)),
  );

  readonly isExpanded = computed(() =>
    this.isPrerender() || (this.bp()?.breakpoints[BP_EXPANDED] ?? (typeof window === 'undefined' || window.innerWidth >= 840)),
  );

  /** Right Supporting Pane for side-by-side Deep Dive reading on wide desktops. */
  readonly canShowSidePane = computed(() =>
    this.isPrerender() || (this.bp()?.breakpoints[BP_SIDE_PANE] ?? (typeof window === 'undefined' || window.innerWidth >= 1120)),
  );

  private readonly navDrawer = viewChild<MatSidenav>('navDrawer');
  private readonly workspaceScroll = viewChild('workspaceScroll', { read: ElementRef });
  readonly mediumDrawerOpen = signal(false);
  readonly showScrollTop = signal(false);

  /** Linked to URL ?q= and debounced natively via Angular 22 debounced(). */
  readonly searchInputValue = linkedSignal(() => this.q());
  private readonly debouncedSearch = debounced(() => this.searchInputValue(), 150);

  private focusedCardIdx = -1;

  readonly routeQuestion = computed(() => this.svc.allQuestionsFlat().find(item => item.question.id === this.questionId()));
  private readonly routeRawQuestion = computed(() => {
    const id = this.questionId();
    if (!id) return undefined;
    for (const cat of this.svc.questions.categoryTree()) {
      for (const sec of cat.sections) {
        const match = sec.questions.find(q => q.id === id);
        if (match) return match;
      }
    }
    return undefined;
  });
  readonly deepDiveQuestion = computed(() => {
    const question = this.routeQuestion()?.question;
    return question?.deepDive || question?.deepDiveHref ? question : null;
  });
  readonly isDeepDiveFrenchFallback = computed(() => {
    const question = this.deepDiveQuestion();
    return Boolean(
      question &&
      this.i18n.isEn() &&
      !question.i18n?.en?.deepDive &&
      !question.i18n?.en?.deepDiveHref,
    );
  });
  readonly deepDiveNav = computed(() => {
    const item = this.routeQuestion();
    return item ? buildDeepDiveNavigation(item.category, item.question.id, this.i18n.locale()) : null;
  });
  readonly categoryEditorial = computed(() => {
    const cat = this.svc.category();
    const total = this.svc.categoryProgress().total;
    if (!cat.id || total === 0) return '';
    return categoryEditorialIntro(cat.id, cat.title, total, cat.sections.length, this.i18n.locale());
  });
  readonly complementaryCategories = computed(() => {
    const cat = this.svc.category();
    return cat.id ? relatedCategories(cat.id, this.svc.categoryTree(), 4) : [];
  });
  readonly showDockedDeepDive = computed(() => this.canShowSidePane() && Boolean(this.deepDiveQuestion()));
  // A reader opened from a list is an overlay, not a replacement for the list.
  readonly openedFromStudy = computed(() => Boolean(this.questionId() && this.deepDiveReturn?.id === this.questionId()));

  readonly routeMissing = computed(() => {
    if (!this.svc.loaded()) return false;
    const category = this.categoryId();
    const question = this.questionId();
    return Boolean((category && !this.svc.categoryTree().some(item => item.id === category)) ||
      (question && !this.routeQuestion()));
  });

  readonly visibleStudySections = computed(() =>
    this.svc.category().sections
      .map(section => ({ section, questions: this.svc.getStudyQuestions(section) }))
      .filter(entry => entry.questions.length > 0),
  );

  // Keep the selected section as long as it still matches the category and filter.
  readonly selectedSectionId = linkedSignal<{ categoryId: string; groups: StudySectionGroup[]; hydrating: boolean; uid: string | null; authLoading: boolean }, string>({
    source: () => ({ categoryId: this.svc.category().id, groups: this.visibleStudySections(),
      hydrating: this.hydrating(), uid: this.auth.uid, authLoading: this.auth.loading() }),
    computation: ({ categoryId, groups, hydrating, uid, authLoading }, previous) => {
      const restored = previous?.source.hydrating && !hydrating;
      const signedIn = previous?.source.authLoading && !authLoading && previous.source.uid !== uid;
      if (!restored && !signedIn && previous?.source.categoryId === categoryId &&
          ((!previous.value && previous.source.groups.length > 0) || groups.some(group => group.section.id === previous.value))) return previous.value;
      const viewed = untracked(this.svc.viewedQuestions);
      return groups.find(group => group.questions.some(q => !viewed.has(q.id)))?.section.id ?? groups[0]?.section.id ?? '';
    },
  });
  readonly readingSections = computed(() => {
    const id = this.selectedSectionId();
    return id ? this.visibleStudySections().filter(group => group.section.id === id) : this.visibleStudySections();
  });
  readonly previousSection = computed(() => {
    const groups = this.visibleStudySections();
    return groups[groups.findIndex(group => group.section.id === this.selectedSectionId()) - 1];
  });
  readonly nextSection = computed(() => {
    const groups = this.visibleStudySections();
    const index = groups.findIndex(group => group.section.id === this.selectedSectionId());
    return index >= 0 ? groups[index + 1] : undefined;
  });
  readonly resumeQuestion = computed(() => {
    const viewed = this.svc.viewedQuestions();
    for (const group of this.visibleStudySections()) {
      const question = group.questions.find(q => !viewed.has(q.id));
      if (question) return { sectionId: group.section.id, id: question.id };
    }
    return null;
  });
  readonly hasVisibleCategoryQuestions = computed(() => this.readingSections().length > 0);
  readonly todayDate = this.svc.todayDate;

  private deepDiveDialogRef: MatDialogRef<DeepDiveModalComponent> | null = null;
  private activeDeepDiveId: string | null = null;
  private deepDiveReturn: {
    id: string;
    url: string;
    scrollTop: number;
    anchor: HTMLElement | null;
    anchorTop: number;
  } | null = null;
  private openingModal: 'auth' | 'prefs' | 'sheet' | null = null;

  get mockCurrent() {
    return this.svc.mockQuestions()[this.svc.mockInterviewIdx()]!;
  }

  constructor() {
    if (this.hydrating()) afterNextRender(() => this.svc.finishHydration(this.categoryId()));
    this.destroyRef.onDestroy(() => {
      this.deepDiveDialogRef?.close();
      this.deepDiveDialogRef = null;
    });

    effect(() => {
      const category = this.categoryId();
      const question = this.routeQuestion();
      if (this.svc.loaded()) {
        untracked(() => {
          if (question) {
            // An in-place Deep Dive must not change the current study list,
            // including the all-sections view, search, favourites and practice.
            if (this.deepDiveReturn?.id === question.question.id) return;
            this.svc.setCategory(question.category.id);
            const section = question.category.sections.find(entry => entry.questions.some(q => q.id === question.question.id));
            if (section) {
              if (!this.visibleStudySections().some(group => group.questions.some(q => q.id === question.question.id))) this.svc.setStudyFilter('all');
              this.selectedSectionId.set(section.id);
            }
          }
          else if (category && !this.routeMissing()) this.svc.setCategory(category);
        });
      }
    });

    effect(() => {
      const item = this.routeQuestion();
      if (this.i18n.isEn() && item?.category.id) {
        untracked(() => this.svc.ensureEnglishCategory(item.category.id));
      }
    });

    // Normalize legacy /question/:id or stale slugs to the canonical localized URL in the browser.
    effect(() => {
      const question = this.routeQuestion();
      const currentSlug = this.questionSlug();
      const locale = this.i18n.locale();
      if (!this.browser || !question) return;
      const expectedSlug = slugifyQuestion(question.question.question, locale);
      if (expectedSlug && currentSlug !== expectedSlug) {
        untracked(() => {
          void this.router.navigate(
            questionPathSegments(question.question.id, question.question.question, locale),
            { queryParamsHandling: 'preserve', replaceUrl: true },
          );
        });
      }
    });

    effect(() => {
      const query = this.q();
      untracked(() => this.svc.setSearchQuery(query));
    });

    effect(() => {
      const settled = this.debouncedSearch.value();
      if (settled === undefined) return;
      untracked(() => {
        if (settled !== this.q()) {
          this.search(settled);
        }
      });
    });

    // On < 1120px open Deep Dive in a dialog; on >= 1120px dock it inside the right supporting pane.
    effect(() => {
      const deepDive = this.deepDiveQuestion();
      const docked = this.canShowSidePane();
      const locale = this.i18n.locale();
      const isFallback = Boolean(
        deepDive &&
        locale === 'en' &&
        !deepDive.i18n?.en?.deepDive &&
        !deepDive.i18n?.en?.deepDiveHref,
      );
      const dialogKey = deepDive ? `${deepDive.id}:${locale}:${isFallback ? 'fb' : 'loc'}` : null;
      untracked(() => {
        if (deepDive && !docked && dialogKey !== this.activeDeepDiveId) {
          void this.openDeepDiveDialog(
            deepDive.id,
            dialogKey!,
            deepDive.question,
            deepDive.deepDive ?? '',
            deepDive.deepDiveHref,
            isFallback,
          );
        } else if (!deepDive || docked) {
          this.activeDeepDiveId = null;
          this.deepDiveDialogRef?.close();
          this.deepDiveDialogRef = null;
        }
      });
    });

    effect(() => {
      const id = this.questionId();
      const docked = this.showDockedDeepDive();
      const previous = this.deepDiveReturn;
      if (!previous) return;
      if (id === previous.id) {
        if (docked) afterNextRender(() => {
          if (this.deepDiveReturn === previous) this.restoreDeepDivePosition(previous);
        }, { injector: this.injector });
      } else {
        this.deepDiveReturn = null;
        if (!id && this.router.url === previous.url) {
          afterNextRender(() => {
            this.restoreDeepDivePosition(previous);
            if (previous.anchor?.isConnected) previous.anchor.focus({ preventScroll: true });
          }, { injector: this.injector });
        }
      }
    });

    effect(() => {
      const categoryId = this.categoryId();
      const questionId = this.questionId();
      const question = this.routeQuestion();
      const missing = this.routeMissing();
      const isSearch = Boolean(this.q().trim());
      const locale = this.i18n.locale();

      if (missing) {
        const route = questionId
          ? questionRoutePath(questionId, undefined, locale)
          : categoryId
            ? categoryRoutePath(categoryId, locale)
            : homeRoutePath(locale);
        this.seo.updatePage({
          title: this.i18n.t('notFound.title'),
          description: this.i18n.t('seo.missingDesc'),
          route,
          noindex: true,
          locale,
          structuredData: null,
        });
      } else if (question) {
        const rawFrTitle = this.routeRawQuestion()?.question ?? question.question.question;
        const enQuestion = question.question.i18n?.en?.question?.trim();
        const frRoute = questionRoutePath(question.question.id, rawFrTitle, 'fr');
        const enRoute = questionRoutePath(question.question.id, enQuestion || rawFrTitle, 'en');
        const route = locale === 'en' ? enRoute : frRoute;
        const homeUrl = SITE_BASE_URL + homeRoutePath(locale);
        const categoryRoute = categoryRoutePath(question.category.id, locale);
        const plainAnswer = answerSnippet(question.question.answer);
        const pageUrl = SITE_BASE_URL + route;
        const ogImage = categoryOgImage(question.category.id);
        const sectionTitle = question.category.sections.find(section =>
          section.questions.some(entry => entry.id === question.question.id),
        )?.title;
        const combinedText = `${question.question.answer} ${question.question.deepDive ?? ''}`.trim();
        const wordCount = combinedText ? combinedText.split(/\s+/).filter(Boolean).length : undefined;
        const alternateTitle = locale === 'fr' ? enQuestion : rawFrTitle;
        const alternateUrl = SITE_BASE_URL + (locale === 'fr' ? enRoute : frRoute);
        this.seo.updatePage({
          title: questionSearchTitle(question.question.question),
          description: plainAnswer,
          route,
          kind: 'article',
          articleSection: question.category.title,
          image: ogImage,
          imageAlt: `${question.question.question} — Prism`,
          noindex: isSearch,
          locale,
          alternates: buildHreflangLinks(frRoute, enRoute),
          structuredData: {
            '@context': 'https://schema.org',
            '@graph': [
              prismOrganizationSchema(),
              {
                '@type': 'TechArticle',
                '@id': pageUrl + '#article',
                headline: question.question.question,
                ...(alternateTitle && alternateTitle !== question.question.question
                  ? { alternateName: alternateTitle }
                  : {}),
                description: plainAnswer,
                url: pageUrl,
                inLanguage: locale,
                ...(locale === 'fr'
                  ? { workTranslation: { '@type': 'TechArticle', '@id': alternateUrl + '#article', url: alternateUrl, inLanguage: 'en' } }
                  : { translationOfWork: { '@type': 'TechArticle', '@id': alternateUrl + '#article', url: alternateUrl, inLanguage: 'fr' } }),
                image: ogImage,
                articleSection: question.category.title,
                proficiencyLevel: 'Intermediate',
                learningResourceType: 'Interview Question & Deep Dive',
                about: { '@type': 'Thing', name: question.category.title },
                isPartOf: {
                  '@type': 'CollectionPage',
                  '@id': SITE_BASE_URL + categoryRoute,
                  name: this.i18n.t('seo.categoryCollectionName', { title: question.category.title }),
                },
                keywords: sectionTitle ? [question.category.title, sectionTitle] : [question.category.title],
                ...(wordCount ? { wordCount } : {}),
                author: { '@id': SITE_BASE_URL + '#organization' },
                publisher: { '@id': SITE_BASE_URL + '#organization' },
                mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: this.i18n.t('deepDive.home'), item: homeUrl },
                  { '@type': 'ListItem', position: 2, name: question.category.title, item: SITE_BASE_URL + categoryRoute },
                  { '@type': 'ListItem', position: 3, name: question.question.question, item: pageUrl },
                ],
              },
            ],
          },
        });
      } else if (questionId) {
        const frRoute = questionRoutePath(questionId, undefined, 'fr');
        const enRoute = questionRoutePath(questionId, undefined, 'en');
        this.seo.updatePage({
          title: '',
          description: this.i18n.t('seo.questionFallbackDesc'),
          route: locale === 'en' ? enRoute : frRoute,
          noindex: false,
          locale,
          alternates: buildHreflangLinks(frRoute, enRoute),
          structuredData: null,
        });
      } else if (categoryId) {
        const category = this.svc.categoryTree().find(item => item.id === categoryId);
        const frRoute = categoryRoutePath(categoryId, 'fr');
        const enRoute = categoryRoutePath(categoryId, 'en');
        const route = locale === 'en' ? enRoute : frRoute;
        const homeUrl = SITE_BASE_URL + homeRoutePath(locale);
        const catQuestions = category ? category.sections.flatMap(section => section.questions) : [];
        const pageUrl = SITE_BASE_URL + route;
        this.seo.updatePage({
          title: category ? categorySearchTitle(category.id, category.title, locale) : '',
          description: category
            ? answerSnippet(this.i18n.t('seo.categoryDesc', { count: catQuestions.length, description: category.description }))
            : '',
          route,
          image: category ? categoryOgImage(category.id) : undefined,
          imageAlt: category ? this.i18n.t('seo.categoryImageAlt', { title: category.title }) : undefined,
          noindex: isSearch,
          locale,
          alternates: buildHreflangLinks(frRoute, enRoute),
          structuredData: category ? {
            '@context': 'https://schema.org',
            '@graph': [
              prismOrganizationSchema(),
              {
                '@type': 'CollectionPage',
                '@id': pageUrl,
                name: this.i18n.t('seo.categoryCollectionName', { title: category.title }),
                description: category.description,
                url: pageUrl,
                inLanguage: locale,
                about: { '@type': 'Thing', name: category.title },
                keywords: category.sections.map(section => section.title),
                isPartOf: { '@id': homeUrl + '#website' },
                mainEntity: {
                  '@type': 'ItemList',
                  numberOfItems: catQuestions.length,
                  itemListElement: catQuestions.map((item, index) => ({
                    '@type': 'ListItem',
                    position: index + 1,
                    name: item.question,
                    url: SITE_BASE_URL + questionRoutePath(item.id, item.question, locale),
                  })),
                },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: this.i18n.t('deepDive.home'), item: homeUrl },
                  { '@type': 'ListItem', position: 2, name: category.title, item: pageUrl },
                ],
              },
            ],
          } : null,
        });
      } else {
        this.seo.updatePage({
          title: '',
          description: this.svc.loaded()
            ? this.i18n.t('seo.shellDefaultDescLoaded', { total: this.svc.totalQuestions() })
            : this.i18n.t('seo.shellDefaultDescFallback'),
          route: homeRoutePath(locale),
          noindex: isSearch,
          locale,
          alternates: buildHreflangLinks('', 'en'),
          structuredData: null,
        });
      }
    });
  }

  onWorkspaceScroll(event: Event): void {
    const el = event.target as HTMLElement | null;
    this.showScrollTop.set((el?.scrollTop ?? 0) > 360);
  }

  scrollToTop(): void {
    (this.workspaceScroll()?.nativeElement as HTMLElement | undefined)?.scrollTo({ top: 0, behavior: 'smooth' });
    this.focusedCardIdx = -1;
  }

  onGlobalKeydown(e: KeyboardEvent): void {
    const target = e.target as HTMLElement | null;
    const isTyping =
      target?.tagName === 'INPUT' ||
      target?.tagName === 'TEXTAREA' ||
      target?.isContentEditable;

    if (e.key === 'Escape') {
      if (this.showDockedDeepDive()) {
        this.closeDeepDive();
      } else if (this.searchInputValue() && !isTyping) {
        this.clearSearch();
      }
      return;
    }

    if (isTyping || e.metaKey || e.ctrlKey || e.altKey || this.dialog.hasOpenDialogs) return;

    if (e.key === 'j' || e.key === 'k') {
      const selector = this.svc.isSearching() ? '[data-search-question-id]' : 'app-question-card[data-question-id]';
      const cards = Array.from(document.querySelectorAll<HTMLElement>(selector));
      if (!cards.length) return;
      e.preventDefault();
      this.focusedCardIdx = e.key === 'j'
        ? Math.min(cards.length - 1, this.focusedCardIdx + 1)
        : Math.max(0, this.focusedCardIdx <= 0 ? 0 : this.focusedCardIdx - 1);
      const card = cards[this.focusedCardIdx];
      if (this.svc.isSearching()) card?.focus({ preventScroll: true });
      card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (e.key === 'f' && this.svc.activeDestination() === 'study') {
      e.preventDefault();
      const next = !this.svc.flashcardMode();
      this.svc.onFlashcardModeChange(next);
      this.notify(next ? this.i18n.t('toast.flashcardOn') : this.i18n.t('toast.flashcardOff'), 1800);
    }
  }

  private async openDeepDiveDialog(
    id: string,
    dialogKey: string,
    question: string,
    deepDive: string,
    deepDiveHref?: string,
    isFrenchFallback = false,
  ): Promise<void> {
    this.deepDiveDialogRef?.close();
    this.activeDeepDiveId = dialogKey;
    if (this.canShowSidePane()) return;
    const [{ DeepDiveModalComponent }, dialog] = await Promise.all([
      import('../components/deep-dive-modal/deep-dive-modal.component'),
      this.dialog.get(),
    ]);
    if (this.canShowSidePane() || this.activeDeepDiveId !== dialogKey) return;
    const nav = this.deepDiveNav();
    const ref = dialog.open(DeepDiveModalComponent, {
      width: 'var(--prism-reader-width)',
      maxWidth: '100vw',
      height: 'var(--prism-reader-height)',
      maxHeight: 'var(--prism-reader-height)',
      panelClass: ['prism-dialog-panel', 'prism-reader-panel'],
      ariaLabel: question,
      autoFocus: 'dialog',
      // In-place navigation restores the originating card with preventScroll.
      restoreFocus: !this.deepDiveReturn?.anchor,
      data: {
        question,
        deepDive,
        deepDiveHref,
        isFrenchFallback,
        category: nav?.category ?? null,
        prevQuestion: nav?.prev ?? null,
        nextQuestion: nav?.next ?? null,
        relatedQuestions: nav?.related ?? [],
      },
    });
    this.deepDiveDialogRef = ref;
    ref.afterClosed().subscribe(() => {
      if (this.deepDiveDialogRef !== ref) return;
      const wasActive = this.activeDeepDiveId === dialogKey;
      this.deepDiveDialogRef = null;
      this.activeDeepDiveId = null;
      if (wasActive && this.questionId() === id && !this.canShowSidePane()) {
        this.closeDeepDive();
      }
    });
  }

  async openCategorySheet(): Promise<void> {
    if (this.openingModal === 'sheet') return;
    this.openingModal = 'sheet';
    try {
      const [{ CategoryPickerSheetComponent }, bottomSheet] = await Promise.all([
        import('../components/category-picker-sheet/category-picker-sheet.component'),
        this.bottomSheet(),
      ]);
      const ref = bottomSheet.open(CategoryPickerSheetComponent, {
        panelClass: 'prism-sheet-panel',
      });
      ref.afterDismissed().subscribe((selectedId: string | undefined) => {
        if (selectedId) this.selectCategory(selectedId);
      });
    } finally {
      if (this.openingModal === 'sheet') this.openingModal = null;
    }
  }

  toggleMediumDrawer(): void {
    this.mediumDrawerOpen.update(v => !v);
    void this.navDrawer()?.toggle();
  }

  closeMediumDrawer(): void {
    if (this.isMedium()) {
      this.mediumDrawerOpen.set(false);
      void this.navDrawer()?.close();
    }
  }

  private scrollWorkspaceTop(): void {
    this.deepDiveReturn = null;
    (this.workspaceScroll()?.nativeElement as HTMLElement | undefined)?.scrollTo({ top: 0, behavior: 'instant' });
    this.showScrollTop.set(false);
    this.focusedCardIdx = -1;
  }

  goStudy(): void {
    this.svc.setShowBookmarksOnly(false);
    this.svc.setShowDailyChallenge(false);
    this.svc.setShowMockInterview(false);
    this.closeMediumDrawer();
    this.scrollWorkspaceTop();
    if (this.questionId()) {
      void this.router.navigate(this.i18n.categoryLink(this.svc.activeCategory()));
    }
  }

  goPractice(mode: 'guided' | 'daily' | 'mock' = 'guided'): void {
    this.svc.setSearchQuery('');
    this.searchInputValue.set('');
    if (mode === 'mock') this.svc.setShowMockInterview(true);
    else if (mode === 'daily') this.svc.setShowDailyChallenge(true);
    else this.svc.setShowGuidedStudy(true);
    this.closeMediumDrawer();
    this.scrollWorkspaceTop();
    if (this.questionId() || this.q()) {
      void this.router.navigate(this.questionId() ? this.i18n.categoryLink(this.svc.activeCategory()) : [], { relativeTo: this.route, queryParams: {} });
    }
  }

  goSaved(): void {
    this.svc.setSearchQuery('');
    this.searchInputValue.set('');
    this.svc.setShowBookmarksOnly(true);
    this.closeMediumDrawer();
    this.scrollWorkspaceTop();
    if (this.questionId()) {
      void this.router.navigate(this.i18n.categoryLink(this.svc.activeCategory()));
    }
  }

  startSavedFlashcards(): void {
    this.svc.setFlashcardMode(true);
    this.notify(this.i18n.t('toast.savedFlashcardsOn'), 2200);
  }

  onCategoryLinkClick(event: MouseEvent, id: string): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    this.selectCategory(id);
  }

  selectCategory(id: string): void {
    this.svc.setCategory(id);
    this.svc.setShowBookmarksOnly(false);
    if (this.svc.showGuidedStudy()) this.svc.setShowGuidedStudy(false);
    if (this.svc.showDailyChallenge()) this.svc.setShowDailyChallenge(false);
    if (this.svc.showMockInterview()) this.svc.setShowMockInterview(false);
    this.svc.setSearchQuery('');
    this.searchInputValue.set('');
    this.closeMediumDrawer();
    this.scrollWorkspaceTop();
    void this.router.navigate(this.i18n.categoryLink(id));
  }

  onStudyFilterChange(filter: StudyFilter): void {
    this.svc.setStudyFilter(filter);
    this.focusedCardIdx = -1;
  }

  selectStudySection(sectionId: string, fromNavigation = false): void {
    if (sectionId && !this.visibleStudySections().some(group => group.section.id === sectionId)) return;
    this.selectedSectionId.set(sectionId);
    this.focusedCardIdx = -1;
    if (fromNavigation) afterNextRender(() => {
      this.scrollWorkspaceTop();
      document.getElementById('study-section')?.focus({ preventScroll: true });
    }, { injector: this.injector });
  }

  togglePin(categoryId: string, event: Event): void {
    event.stopPropagation();
    const pinned = this.svc.togglePinnedCategory(categoryId);
    const title = this.svc.categoryTree().find(c => c.id === categoryId)?.title ?? categoryId;
    this.notify(
      pinned ? this.i18n.t('toast.pinned', { title }) : this.i18n.t('toast.unpinned', { title }),
      2200,
    );
  }

  shuffleWithFeedback(): void {
    this.svc.shuffleCurrentCategory();
    this.notify(this.i18n.t('toast.shuffled'), 2000);
  }

  resetStudyOrder(): void {
    this.svc.resetQuestionOrder();
    this.focusedCardIdx = -1;
    this.notify(this.i18n.t('toast.orderReset'), 1800);
  }

  jumpToNextOrFirst(): void {
    const target = this.resumeQuestion();
    if (!target) return;
    if (this.selectedSectionId()) this.selectStudySection(target.sectionId);
    afterNextRender(() => {
      const el = document.querySelector<HTMLElement>(`[data-question-id="${CSS.escape(target.id)}"]`);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    }, { injector: this.injector });
  }

  revealAllFlashcards(): void {
    this.svc.revealAllInCategory();
    this.notify(this.i18n.t('toast.allRevealed'), 2000);
  }

  hideAllFlashcards(): void {
    this.svc.resetRevealedCards();
    this.notify(this.i18n.t('toast.allHidden'), 1800);
  }

  onSearchInput(event: Event): void {
    this.searchInputValue.set((event.target as HTMLInputElement).value);
  }

  clearSearch(): void {
    this.searchInputValue.set('');
    this.search('');
  }

  search(query: string): void {
    this.focusedCardIdx = -1;
    this.deepDiveReturn = null;
    this.svc.setSearchQuery(query);
    void this.router.navigate(this.questionId() ? this.i18n.categoryLink(this.svc.activeCategory() || 'java') : [], {
      relativeTo: this.route,
      queryParams: query.trim() ? { q: query } : {},
      replaceUrl: true,
    });
  }

  onQuestionLinkClick(event: MouseEvent, id: string): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    this.openDeepDive(id, event.currentTarget instanceof HTMLElement ? event.currentTarget : undefined);
  }

  openDeepDive(questionId: string, trigger?: HTMLElement): void {
    if (this.questionId() === questionId) return;
    const workspace = this.workspaceScroll()?.nativeElement as HTMLElement | undefined;
    if (workspace) {
      const card = workspace.querySelector<HTMLElement>(
        `[data-question-id="${CSS.escape(questionId)}"]`,
      );
      const active = document.activeElement;
      const anchor = trigger ?? card?.querySelector<HTMLElement>('a[href*="/question/"]') ??
        (active instanceof HTMLElement && workspace.contains(active) ? active : null);
      this.deepDiveReturn = {
        id: questionId,
        url: this.deepDiveReturn?.url ?? (this.questionId()
          ? this.router.serializeUrl(this.router.createUrlTree(this.deepDiveDestination(), { queryParamsHandling: 'preserve' }))
          : this.router.url),
        scrollTop: workspace.scrollTop,
        anchor,
        anchorTop: anchor?.getBoundingClientRect().top ?? 0,
      };
    }
    const targetQuestion = this.svc.allQuestionsFlat().find(item => item.question.id === questionId)?.question.question;
    void this.router.navigate(this.i18n.questionLink(questionId, targetQuestion), { queryParamsHandling: 'preserve' });
  }

  private restoreDeepDivePosition(position: NonNullable<InterviewShellPage['deepDiveReturn']>): void {
    const workspace = this.workspaceScroll()?.nativeElement as HTMLElement | undefined;
    if (!workspace) return;
    // The supporting pane changes card widths; anchor to the initiating
    // element rather than to pixels that no longer describe the same card.
    const top = position.anchor?.isConnected
      ? workspace.scrollTop + position.anchor.getBoundingClientRect().top - position.anchorTop
      : position.scrollTop;
    workspace.scrollTo({ top, behavior: 'instant' });
  }

  closeDeepDive(): void {
    if (this.deepDiveReturn) {
      void this.router.navigateByUrl(this.deepDiveReturn.url, { replaceUrl: true });
      return;
    }
    void this.router.navigate(this.deepDiveDestination(), { queryParamsHandling: 'preserve' });
  }

  private deepDiveDestination(): string[] {
    const category = this.routeQuestion()?.category.id ?? this.svc.activeCategory();
    return this.i18n.categoryLink(category || 'java');
  }

  async openAuthModal(): Promise<void> {
    if (this.openingModal === 'auth') return;
    this.openingModal = 'auth';
    try {
      const [{ AuthModalComponent }, dialog] = await Promise.all([
        import('@core/components/auth-modal/auth-modal.component'),
        this.dialog.get(),
      ]);
      dialog.open<AuthModalComponent>(AuthModalComponent, {
        width: '420px',
        maxWidth: '94vw',
        panelClass: ['prism-dialog-panel', 'prism-sheet-panel'],
        ariaDescribedBy: 'auth-dialog-subtitle',
        autoFocus: false,
        restoreFocus: true,
      });
    } finally {
      if (this.openingModal === 'auth') this.openingModal = null;
    }
  }

  async openPreferences(): Promise<void> {
    if (this.openingModal === 'prefs') return;
    this.openingModal = 'prefs';
    try {
      const [{ UserPreferencesComponent }, dialog] = await Promise.all([
        import('@core/components/user-preferences/user-preferences.component'),
        this.dialog.get(),
      ]);
      dialog.open<UserPreferencesComponent>(UserPreferencesComponent, {
        width: '520px',
        maxWidth: '94vw',
        maxHeight: '88vh',
        panelClass: ['prism-dialog-panel', 'prism-sheet-panel'],
        autoFocus: 'dialog',
        restoreFocus: true,
        data: { categories: this.svc.categoryTree() },
      });
    } finally {
      if (this.openingModal === 'prefs') this.openingModal = null;
    }
  }

  signOut(): void {
    void this.auth.signOut();
  }

  private notify(message: string, duration: number): void {
    void this.snackBar().then(snackBar => snackBar.open(message, undefined, { duration }));
  }

  resetRoute(): void {
    void this.router.navigate(this.i18n.homeLink());
  }
}
