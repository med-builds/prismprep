import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import type { User } from '@supabase/supabase-js';
import type { InterviewCategory } from '../../models/interview.models';
import { AuthService } from '../../services/auth.service';
import { ThemeService, type ThemeOption } from '../../services/theme.service';
import { UserPreferencesComponent } from './user-preferences.component';

const CATEGORIES: InterviewCategory[] = [
  { id: 'java', title: 'Java', color: '', description: '', sections: [] },
  { id: 'angular', title: 'Angular', color: '', description: '', sections: [] },
];

describe('UserPreferencesComponent', () => {
  const user = signal<User | null>({
    id: 'u1',
    email: 'ada@prism.test',
    user_metadata: { name: 'Ada Lovelace' },
  } as unknown as User);
  const stack = signal<string[]>(['java']);
  const theme = signal<ThemeOption>('light');
  const updateProfile = vi.fn<() => Promise<{ error: string | null }>>();
  const setTheme = vi.fn((opt: ThemeOption) => theme.set(opt));

  function createFixture() {
    TestBed.configureTestingModule({
      imports: [UserPreferencesComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            loading: signal(false),
            locale: signal(null),
            user: user.asReadonly(),
            stack: stack.asReadonly(),
            updateProfile,
          },
        },
        {
          provide: ThemeService,
          useValue: {
            theme: theme.asReadonly(),
            setTheme,
          },
        },
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
        { provide: MAT_DIALOG_DATA, useValue: { categories: CATEGORIES } },
      ],
    });
    const fixture = TestBed.createComponent(UserPreferencesComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    theme.set('light');
    stack.set(['java']);
    updateProfile.mockReset().mockResolvedValue({ error: null });
    setTheme.mockClear();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders user initial badge, email subtitle, and updates theme via M3 segmented control', () => {
    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.prefs-initial')?.textContent?.trim()).toBe('A');
    expect(el.querySelector('.prefs-email')?.textContent?.trim()).toBe('ada@prism.test');

    fixture.componentInstance.setTheme('dark');
    fixture.detectChanges();
    expect(setTheme).toHaveBeenCalledWith('dark');
    expect(fixture.componentInstance.activeThemeDescription()).toContain('Mode nuit');
  });

  it('surfaces save status and error feedback when toggling stack items', async () => {
    const fixture = createFixture();
    fixture.componentInstance.toggleStack('angular');
    await vi.waitFor(() => expect(updateProfile).toHaveBeenCalledWith('Ada Lovelace', ['java', 'angular']));
    fixture.detectChanges();
    expect(fixture.componentInstance.stackStatus()).toBe('Enregistré');

    updateProfile.mockResolvedValueOnce({ error: 'Connexion réseau impossible.' });
    fixture.componentInstance.toggleStack('java');
    await vi.waitFor(() => expect(fixture.componentInstance.errorMsg()).toBe('Connexion réseau impossible.'));
  });

  it('exposes accessible dialog title, close label, mobile name capitalization, and reduced-motion tab duration', () => {
    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('#prefs-dialog-title')?.getAttribute('tabindex')).toBe('-1');
    expect(el.querySelector('#prefs-dialog-subtitle')?.textContent?.trim()).toBe('ada@prism.test');
    expect(el.querySelector('button[aria-label="Fermer les préférences"]')).not.toBeNull();
    expect(el.querySelector<HTMLInputElement>('#prefs-name')?.getAttribute('autocapitalize')).toBe('words');
    expect(['0ms', '180ms']).toContain(fixture.componentInstance.tabAnimationDuration());
  });
});
