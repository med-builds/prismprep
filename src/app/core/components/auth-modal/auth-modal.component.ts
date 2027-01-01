import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  Injector,
  output,
  signal,
} from '@angular/core';
import {
  FormField,
  email,
  form,
  minLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../services/auth.service';
import { evaluatePasswordLength, PASSWORD_MIN_LENGTH } from '../../services/auth-error';
import { Haptics } from '../../services/haptics';
import { LocaleService } from '../../services/locale.service';

type AuthMode = 'signin' | 'signup';

interface SignInModel {
  email: string;
  password: string;
}

interface SignUpModel {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface RecoveryModel {
  password: string;
  confirmPassword: string;
}

interface ResetModel {
  email: string;
}

const EMPTY_SIGN_IN: SignInModel = { email: '', password: '' };
const EMPTY_SIGN_UP: SignUpModel = { name: '', email: '', password: '', confirmPassword: '' };
const EMPTY_RECOVERY: RecoveryModel = { password: '', confirmPassword: '' };
const EMPTY_RESET: ResetModel = { email: '' };

@Component({
  selector: 'app-auth-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(pointerdown)': 'haptics.notePointer($event)',
    '(keydown)': 'haptics.noteKeyboard()',
  },
  imports: [
    FormField,
    MatButtonModule,
    MatButtonToggleModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <span class="sr-only" aria-live="polite" aria-atomic="true">{{ liveAnnouncement() }}</span>
    <div class="sheet-handle" aria-hidden="true"></div>

    <div class="auth-header">
      <div class="auth-header-lead">
        <div class="auth-badge" [class.auth-badge--recovery]="isRecoveryOrReset()" aria-hidden="true">
          <mat-icon>{{ headerIcon() }}</mat-icon>
        </div>
        <div class="auth-header-copy">
          <h2 mat-dialog-title id="auth-dialog-title" class="auth-title" tabindex="-1">{{ headerTitle() }}</h2>
          <p id="auth-dialog-subtitle" class="auth-subtitle">{{ headerSubtitle() }}</p>
        </div>
      </div>

      <button
        matIconButton
        type="button"
        class="close-btn"
        (click)="close($event)"
        [attr.aria-label]="i18n.t('auth.closeAria')"
      >
        <mat-icon aria-hidden="true">close</mat-icon>
      </button>
    </div>

    <mat-dialog-content class="auth-content">
      @if (!isRecoveryOrReset()) {
        <mat-button-toggle-group
          class="mode-toggle"
          [value]="mode()"
          (change)="setMode($event.value)"
          [disabled]="isBusy()"
          hideSingleSelectionIndicator
          [attr.aria-label]="i18n.t('auth.modeAria')"
        >
          <mat-button-toggle value="signin">{{ i18n.t('auth.signIn') }}</mat-button-toggle>
          <mat-button-toggle value="signup">{{ i18n.t('auth.signUp') }}</mat-button-toggle>
        </mat-button-toggle-group>
      }

      @if (successMsg()) {
        <div class="feedback-banner feedback-banner--success" role="status" aria-live="polite" aria-atomic="true">
          <mat-icon aria-hidden="true">check_circle</mat-icon>
          <span>{{ successMsg() }}</span>
        </div>
      }

      @if (errorMsg()) {
        <div class="feedback-banner feedback-banner--error" role="alert" aria-live="assertive" aria-atomic="true">
          <mat-icon aria-hidden="true">error_outline</mat-icon>
          <span>{{ errorMsg() }}</span>
        </div>
      }

      @if (isRecoveryOrReset()) {
        <form (submit)="submitRecovery($event)" class="auth-form" [attr.aria-busy]="loading()" novalidate>
          @if (auth.passwordRecovery() || recoveryDone()) {
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>{{ i18n.t('auth.newPassword') }}</mat-label>
              <input
                matInput
                id="new-password"
                [type]="showPassword() ? 'text' : 'password'"
                autocomplete="new-password"
                autocapitalize="none"
                autocorrect="off"
                spellcheck="false"
                enterkeyhint="next"
                [formField]="recoveryForm.password"
              />
              <button
                matIconButton
                matSuffix
                type="button"
                (click)="togglePasswordVisibility($event)"
                [attr.aria-label]="showPassword() ? i18n.t('auth.hidePassword') : i18n.t('auth.showPassword')"
                [attr.aria-pressed]="showPassword()"
              >
                <mat-icon aria-hidden="true">{{ showPassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-hint [class.hint-satisfied]="recoveryPasswordProgress().satisfied">
                @if (recoveryPasswordProgress().satisfied) {
                  <mat-icon class="hint-icon" aria-hidden="true">check_circle</mat-icon>
                  <span>{{ i18n.t('auth.lengthValid', { length: recoveryPasswordProgress().length }) }}</span>
                } @else {
                  <span>{{ i18n.t('auth.lengthRemaining', { length: recoveryPasswordProgress().length, min: recoveryPasswordProgress().minLength }) }}</span>
                }
              </mat-hint>
              @if (recoveryForm.password().touched() && recoveryForm.password().invalid()) {
                <mat-error>{{ firstError(recoveryForm.password().errors()) }}</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>{{ i18n.t('auth.confirmNewPassword') }}</mat-label>
              <input
                matInput
                id="confirm-new-password"
                [type]="showConfirmPassword() ? 'text' : 'password'"
                autocomplete="new-password"
                autocapitalize="none"
                autocorrect="off"
                spellcheck="false"
                enterkeyhint="done"
                [formField]="recoveryForm.confirmPassword"
              />
              <button
                matIconButton
                matSuffix
                type="button"
                (click)="toggleConfirmVisibility($event)"
                [attr.aria-label]="showConfirmPassword() ? i18n.t('auth.hideConfirm') : i18n.t('auth.showConfirm')"
                [attr.aria-pressed]="showConfirmPassword()"
              >
                <mat-icon aria-hidden="true">{{ showConfirmPassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (recoveryForm.confirmPassword().touched() && recoveryForm.confirmPassword().invalid()) {
                <mat-error>{{ firstError(recoveryForm.confirmPassword().errors()) }}</mat-error>
              }
            </mat-form-field>
          } @else {
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>{{ i18n.t('auth.email') }}</mat-label>
              <input
                matInput
                id="reset-email"
                type="email"
                inputmode="email"
                autocomplete="email"
                autocapitalize="none"
                autocorrect="off"
                spellcheck="false"
                enterkeyhint="send"
                [placeholder]="i18n.t('auth.emailPlaceholder')"
                [formField]="resetForm.email"
              />
              @if (resetForm.email().touched() && resetForm.email().invalid()) {
                <mat-error>{{ firstError(resetForm.email().errors()) }}</mat-error>
              }
            </mat-form-field>
          }

          <button
            matButton="filled"
            type="submit"
            class="submit-btn"
            [disabled]="loading() || recoveryDone()"
            [attr.aria-busy]="loading()"
          >
            @if (loading()) {
              <mat-spinner diameter="18" class="btn-spinner" aria-hidden="true" />
            }
            <span>{{ recoverySubmitLabel() }}</span>
          </button>

          @if (!auth.passwordRecovery() && !recoveryDone()) {
            <button
              matButton="text"
              type="button"
              class="back-btn"
              (click)="exitReset($event)"
              [disabled]="loading()"
            >
              <mat-icon aria-hidden="true">arrow_back</mat-icon>
              <span>{{ i18n.t('auth.backToSignIn') }}</span>
            </button>
          }
        </form>
      } @else {
        <button
          matButton="outlined"
          type="button"
          class="google-btn"
          (click)="continueWithGoogle($event)"
          [disabled]="isBusy()"
          [attr.aria-busy]="googleLoading()"
        >
          @if (googleLoading()) {
            <mat-spinner diameter="18" class="btn-spinner" aria-hidden="true" />
          } @else {
            <svg class="google-mark" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18A11.98 11.98 0 0 0 1 12c0 1.94.46 3.77 1.18 5.43l3.66-2.84z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
          }
          <span>{{ googleLoading() ? i18n.t('auth.googleLoading') : i18n.t('auth.googleContinue') }}</span>
        </button>

        <div class="auth-divider" aria-hidden="true">
          <span>{{ i18n.t('auth.or') }}</span>
        </div>

        <form (submit)="onSubmit($event)" class="auth-form" [attr.aria-busy]="isBusy()" novalidate>
          @if (isSignUp()) {
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>{{ i18n.t('auth.fullName') }}</mat-label>
              <input
                matInput
                id="auth-name"
                type="text"
                [formField]="signUpForm.name"
                [placeholder]="i18n.t('auth.namePlaceholder')"
                autocomplete="name"
                autocapitalize="words"
                enterkeyhint="next"
              />
              @if (signUpForm.name().touched() && signUpForm.name().invalid()) {
                <mat-error>{{ firstError(signUpForm.name().errors()) }}</mat-error>
              }
            </mat-form-field>
          }

          @let af = activeForm();

          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>{{ i18n.t('auth.email') }}</mat-label>
            <input
              matInput
              id="auth-email"
              type="email"
              inputmode="email"
              [formField]="af.email"
              [placeholder]="i18n.t('auth.emailPlaceholder')"
              autocomplete="email"
              autocapitalize="none"
              autocorrect="off"
              spellcheck="false"
              enterkeyhint="next"
            />
            @if (af.email().touched() && af.email().invalid()) {
              <mat-error>{{ firstError(af.email().errors()) }}</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>{{ i18n.t('auth.password') }}</mat-label>
            <input
              matInput
              id="auth-password"
              [type]="showPassword() ? 'text' : 'password'"
              [formField]="af.password"
              placeholder="••••••••"
              [attr.autocomplete]="isSignUp() ? 'new-password' : 'current-password'"
              autocapitalize="none"
              autocorrect="off"
              spellcheck="false"
              [attr.enterkeyhint]="isSignUp() ? 'next' : 'done'"
            />
            <button
              matIconButton
              matSuffix
              type="button"
              (click)="togglePasswordVisibility($event)"
              [attr.aria-label]="showPassword() ? i18n.t('auth.hidePassword') : i18n.t('auth.showPassword')"
              [attr.aria-pressed]="showPassword()"
            >
              <mat-icon aria-hidden="true">{{ showPassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            @if (isSignUp()) {
              <mat-hint [class.hint-satisfied]="signUpPasswordProgress().satisfied">
                @if (signUpPasswordProgress().satisfied) {
                  <mat-icon class="hint-icon" aria-hidden="true">check_circle</mat-icon>
                  <span>{{ i18n.t('auth.lengthValid', { length: signUpPasswordProgress().length }) }}</span>
                } @else {
                  <span>{{ i18n.t('auth.lengthRemaining', { length: signUpPasswordProgress().length, min: signUpPasswordProgress().minLength }) }}</span>
                }
              </mat-hint>
            }
            @if (af.password().touched() && af.password().invalid()) {
              <mat-error>{{ firstError(af.password().errors()) }}</mat-error>
            }
          </mat-form-field>

          @if (!isSignUp()) {
            <div class="forgot-row">
              <button matButton="text" type="button" class="forgot-btn" (click)="showReset($event)" [disabled]="isBusy()">
                {{ i18n.t('auth.forgotBtn') }}
              </button>
            </div>
          }

          @if (isSignUp()) {
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>{{ i18n.t('auth.confirmPassword') }}</mat-label>
              <input
                matInput
                id="auth-confirm-password"
                [type]="showConfirmPassword() ? 'text' : 'password'"
                [formField]="signUpForm.confirmPassword"
                placeholder="••••••••"
                autocomplete="new-password"
                autocapitalize="none"
                autocorrect="off"
                spellcheck="false"
                enterkeyhint="done"
              />
              <button
                matIconButton
                matSuffix
                type="button"
                (click)="toggleConfirmVisibility($event)"
                [attr.aria-label]="showConfirmPassword() ? i18n.t('auth.hideConfirm') : i18n.t('auth.showConfirm')"
                [attr.aria-pressed]="showConfirmPassword()"
              >
                <mat-icon aria-hidden="true">{{ showConfirmPassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (signUpForm.confirmPassword().touched() && signUpForm.confirmPassword().invalid()) {
                <mat-error>{{ firstError(signUpForm.confirmPassword().errors()) }}</mat-error>
              }
            </mat-form-field>
          }

          <button
            matButton="filled"
            type="submit"
            class="submit-btn"
            [disabled]="isBusy()"
            [attr.aria-busy]="loading()"
          >
            @if (loading()) {
              <mat-spinner diameter="18" class="btn-spinner" aria-hidden="true" />
            }
            <span>{{ submitLabel() }}</span>
          </button>
        </form>
      }
    </mat-dialog-content>
  `,
  styles: `
    :host {
      display: block;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }

    .sheet-handle {
      display: none;
    }

    .auth-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 1.25rem 1rem 0.5rem 1.5rem;
    }

    .auth-header-lead {
      display: flex;
      align-items: flex-start;
      gap: 0.875rem;
      min-width: 0;
    }

    .auth-badge {
      width: 44px;
      height: 44px;
      border-radius: 16px 6px 16px 6px;
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: border-radius 260ms var(--prism-motion-spring-fast);
    }

    .auth-badge--recovery {
      border-radius: 14px 14px 4px 14px;
    }

    .auth-header-copy {
      min-width: 0;
    }

    .auth-title {
      margin: 0;
      padding: 0;
      font-family: var(--prism-font-display);
      font-variation-settings: 'SOFT' 45, 'opsz' 28;
      font-size: 1.3125rem;
      font-weight: 600;
      line-height: 1.22;
      letter-spacing: -0.015em;
      color: var(--mat-sys-on-surface);
      outline: none;
    }

    .auth-title::before {
      display: none;
    }

    .auth-subtitle {
      margin: 0.25rem 0 0;
      font: var(--mat-sys-body-small);
      line-height: 1.4;
      color: var(--mat-sys-on-surface-variant);
    }

    .close-btn {
      flex-shrink: 0;
      margin-top: -0.25rem;
      color: var(--mat-sys-on-surface-variant);
    }

    .auth-content {
      padding: 0.625rem 1.5rem 1.5rem !important;
      overflow-x: hidden;
    }

    .mode-toggle {
      width: 100%;
      margin-bottom: 0.875rem;
      --mat-button-toggle-height: 40px;
    }

    .mode-toggle mat-button-toggle {
      flex: 1;
    }

    .google-btn {
      width: 100%;
      --mat-button-outlined-container-height: 44px;
      --mat-button-outlined-label-text-color: var(--mat-sys-on-surface);
      --mat-button-outlined-outline-color: var(--mat-sys-outline-variant);
      background: light-dark(
        var(--mat-sys-surface-container-lowest),
        var(--mat-sys-surface-container)
      );
      font-weight: 500;
    }

    .google-mark {
      display: inline-block;
      vertical-align: middle;
      margin-right: 0.625rem;
      flex-shrink: 0;
    }

    .auth-divider {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin: 0.75rem 0;
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-label-medium);
    }

    .auth-divider::before,
    .auth-divider::after {
      content: '';
      flex: 1;
      height: 1px;
      background: var(--mat-sys-outline-variant);
    }

    .feedback-banner {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
      padding: 0.75rem 0.875rem;
      margin-bottom: 0.875rem;
      border-radius: var(--mat-sys-corner-medium);
      font: var(--mat-sys-body-small);
      line-height: 1.4;
    }

    .feedback-banner mat-icon {
      font-size: 1.125rem;
      width: 1.125rem;
      height: 1.125rem;
      flex-shrink: 0;
      margin-top: 0.0625rem;
    }

    .feedback-banner--success {
      background: var(--prism-success-container);
      color: var(--prism-on-success-container);
    }

    .feedback-banner--error {
      background: var(--mat-sys-error-container);
      color: var(--mat-sys-on-error-container);
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .auth-form mat-form-field {
      width: 100%;
    }

    mat-hint {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      font-variant-numeric: tabular-nums;
    }

    .hint-satisfied {
      color: var(--prism-success) !important;
      font-weight: 500;
    }

    .hint-icon {
      font-size: 0.875rem;
      width: 0.875rem;
      height: 0.875rem;
    }

    .forgot-row {
      display: flex;
      justify-content: flex-end;
      margin: -0.375rem -0.5rem -0.125rem 0;
    }

    .forgot-btn {
      --mat-button-text-container-height: 40px;
      --mat-button-text-horizontal-padding: 10px;
      font-size: 0.8125rem;
    }

    .submit-btn {
      width: 100%;
      --mat-button-filled-container-height: 44px;
      margin-top: 0.375rem;
    }

    .btn-spinner {
      display: inline-block;
      margin-right: 0.5rem;
      --mat-progress-spinner-active-indicator-color: currentColor;
    }

    .back-btn {
      align-self: center;
      --mat-button-text-container-height: 44px;
      margin-top: 0.25rem;
    }

    @media (max-width: 599.98px) {
      .sheet-handle {
        display: block;
        width: 32px;
        height: 4px;
        margin: 0.625rem auto 0;
        border-radius: var(--mat-sys-corner-full);
        background: var(--mat-sys-outline-variant);
        opacity: 0.85;
      }

      .auth-header {
        padding: 0.75rem 0.75rem 0.375rem 1.25rem;
      }

      .auth-badge {
        width: 40px;
        height: 40px;
      }

      .auth-title {
        font-size: 1.1875rem;
      }

      .auth-content {
        padding: 0.5rem 1.25rem max(1.25rem, env(safe-area-inset-bottom, 0px)) !important;
      }

      .mode-toggle {
        margin-bottom: 0.75rem;
        --mat-button-toggle-height: 44px;
      }

      .forgot-btn {
        --mat-button-text-container-height: 44px;
      }

      .close-btn {
        --mat-icon-button-state-layer-size: 44px;
        width: 44px;
        height: 44px;
      }

      .google-btn {
        --mat-button-outlined-container-height: 48px;
      }

      .auth-divider {
        margin: 0.625rem 0;
      }

      .submit-btn {
        --mat-button-filled-container-height: 48px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .auth-badge {
        transition: none;
      }
    }

    @media (forced-colors: active) {
      .auth-badge,
      .feedback-banner {
        border: 1px solid CanvasText;
      }

      .sheet-handle {
        background: CanvasText;
      }
    }
  `,
})
export class AuthModalComponent {
  readonly auth = inject(AuthService);
  protected readonly i18n = inject(LocaleService);
  protected readonly haptics = inject(Haptics);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly dialogRef = inject(MatDialogRef<AuthModalComponent>, { optional: true });

  readonly dismissed = output<void>();

  readonly isSignUp = signal(false);
  readonly isReset = signal(false);
  readonly loading = signal(false);
  readonly googleLoading = signal(false);
  readonly isBusy = computed(() => this.loading() || this.googleLoading());
  readonly recoveryDone = signal(false);
  readonly showPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly errorMsg = signal('');
  readonly successMsg = signal('');
  readonly liveAnnouncement = signal('');

  private closeTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => {
      this.auth.prepareOAuth?.();
      this.focusInitialTarget();
    });
    this.destroyRef.onDestroy(() => {
      if (this.closeTimer !== undefined) clearTimeout(this.closeTimer);
    });
  }

  readonly mode = computed<AuthMode>(() => (this.isSignUp() ? 'signup' : 'signin'));
  readonly isRecoveryOrReset = computed(() =>
    this.auth.passwordRecovery() || this.recoveryDone() || this.isReset()
  );

  readonly headerIcon = computed(() => {
    if (this.isRecoveryOrReset()) return 'shield_lock';
    return this.isSignUp() ? 'person' : 'login';
  });

  readonly headerTitle = computed(() => {
    if (this.auth.passwordRecovery() || this.recoveryDone()) return this.i18n.t('auth.newPassword');
    if (this.isReset()) return this.i18n.t('auth.forgotTitle');
    return this.isSignUp() ? this.i18n.t('auth.signUp') : this.i18n.t('auth.signIn');
  });

  readonly headerSubtitle = computed(() => {
    if (this.auth.passwordRecovery() || this.recoveryDone()) {
      return this.i18n.t('auth.recoverySubtitle', { min: PASSWORD_MIN_LENGTH });
    }
    if (this.isReset()) {
      return this.i18n.t('auth.resetSubtitle');
    }
    return this.isSignUp()
      ? this.i18n.t('auth.signUpSubtitle')
      : this.i18n.t('auth.signInSubtitle');
  });

  private readonly signInModel = signal<SignInModel>(EMPTY_SIGN_IN);
  private readonly signUpModel = signal<SignUpModel>(EMPTY_SIGN_UP);
  private readonly recoveryModel = signal<RecoveryModel>(EMPTY_RECOVERY);
  private readonly resetModel = signal<ResetModel>(EMPTY_RESET);

  protected readonly signUpPasswordProgress = computed(() =>
    evaluatePasswordLength(this.signUpModel().password)
  );

  protected readonly recoveryPasswordProgress = computed(() =>
    evaluatePasswordLength(this.recoveryModel().password)
  );

  protected readonly signInForm = form(this.signInModel, (s) => {
    required(s.email, { message: 'Champ requis' });
    email(s.email, { message: 'Email invalide' });
    required(s.password, { message: 'Champ requis' });
  });

  protected readonly signUpForm = form(this.signUpModel, (s) => {
    required(s.name, { message: 'Champ requis' });
    required(s.email, { message: 'Champ requis' });
    email(s.email, { message: 'Email invalide' });
    required(s.password, { message: 'Champ requis' });
    minLength(s.password, PASSWORD_MIN_LENGTH, { message: `${PASSWORD_MIN_LENGTH} caractères minimum` });
    required(s.confirmPassword, { message: 'Champ requis' });
    validate(s.confirmPassword, ({ value, valueOf }) =>
      value() !== valueOf(s.password)
        ? { kind: 'passwordMismatch', message: 'Mots de passe différents' }
        : null
    );
  });

  protected readonly recoveryForm = form(this.recoveryModel, (s) => {
    required(s.password, { message: 'Champ requis' });
    minLength(s.password, PASSWORD_MIN_LENGTH, { message: `${PASSWORD_MIN_LENGTH} caractères minimum` });
    required(s.confirmPassword, { message: 'Champ requis' });
    validate(s.confirmPassword, ({ value, valueOf }) =>
      value() !== valueOf(s.password)
        ? { kind: 'passwordMismatch', message: 'Mots de passe différents' }
        : null
    );
  });

  protected readonly resetForm = form(this.resetModel, (s) => {
    required(s.email, { message: 'Champ requis' });
    email(s.email, { message: 'Email invalide' });
  });

  protected firstError(errors: readonly { kind?: string; message?: string }[]): string {
    const err = errors[0];
    if (!err) return '';
    switch (err.kind) {
      case 'required':
        return this.i18n.t('auth.errRequired');
      case 'email':
        return this.i18n.t('auth.errEmail');
      case 'minLength':
        return this.i18n.t('auth.errMinLength', { min: PASSWORD_MIN_LENGTH });
      case 'passwordMismatch':
        return this.i18n.t('auth.errMismatch');
      default:
        return err.message ?? '';
    }
  }

  protected readonly activeForm = computed(() =>
    this.isSignUp() ? this.signUpForm : this.signInForm
  );

  protected readonly submitLabel = computed(() => {
    if (this.loading()) return this.isSignUp() ? this.i18n.t('auth.creating') : this.i18n.t('auth.signingIn');
    return this.isSignUp() ? this.i18n.t('auth.createAccount') : this.i18n.t('auth.signInAction');
  });

  protected readonly recoverySubmitLabel = computed(() => {
    if (this.auth.passwordRecovery() || this.recoveryDone()) {
      return this.loading() ? this.i18n.t('auth.saving') : this.i18n.t('auth.savePassword');
    }
    return this.loading() ? this.i18n.t('auth.sending') : this.i18n.t('auth.sendLink');
  });

  close(event?: Event): void {
    this.haptics.pulseOnTouch('tap', event);
    this.dismissed.emit();
    this.dialogRef?.close();
  }

  setMode(nextMode: AuthMode): void {
    const targetSignUp = nextMode === 'signup';
    if (targetSignUp === this.isSignUp()) return;
    this.haptics.pulseOnTouch('tick');
    this.switchMode();
  }

  switchMode(): void {
    const carriedEmail = this.isSignUp()
      ? this.signUpModel().email
      : this.signInModel().email;

    const hadFocusedInput = typeof document !== 'undefined' && document.activeElement instanceof HTMLInputElement;
    if (hadFocusedInput) {
      (document.activeElement as HTMLInputElement).blur();
    }
    this.isSignUp.update((v) => !v);
    this.errorMsg.set('');
    this.successMsg.set('');
    this.showPassword.set(false);
    this.showConfirmPassword.set(false);
    this.signInForm().reset({ ...EMPTY_SIGN_IN, email: carriedEmail });
    this.signUpForm().reset({ ...EMPTY_SIGN_UP, email: carriedEmail });
    this.announce(this.isSignUp() ? this.i18n.t('auth.announceSignUp') : this.i18n.t('auth.announceSignIn'));
    if (hadFocusedInput) {
      this.focusTransitionTarget(this.isSignUp() ? 'auth-name' : 'auth-email');
    }
  }

  showReset(event?: Event): void {
    this.haptics.pulseOnTouch('tap', event);
    const carriedEmail = this.isSignUp()
      ? this.signUpModel().email
      : this.signInModel().email;
    this.errorMsg.set('');
    this.successMsg.set('');
    this.resetForm().reset({ email: carriedEmail });
    this.isReset.set(true);
    this.announce(this.i18n.t('auth.announceReset'));
    this.focusTransitionTarget('reset-email');
  }

  exitReset(event?: Event): void {
    this.haptics.pulseOnTouch('tap', event);
    const carriedEmail = this.resetModel().email;
    this.errorMsg.set('');
    this.successMsg.set('');
    this.isReset.set(false);
    this.isSignUp.set(false);
    this.signInForm().reset({ ...EMPTY_SIGN_IN, email: carriedEmail });
    this.announce(this.i18n.t('auth.announceBackSignIn'));
    this.focusTransitionTarget('auth-email');
  }

  togglePasswordVisibility(event?: Event): void {
    this.haptics.pulseOnTouch('tick', event);
    this.showPassword.update((v) => !v);
    this.announce(this.showPassword() ? this.i18n.t('auth.announcePwdVisible') : this.i18n.t('auth.announcePwdHidden'));
  }

  toggleConfirmVisibility(event?: Event): void {
    this.haptics.pulseOnTouch('tick', event);
    this.showConfirmPassword.update((v) => !v);
    this.announce(this.showConfirmPassword() ? this.i18n.t('auth.announceConfirmVisible') : this.i18n.t('auth.announceConfirmHidden'));
  }

  submitRecovery(event: Event): void {
    event.preventDefault();
    if (this.loading() || this.recoveryDone()) return;
    this.errorMsg.set('');
    this.successMsg.set('');

    if (this.auth.passwordRecovery()) {
      if (this.focusFirstInvalid([
        { field: this.recoveryForm.password, id: 'new-password', label: this.i18n.t('auth.newPassword') },
        { field: this.recoveryForm.confirmPassword, id: 'confirm-new-password', label: this.i18n.t('auth.confirmNewPassword') },
      ])) {
        return;
      }
      submit(this.recoveryForm, {
        action: async () => {
          this.loading.set(true);
          try {
            const result = await this.auth.updateRecoveredPassword(this.recoveryModel().password);
            this.recoveryModel.set(EMPTY_RECOVERY);
            if (result.error) {
              this.errorMsg.set(result.error);
            } else {
              this.recoveryDone.set(true);
              this.successMsg.set(this.i18n.t('auth.passwordUpdated'));
              this.closeTimer = setTimeout(() => this.close(), 1100);
            }
          } finally {
            this.loading.set(false);
          }
        },
      });
    } else {
      if (this.focusFirstInvalid([{ field: this.resetForm.email, id: 'reset-email', label: this.i18n.t('auth.email') }])) {
        return;
      }
      submit(this.resetForm, {
        action: async () => {
          this.loading.set(true);
          try {
            const result = await this.auth.requestPasswordReset(this.resetModel().email.trim());
            if (result.error) {
              this.errorMsg.set(result.error);
            } else {
              this.successMsg.set(this.i18n.t('auth.resetSent'));
            }
          } finally {
            this.loading.set(false);
          }
        },
      });
    }
  }

  async continueWithGoogle(event?: Event): Promise<void> {
    if (this.isBusy()) return;
    this.haptics.pulseOnTouch('action', event);
    this.errorMsg.set('');
    this.successMsg.set('');
    this.googleLoading.set(true);
    this.announce(this.i18n.t('auth.announceGoogle'));
    try {
      const result = await this.auth.signInWithGoogle();
      if (result.redirecting) return;
      this.googleLoading.set(false);
      if (result.error) {
        this.errorMsg.set(result.error);
      } else if (result.cancelled) {
        this.announce(this.i18n.t('auth.announceGoogleCancelled'));
      } else {
        this.close();
      }
    } catch {
      this.googleLoading.set(false);
      this.errorMsg.set(this.i18n.t('auth.genericFailure'));
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    if (this.isBusy()) return;
    this.errorMsg.set('');

    if (this.isSignUp()) {
      if (this.focusFirstInvalid([
        { field: this.signUpForm.name, id: 'auth-name', label: this.i18n.t('auth.fullName') },
        { field: this.signUpForm.email, id: 'auth-email', label: this.i18n.t('auth.email') },
        { field: this.signUpForm.password, id: 'auth-password', label: this.i18n.t('auth.password') },
        { field: this.signUpForm.confirmPassword, id: 'auth-confirm-password', label: this.i18n.t('auth.confirmPassword') },
      ])) {
        return;
      }
      this.handleSignUp();
    } else {
      if (this.focusFirstInvalid([
        { field: this.signInForm.email, id: 'auth-email', label: this.i18n.t('auth.email') },
        { field: this.signInForm.password, id: 'auth-password', label: this.i18n.t('auth.password') },
      ])) {
        return;
      }
      this.handleSignIn();
    }
  }

  /**
   * Highlights and focuses only the first invalid field on submit so empty forms
   * guide the user step by step instead of flooding every input with red errors.
   */
  private focusFirstInvalid(
    entries: readonly {
      field: () => { invalid: () => boolean; markAsTouched: () => void; errors: () => readonly { kind?: string; message?: string }[] };
      id: string;
      label: string;
    }[],
  ): boolean {
    const first = entries.find((entry) => entry.field().invalid());
    if (!first) return false;
    first.field().markAsTouched();
    const err = this.firstError(first.field().errors());
    this.announce(err ? `${first.label} : ${err}` : this.i18n.t('auth.errInvalidField', { label: first.label }));
    if (typeof document !== 'undefined') {
      document.getElementById(first.id)?.focus();
    }
    return true;
  }

  private focusInitialTarget(): void {
    if (typeof document === 'undefined') return;
    if (this.isCoarsePointer()) {
      // On touch devices, focus the heading so screen readers announce the dialog
      // without popping up the virtual keyboard before the user chooses a mode.
      document.getElementById('auth-dialog-title')?.focus();
      return;
    }
    const targetId = this.auth.passwordRecovery()
      ? 'new-password'
      : this.isReset()
        ? 'reset-email'
        : this.isSignUp()
          ? 'auth-name'
          : 'auth-email';
    document.getElementById(targetId)?.focus();
  }

  private focusTransitionTarget(desktopId: string): void {
    if (typeof document === 'undefined') return;
    const targetId = this.isCoarsePointer() ? 'auth-dialog-title' : desktopId;
    afterNextRender(() => document.getElementById(targetId)?.focus(), { injector: this.injector });
  }

  private isCoarsePointer(): boolean {
    return typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches ?? false);
  }

  private announce(message: string): void {
    this.liveAnnouncement.set('');
    queueMicrotask(() => this.liveAnnouncement.set(message));
  }

  private handleSignIn(): void {
    submit(this.signInForm, {
      action: async () => {
        const { email, password } = this.signInModel();
        this.loading.set(true);
        try {
          const result = await this.auth.signIn(email, password);
          if (result.error) {
            this.errorMsg.set(result.error);
          } else {
            this.close();
          }
        } finally {
          this.loading.set(false);
        }
      },
    });
  }

  private handleSignUp(): void {
    submit(this.signUpForm, {
      action: async () => {
        const { email, password, name } = this.signUpModel();
        this.loading.set(true);
        try {
          const result = await this.auth.signUp(email, password, name);
          if (result.error) {
            this.errorMsg.set(result.error);
          } else {
            this.successMsg.set(this.i18n.t('auth.accountCreated'));
            this.signUpModel.set({ ...EMPTY_SIGN_UP, email });
            if (this.auth.isAuthenticated()) this.close();
          }
        } finally {
          this.loading.set(false);
        }
      },
    });
  }
}
