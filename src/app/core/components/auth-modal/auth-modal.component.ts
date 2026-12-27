import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MaterialDialogDirective } from '@shared/directives/material-dialog.directive';
import {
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
import { LucideDynamicIcon } from '@lucide/angular';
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

const EMPTY_SIGN_IN: SignInModel = { email: '', password: '' };
const EMPTY_SIGN_UP: SignUpModel = { name: '', email: '', password: '', confirmPassword: '' };

@Component({
  selector: 'app-auth-modal',
  imports: [FormField, LucideDynamicIcon, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MaterialDialogDirective],
  template: `
    <ng-template [appMaterialDialog]="{ width: '384px', ariaLabelledBy: 'auth-title', role: 'dialog', autoFocus: 'first-tabbable' }" (appDialogDismissed)="dismissed.emit()">
      <div mat-dialog-content class="dialog-content">
        <div class="dialog-close"><button matIconButton
          type="button"
          (click)="dismissed.emit()"
          aria-label="Fermer"
        >
          <svg lucideIcon="x" class="w-4 h-4" />
        </button></div>

        <div class="flex flex-col items-center text-center mb-6">
          <div
            class="w-12 h-12 rounded-full flex items-center justify-center mb-3"
            style="background: var(--color-accent-soft); color: var(--color-accent)"
          >
            <svg [lucideIcon]="isSignUp() ? 'user-plus' : 'log-in'" class="w-6 h-6" />
          </div>
          <h2
            id="auth-title"
            class="text-xl font-bold tracking-tight"
            style="font-family: var(--font-display); color: var(--color-text-primary)"
          >
            {{ auth.passwordRecovery() ? 'Nouveau mot de passe' : isReset() ? 'Réinitialiser le mot de passe' : isSignUp() ? 'Créer un compte' : 'Connexion' }}
          </h2>
          <p class="mt-1 text-sm" style="color: var(--color-text-muted)">
            {{ auth.passwordRecovery() ? 'Choisissez un nouveau mot de passe.' : isReset() ? 'Recevez un lien de réinitialisation par email.' : isSignUp() ? 'Rejoignez Prism et préparez vos entretiens' : 'Bon retour ! Connectez-vous à votre compte' }}
          </p>
        </div>

        @if (successMsg()) {
          <div
            class="mb-4 px-4 py-2.5 rounded-lg text-sm text-center flex items-center justify-center gap-2"
            style="background: var(--color-success-soft); color: var(--color-success)"
            role="status"
          >
            <svg lucideIcon="circle-check-big" class="w-4 h-4" />
            {{ successMsg() }}
          </div>
        }

        @if (errorMsg()) {
          <div
            class="mb-4 px-4 py-2.5 rounded-lg text-sm text-center"
            style="background: var(--color-error-soft); color: var(--color-error)"
            role="alert"
          >
            {{ errorMsg() }}
          </div>
        }

        @if (auth.passwordRecovery() || isReset()) {
          <form (submit)="submitRecovery($event)" class="flex flex-col gap-4">
            @if (auth.passwordRecovery()) {
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Nouveau mot de passe</mat-label>
                  <input matInput id="new-password" type="password"
                required minlength="12" autocomplete="new-password" [value]="newPassword()" (input)="setNewPassword($event)" />
                </mat-form-field>
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Confirmer le nouveau mot de passe</mat-label>
                  <input matInput id="confirm-new-password" type="password"
                required minlength="12" autocomplete="new-password" [value]="confirmNewPassword()" (input)="setConfirmNewPassword($event)" />
                </mat-form-field>
            } @else {
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Email</mat-label>
                  <input matInput id="reset-email" type="email"
                required autocomplete="email" [value]="resetEmail()" (input)="setResetEmail($event)" />
                </mat-form-field>
            }
            <button matButton="filled" type="submit" [disabled]="loading()" class="w-full mt-3">
              {{ loading() ? 'Chargement...' : auth.passwordRecovery() ? 'Enregistrer' : 'Envoyer le lien' }}
            </button>
            @if (!auth.passwordRecovery()) {
              <button matButton="text" type="button" (click)="isReset.set(false)" [disabled]="loading()">Retour à la connexion</button>
            }
          </form>
        } @else {
        <form (submit)="onSubmit($event)">
          <div class="flex flex-col gap-4">
            @if (isSignUp()) {
              <div class="flex flex-col gap-1.5">
                <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Nom complet</mat-label>
                  <input matInput
                  id="auth-name"
                  type="text"
                  [formField]="signUpForm.name"
                  placeholder="Votre nom"
                  autocomplete="name"
                />
                </mat-form-field>
                @if (signUpForm.name().touched() && signUpForm.name().invalid()) {
                  @for (error of signUpForm.name().errors(); track error.kind) {
                    <span class="text-xs" style="color: var(--color-error)" role="alert">{{ error.message }}</span>
                  }
                }
              </div>
            }

            @let af = activeForm();

            <div class="flex flex-col gap-1.5">
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Email</mat-label>
                  <input matInput
                id="auth-email"
                type="email"
                [formField]="af.email"
                placeholder="vous@example.com"
                autocomplete="email"
              />
                </mat-form-field>
              @if (af.email().touched() && af.email().invalid()) {
                @for (error of af.email().errors(); track error.kind) {
                  <span class="text-xs" style="color: var(--color-error)" role="alert">{{ error.message }}</span>
                }
              }
            </div>

            <div class="flex flex-col gap-1.5">
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Mot de passe</mat-label>
                  <input matInput
                id="auth-password"
                type="password"
                [formField]="af.password"
                placeholder="••••••••"
                [attr.autocomplete]="isSignUp() ? 'new-password' : 'current-password'"
              />
                </mat-form-field>
              @if (af.password().touched() && af.password().invalid()) {
                @for (error of af.password().errors(); track error.kind) {
                  <span class="text-xs" style="color: var(--color-error)" role="alert">{{ error.message }}</span>
                }
              }
            </div>

            @if (isSignUp()) {
              <div class="flex flex-col gap-1.5">
                <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Confirmer le mot de passe</mat-label>
                  <input matInput
                  id="auth-confirm-password"
                  type="password"
                  [formField]="signUpForm.confirmPassword"
                  placeholder="••••••••"
                  autocomplete="new-password"
                />
                </mat-form-field>
                @if (signUpForm.confirmPassword().touched() && signUpForm.confirmPassword().invalid()) {
                  @for (error of signUpForm.confirmPassword().errors(); track error.kind) {
                    <span class="text-xs" style="color: var(--color-error)" role="alert">{{ error.message }}</span>
                  }
                }
              </div>
            }
          </div>

          <button matButton="filled"
            type="submit"
            [disabled]="loading()"
           class="w-full mt-3">
            {{ submitLabel() }}
          </button>
        </form>

        @if (!isSignUp()) {
          <button matButton="text" type="button" (click)="showReset()">Mot de passe oublié ?</button>
        }
        <p class="mt-5 text-center text-sm" style="color: var(--color-text-muted)">
          {{ isSignUp() ? 'Déjà un compte ?' : "Pas encore de compte ?" }}
          <button matButton="text" type="button"
            (click)="switchMode()"
          >
            {{ isSignUp() ? 'Se connecter' : "S'inscrire" }}
          </button>
        </p>
        }
      </div>
    </ng-template>
  `,
  styles: `
    .dialog-content { position: relative; padding-top: 16px; padding-bottom: 24px; }
    .dialog-close { display: flex; justify-content: flex-end; }
  `,
})
export class AuthModalComponent {
  readonly auth = inject(AuthService);

  readonly dismissed = output<void>();

  readonly isSignUp = signal(false);
  readonly isReset = signal(false);
  readonly resetEmail = signal('');
  readonly newPassword = signal('');
  readonly confirmNewPassword = signal('');

  showReset(): void {
    this.errorMsg.set('');
    this.successMsg.set('');
    this.resetEmail.set(this.signInModel().email);
    this.isReset.set(true);
  }

  setResetEmail(event: Event): void { this.resetEmail.set((event.target as HTMLInputElement).value); }
  setNewPassword(event: Event): void { this.newPassword.set((event.target as HTMLInputElement).value); }
  setConfirmNewPassword(event: Event): void { this.confirmNewPassword.set((event.target as HTMLInputElement).value); }

  async submitRecovery(event: Event): Promise<void> {
    event.preventDefault();
    if (this.loading()) return;
    this.errorMsg.set('');
    this.successMsg.set('');
    if (this.auth.passwordRecovery() && this.newPassword() !== this.confirmNewPassword()) {
      this.errorMsg.set('Les mots de passe ne correspondent pas.');
      return;
    }
    this.loading.set(true);
    const recovering = this.auth.passwordRecovery();
    try {
      const result = recovering
        ? await this.auth.updateRecoveredPassword(this.newPassword())
        : await this.auth.requestPasswordReset(this.resetEmail().trim());
      if (result.error) this.errorMsg.set(result.error);
      else if (!recovering) this.successMsg.set('Si le compte existe, un lien de réinitialisation vous sera envoyé.');
      this.newPassword.set('');
      this.confirmNewPassword.set('');
    } finally { this.loading.set(false); }
  }
  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly successMsg = signal('');

  private readonly signInModel = signal<SignInModel>(EMPTY_SIGN_IN);
  private readonly signUpModel = signal<SignUpModel>(EMPTY_SIGN_UP);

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

  protected readonly activeForm = computed(() =>
    this.isSignUp() ? this.signUpForm : this.signInForm
  );

  protected readonly submitLabel = computed(() => {
    if (this.loading()) return 'Chargement...';
    return this.isSignUp() ? 'Créer mon compte' : 'Se connecter';
  });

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
            this.dismissed.emit();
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
            if (this.auth.isAuthenticated()) this.dismissed.emit();
          }
        } finally {
          this.loading.set(false);
        }
      },
    });
  }
}