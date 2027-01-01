import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { AuthService } from '../../services/auth.service';
import { AuthModalComponent } from './auth-modal.component';

describe('AuthModalComponent', () => {
  const passwordRecovery = signal(false);
  const isAuthenticated = signal(false);
  const signIn = vi.fn<() => Promise<{ error: string | null }>>();
  const signUp = vi.fn<() => Promise<{ error: string | null }>>();
  const signInWithGoogle = vi.fn<() => Promise<{ error: string | null; cancelled?: boolean; redirecting?: boolean }>>();
  const prepareOAuth = vi.fn();
  const requestPasswordReset = vi.fn<() => Promise<{ error: string | null }>>();
  const updateRecoveredPassword = vi.fn<() => Promise<{ error: string | null }>>();
  const closeDialog = vi.fn();

  function createFixture() {
    TestBed.configureTestingModule({
      imports: [AuthModalComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            loading: signal(false),
            locale: signal(null),
            passwordRecovery: passwordRecovery.asReadonly(),
            isAuthenticated: isAuthenticated.asReadonly(),
            signIn,
            signUp,
            signInWithGoogle,
            prepareOAuth,
            requestPasswordReset,
            updateRecoveredPassword,
          },
        },
        {
          provide: MatDialogRef,
          useValue: { close: closeDialog },
        },
      ],
    });
    const fixture = TestBed.createComponent(AuthModalComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    passwordRecovery.set(false);
    isAuthenticated.set(false);
    signIn.mockReset().mockResolvedValue({ error: null });
    signUp.mockReset().mockResolvedValue({ error: null });
    signInWithGoogle.mockReset().mockResolvedValue({ error: null });
    prepareOAuth.mockReset();
    requestPasswordReset.mockReset().mockResolvedValue({ error: null });
    updateRecoveredPassword.mockReset().mockResolvedValue({ error: null });
    closeDialog.mockReset();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('uses bundled icons and preserves typed email when switching modes and reset flow', () => {
    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.auth-badge mat-icon')?.textContent?.trim()).toBe('login');

    const emailInput = el.querySelector<HTMLInputElement>('#auth-email')!;
    emailInput.value = 'dev@prism.test';
    emailInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.componentInstance.setMode('signup');
    fixture.detectChanges();

    expect(el.querySelector('.auth-badge mat-icon')?.textContent?.trim()).toBe('person');
    expect(el.querySelector<HTMLInputElement>('#auth-email')?.value).toBe('dev@prism.test');

    fixture.componentInstance.showReset();
    fixture.detectChanges();

    expect(el.querySelector('.auth-badge mat-icon')?.textContent?.trim()).toBe('shield_lock');
    expect(el.querySelector<HTMLInputElement>('#reset-email')?.value).toBe('dev@prism.test');

    fixture.componentInstance.exitReset();
    fixture.detectChanges();
    expect(el.querySelector<HTMLInputElement>('#auth-email')?.value).toBe('dev@prism.test');
  });

  it('toggles password visibility and tracks 12-character password progress live on sign-up', () => {
    const fixture = createFixture();
    fixture.componentInstance.setMode('signup');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const pwInput = el.querySelector<HTMLInputElement>('#auth-password')!;
    expect(pwInput.type).toBe('password');

    const toggleBtn = el.querySelector<HTMLButtonElement>('button[aria-label="Afficher le mot de passe"]')!;
    toggleBtn.click();
    fixture.detectChanges();
    expect(pwInput.type).toBe('text');

    pwInput.value = 'short';
    pwInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.textContent).toContain('5 / 12 caractères minimum');

    pwInput.value = 'long-enough-12!';
    pwInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.textContent).toContain('Longueur validée');
  });

  it('shows confirmation after password recovery update instead of flashing back to sign-in', async () => {
    passwordRecovery.set(true);
    updateRecoveredPassword.mockImplementation(async () => {
      passwordRecovery.set(false);
      return { error: null };
    });

    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;
    const newPw = el.querySelector<HTMLInputElement>('#new-password')!;
    const confirmPw = el.querySelector<HTMLInputElement>('#confirm-new-password')!;
    newPw.value = 'new-strong-password-12';
    newPw.dispatchEvent(new Event('input'));
    confirmPw.value = 'new-strong-password-12';
    confirmPw.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await vi.waitFor(() => expect(updateRecoveredPassword).toHaveBeenCalledOnce());
    fixture.detectChanges();

    expect(fixture.componentInstance.recoveryDone()).toBe(true);
    expect(el.textContent).toContain('Mot de passe mis à jour !');
    expect(el.querySelector('.mode-toggle')).toBeNull();
  });

  it('highlights only the first invalid field on empty sign-up submit and projects mat-error below the outline', () => {
    const fixture = createFixture();
    fixture.componentInstance.setMode('signup');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const errors = el.querySelectorAll('mat-error');
    expect(errors.length).toBe(1);
    expect(errors[0]!.textContent?.trim()).toBe('Champ requis');
    expect(errors[0]!.closest('.mat-mdc-form-field-subscript-wrapper')).not.toBeNull();
    expect(signUp).not.toHaveBeenCalled();
  });

  it('exposes dialog accessibility semantics, mobile keyboard ergonomics, and polite live announcements', async () => {
    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;

    const title = el.querySelector<HTMLElement>('#auth-dialog-title');
    const subtitle = el.querySelector<HTMLElement>('#auth-dialog-subtitle');
    expect(title?.getAttribute('tabindex')).toBe('-1');
    expect(subtitle?.textContent?.trim()).toContain('Retrouvez votre progression');

    const emailInput = el.querySelector<HTMLInputElement>('#auth-email')!;
    expect(emailInput.getAttribute('autocapitalize')).toBe('none');
    expect(emailInput.getAttribute('autocorrect')).toBe('off');
    expect(emailInput.getAttribute('spellcheck')).toBe('false');

    fixture.componentInstance.setMode('signup');
    await Promise.resolve();
    fixture.detectChanges();
    expect(fixture.componentInstance.liveAnnouncement()).toBe('Mode créer un compte affiché.');
    expect(el.querySelector<HTMLInputElement>('#auth-name')?.getAttribute('autocapitalize')).toBe('words');

    fixture.componentInstance.togglePasswordVisibility();
    await Promise.resolve();
    fixture.detectChanges();
    expect(fixture.componentInstance.liveAnnouncement()).toBe('Mot de passe visible.');

    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await Promise.resolve();
    fixture.detectChanges();
    expect(fixture.componentInstance.liveAnnouncement()).toBe('Nom complet : Champ requis');
  });

  it('shows Google sign-in button in sign-in and sign-up modes, hides it in reset mode, and handles result states', async () => {
    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;

    const googleBtn = () => el.querySelector<HTMLButtonElement>('.google-btn');
    expect(googleBtn()?.textContent).toContain('Continuer avec Google');

    fixture.componentInstance.setMode('signup');
    fixture.detectChanges();
    expect(googleBtn()?.textContent).toContain('Continuer avec Google');

    fixture.componentInstance.showReset();
    fixture.detectChanges();
    expect(googleBtn()).toBeNull();

    fixture.componentInstance.exitReset();
    fixture.detectChanges();

    // Error state surfaces localized message without closing dialog
    signInWithGoogle.mockResolvedValueOnce({ error: 'La connexion avec Google n’est pas encore activée.' });
    googleBtn()!.click();
    await vi.waitFor(() => expect(signInWithGoogle).toHaveBeenCalledTimes(1));
    fixture.detectChanges();
    expect(el.querySelector('.feedback-banner--error')?.textContent).toContain('Google n’est pas encore activée');
    expect(closeDialog).not.toHaveBeenCalled();

    // Cancelled popup clears loading silently without error banner
    signInWithGoogle.mockResolvedValueOnce({ error: null, cancelled: true });
    googleBtn()!.click();
    await vi.waitFor(() => expect(signInWithGoogle).toHaveBeenCalledTimes(2));
    fixture.detectChanges();
    expect(el.querySelector('.feedback-banner--error')).toBeNull();
    expect(closeDialog).not.toHaveBeenCalled();

    // Successful popup sign-in closes the modal
    signInWithGoogle.mockResolvedValueOnce({ error: null });
    googleBtn()!.click();
    await vi.waitFor(() => expect(closeDialog).toHaveBeenCalledOnce());
  });
});
