import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import {
  FormField,
  email,
  form,
  required,
  minLength,
  submit,
  validate,
} from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../../services/auth.service';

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
  imports: [
    FormField,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  template: `
    <div class="auth-header">
      <div class="auth-badge" aria-hidden="true">
        <mat-icon>{{ headerIcon() }}</mat-icon>
      </div>
      <button
        matIconButton
        type="button"
        class="close-btn"
        (click)="close()"
        aria-label="Fermer"
      >
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <h2 mat-dialog-title class="auth-title">
      {{ auth.passwordRecovery() ? 'Nouveau mot de passe' : isReset() ? 'Réinitialiser le mot de passe' : isSignUp() ? 'Créer un compte' : 'Connexion' }}
    </h2>

    <mat-dialog-content class="auth-content">
      <p class="auth-subtitle">
        {{ auth.passwordRecovery() ? 'Choisissez un nouveau mot de passe.' : isReset() ? 'Recevez un lien de réinitialisation par email.' : isSignUp() ? 'Rejoignez Prism et préparez vos entretiens' : 'Bon retour ! Connectez-vous à votre compte' }}
      </p>

      @if (successMsg()) {
        <div class="feedback-banner feedback-banner--success" role="status">
          <mat-icon aria-hidden="true">check_circle</mat-icon>
          <span>{{ successMsg() }}</span>
        </div>
      }

      @if (errorMsg()) {
        <div class="feedback-banner feedback-banner--error" role="alert">
          <mat-icon aria-hidden="true">error_outline</mat-icon>
          <span>{{ errorMsg() }}</span>
        </div>
      }

      @if (auth.passwordRecovery() || isReset()) {
        <form (submit)="submitRecovery($event)" class="auth-form" novalidate>
          @if (auth.passwordRecovery()) {
            <mat-form-field appearance="outline">
              <mat-label>Nouveau mot de passe</mat-label>
              <input
                matInput
                id="new-password"
                type="password"
                autocomplete="new-password"
                [formField]="recoveryForm.password"
              />
              @if (recoveryForm.password().touched() && recoveryForm.password().invalid()) {
                @for (error of recoveryForm.password().errors(); track error.kind) {
                  <mat-error>{{ error.message }}</mat-error>
                }
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Confirmer le nouveau mot de passe</mat-label>
              <input
                matInput
                id="confirm-new-password"
                type="password"
                autocomplete="new-password"
                [formField]="recoveryForm.confirmPassword"
              />
              @if (recoveryForm.confirmPassword().touched() && recoveryForm.confirmPassword().invalid()) {
                @for (error of recoveryForm.confirmPassword().errors(); track error.kind) {
                  <mat-error>{{ error.message }}</mat-error>
                }
              }
            </mat-form-field>
          } @else {
            <mat-form-field appearance="outline">
              <mat-label>Email</mat-label>
              <input
                matInput
                id="reset-email"
                type="email"
                autocomplete="email"
                [formField]="resetForm.email"
              />
              @if (resetForm.email().touched() && resetForm.email().invalid()) {
                @for (error of resetForm.email().errors(); track error.kind) {
                  <mat-error>{{ error.message }}</mat-error>
                }
              }
            </mat-form-field>
          }

          <button matButton="filled" type="submit" class="submit-btn" [disabled]="loading()">
            {{ loading() ? 'Chargement...' : auth.passwordRecovery() ? 'Enregistrer' : 'Envoyer le lien' }}
          </button>

          @if (!auth.passwordRecovery()) {
            <button matButton="text" type="button" (click)="isReset.set(false)" [disabled]="loading()">
              Retour à la connexion
            </button>
          }
        </form>
      } @else {
        <form (submit)="onSubmit($event)" class="auth-form" novalidate>
          @if (isSignUp()) {
            <mat-form-field appearance="outline">
              <mat-label>Nom complet</mat-label>
              <input
                matInput
                id="auth-name"
                type="text"
                [formField]="signUpForm.name"
                placeholder="Votre nom"
                autocomplete="name"
              />
              @if (signUpForm.name().touched() && signUpForm.name().invalid()) {
                @for (error of signUpForm.name().errors(); track error.kind) {
                  <mat-error>{{ error.message }}</mat-error>
                }
              }
            </mat-form-field>
          }

          @let af = activeForm();

          <mat-form-field appearance="outline">
            <mat-label>Email</mat-label>
            <input
              matInput
              id="auth-email"
              type="email"
              [formField]="af.email"
              placeholder="vous@example.com"
              autocomplete="email"
            />
            @if (af.email().touched() && af.email().invalid()) {
              @for (error of af.email().errors(); track error.kind) {
                <mat-error>{{ error.message }}</mat-error>
              }
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Mot de passe</mat-label>
            <input
              matInput
              id="auth-password"
              type="password"
              [formField]="af.password"
              placeholder="••••••••"
              [attr.autocomplete]="isSignUp() ? 'new-password' : 'current-password'"
            />
            @if (af.password().touched() && af.password().invalid()) {
              @for (error of af.password().errors(); track error.kind) {
                <mat-error>{{ error.message }}</mat-error>
              }
            }
          </mat-form-field>

          @if (isSignUp()) {
            <mat-form-field appearance="outline">
              <mat-label>Confirmer le mot de passe</mat-label>
              <input
                matInput
                id="auth-confirm-password"
                type="password"
                [formField]="signUpForm.confirmPassword"
                placeholder="••••••••"
                autocomplete="new-password"
              />
              @if (signUpForm.confirmPassword().touched() && signUpForm.confirmPassword().invalid()) {
                @for (error of signUpForm.confirmPassword().errors(); track error.kind) {
                  <mat-error>{{ error.message }}</mat-error>
                }
              }
            </mat-form-field>
          }

          <button matButton="filled" type="submit" class="submit-btn" [disabled]="loading()">
            {{ submitLabel() }}
          </button>
        </form>

        <div class="auth-footer">
          @if (!isSignUp()) {
            <button matButton="text" type="button" (click)="showReset()">
              Mot de passe oublié ?
            </button>
          }
          <p class="switch-row">
            <span>{{ isSignUp() ? 'Déjà un compte ?' : "Pas encore de compte ?" }}</span>
            <button matButton="text" type="button" (click)="switchMode()">
              {{ isSignUp() ? 'Se connecter' : "S'inscrire" }}
            </button>
          </p>
        </div>
      }
    </mat-dialog-content>
  `,
  styles: `
    .auth-header {
      position: relative;
      display: flex;
      justify-content: center;
      padding: 1.5rem 1.5rem 0;
    }

    .auth-badge {
      width: 48px;
      height: 48px;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .close-btn {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
    }

    .auth-title {
      text-align: center;
      margin: 0.75rem 0 0;
      padding: 0 1.5rem;
      font-family: var(--prism-font-display);
      font-size: 1.375rem;
      font-weight: 600;
    }

    .auth-content {
      padding-top: 0.5rem !important;
      padding-bottom: 1.5rem !important;
    }

    .auth-subtitle {
      margin: 0 0 1.25rem;
      text-align: center;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }

    .feedback-banner {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      margin-bottom: 1rem;
      border-radius: var(--mat-sys-corner-medium);
      font: var(--mat-sys-body-medium);
    }

    .feedback-banner mat-icon {
      font-size: 1.125rem;
      width: 1.125rem;
      height: 1.125rem;
      flex-shrink: 0;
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
      gap: 0.375rem;
    }

    .auth-form mat-form-field {
      width: 100%;
    }

    .submit-btn {
      width: 100%;
      height: 44px;
      margin-top: 0.5rem;
    }

    .auth-footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      margin-top: 0.75rem;
    }

    .switch-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.25rem;
      margin: 0;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class AuthModalComponent {
  readonly auth = inject(AuthService);
  private readonly dialogRef = inject(MatDialogRef<AuthModalComponent>, { optional: true });

  readonly dismissed = output<void>();

  readonly isSignUp = signal(false);
  readonly isReset = signal(false);
  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly successMsg = signal('');

  readonly headerIcon = computed(() => {
    if (this.auth.passwordRecovery() || this.isReset()) return 'lock_reset';
    return this.isSignUp() ? 'person_add' : 'login';
  });

  private readonly signInModel = signal<SignInModel>(EMPTY_SIGN_IN);
  private readonly signUpModel = signal<SignUpModel>(EMPTY_SIGN_UP);
  private readonly recoveryModel = signal<RecoveryModel>(EMPTY_RECOVERY);
  private readonly resetModel = signal<ResetModel>(EMPTY_RESET);

  protected readonly signInForm = form(this.signInModel, (s) => {
    required(s.email, { message: 'Email requis' });
    email(s.email, { message: 'Email invalide' });
    required(s.password, { message: 'Mot de passe requis' });
  });

  protected readonly signUpForm = form(this.signUpModel, (s) => {
    required(s.name, { message: 'Le nom est requis' });
    required(s.email, { message: 'Email requis' });
    email(s.email, { message: 'Email invalide' });
    required(s.password, { message: 'Mot de passe requis' });
    minLength(s.password, 12, { message: '12 caractères minimum' });
    required(s.confirmPassword, { message: 'Confirmez le mot de passe' });
    validate(s.confirmPassword, ({ value, valueOf }) =>
      value() !== valueOf(s.password)
        ? { kind: 'passwordMismatch', message: 'Les mots de passe ne correspondent pas' }
        : null
    );
  });

  protected readonly recoveryForm = form(this.recoveryModel, (s) => {
    required(s.password, { message: 'Mot de passe requis' });
    minLength(s.password, 12, { message: '12 caractères minimum' });
    required(s.confirmPassword, { message: 'Confirmez le mot de passe' });
    validate(s.confirmPassword, ({ value, valueOf }) =>
      value() !== valueOf(s.password)
        ? { kind: 'passwordMismatch', message: 'Les mots de passe ne correspondent pas' }
        : null
    );
  });

  protected readonly resetForm = form(this.resetModel, (s) => {
    required(s.email, { message: 'Email requis' });
    email(s.email, { message: 'Email invalide' });
  });

  protected readonly activeForm = computed(() =>
    this.isSignUp() ? this.signUpForm : this.signInForm
  );

  protected readonly submitLabel = computed(() => {
    if (this.loading()) return 'Chargement...';
    return this.isSignUp() ? 'Créer mon compte' : 'Se connecter';
  });

  close(): void {
    this.dismissed.emit();
    this.dialogRef?.close();
  }

  showReset(): void {
    this.errorMsg.set('');
    this.successMsg.set('');
    this.resetModel.set({ email: this.signInModel().email });
    this.isReset.set(true);
  }

  submitRecovery(event: Event): void {
    event.preventDefault();
    if (this.loading()) return;
    this.errorMsg.set('');
    this.successMsg.set('');

    if (this.auth.passwordRecovery()) {
      submit(this.recoveryForm, {
        action: async () => {
          this.loading.set(true);
          try {
            const result = await this.auth.updateRecoveredPassword(this.recoveryModel().password);
            if (result.error) this.errorMsg.set(result.error);
            this.recoveryModel.set(EMPTY_RECOVERY);
          } finally {
            this.loading.set(false);
          }
        },
      });
    } else {
      submit(this.resetForm, {
        action: async () => {
          this.loading.set(true);
          try {
            const result = await this.auth.requestPasswordReset(this.resetModel().email.trim());
            if (result.error) this.errorMsg.set(result.error);
            else this.successMsg.set('Si le compte existe, un lien de réinitialisation vous sera envoyé.');
          } finally {
            this.loading.set(false);
          }
        },
      });
    }
  }

  switchMode(): void {
    this.isSignUp.update((v) => !v);
    this.errorMsg.set('');
    this.successMsg.set('');
    this.signInModel.set(EMPTY_SIGN_IN);
    this.signUpModel.set(EMPTY_SIGN_UP);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.errorMsg.set('');

    if (this.isSignUp()) {
      this.handleSignUp();
    } else {
      this.handleSignIn();
    }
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
            this.successMsg.set('Compte créé ! Vérifiez votre email pour confirmer votre inscription.');
            this.signUpModel.set(EMPTY_SIGN_UP);
            if (this.auth.isAuthenticated()) this.close();
          }
        } finally {
          this.loading.set(false);
        }
      },
    });
  }
}
