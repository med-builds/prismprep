import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { App } from './app';
import { provideRouter } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { Interview } from '@features/interview/state/interview';

describe('App', () => {
  const loading = signal(true);
  const auth = {
    loading,
    initOnStartup: vi.fn(),
    passwordRecovery: signal(false),
    error: signal<string | null>(null),
  };
  const interview = {
    init: vi.fn(),
    userState: {
      syncError: signal<string | null>(null),
      cacheError: signal(false),
      syncing: signal(false),
    },
  };

  beforeEach(() => {
    loading.set(true);
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: Interview, useValue: interview },
      ],
    });
  });

  it('initializes auth and catalog once, without network access', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
    expect(auth.initOnStartup).toHaveBeenCalledOnce();
    expect(interview.init).toHaveBeenCalledOnce();
  });

  it('renders the accessible app shell and router outlet immediately without blocking on auth', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled: HTMLElement = fixture.nativeElement;
    expect(compiled.querySelector('app-router-progress-bar')).toBeTruthy();
    expect(compiled.querySelector('a.skip-link')?.getAttribute('href')).toBe('#main-content');
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });
});
