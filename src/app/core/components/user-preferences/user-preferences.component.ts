import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { AuthService } from '../../services/auth.service';
import { ThemeService, ThemeOption } from '../../services/theme.service';
import type { InterviewCategory } from '../../models/interview.models';

export interface UserPreferencesDialogData {
  categories: InterviewCategory[];
}

interface ProfileModel {
  name: string;
}

const EMPTY_PROFILE: ProfileModel = { name: '' };

@Component({
  selector: 'app-user-preferences',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    MatButtonModule,
    MatChipsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatTabsModule,
  ],
  template: `
    <div class="prefs-header">
      <div class="prefs-title-group">
        <div class="prefs-badge" aria-hidden="true">
          <mat-icon>settings</mat-icon>
        </div>
        <h2 mat-dialog-title class="prefs-title">Préférences</h2>
      </div>
      <button
        matIconButton
        type="button"
        (click)="close()"
        aria-label="Fermer"
      >
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content class="prefs-content">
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

      <mat-tab-group animationDuration="180ms">
        <!-- Profile Tab -->
        <mat-tab label="Profil">
          <form class="tab-panel" (submit)="saveProfile(); $event.preventDefault()">
            <mat-form-field appearance="outline">
              <mat-label>Nom complet</mat-label>
              <input
                matInput
                id="prefs-name"
                type="text"
                [formField]="profileForm.name"
                placeholder="Votre nom"
              />
              @if (profileForm.name().touched() && profileForm.name().invalid()) {
                @for (error of profileForm.name().errors(); track error.kind) {
                  <mat-error>{{ error.message }}</mat-error>
                }
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Email</mat-label>
              <input
                matInput
                id="prefs-email"
                type="email"
                [value]="user()?.email ?? ''"
                readonly
              />
              <mat-hint>Non modifiable</mat-hint>
            </mat-form-field>

            <button matButton="filled" type="submit" class="save-btn" [disabled]="loading()">
              {{ loading() ? 'Chargement...' : 'Enregistrer' }}
            </button>
          </form>
        </mat-tab>

        <!-- Theme Tab -->
        <mat-tab label="Thème">
          <div class="tab-panel theme-list" role="radiogroup" aria-label="Choix du thème">
            @for (opt of themeOptions; track opt.value) {
              <button
                type="button"
                role="radio"
                class="theme-option"
                [class.theme-option--active]="theme() === opt.value"
                [attr.aria-checked]="theme() === opt.value"
                (click)="setTheme(opt.value)"
              >
                <mat-icon class="theme-option-icon" aria-hidden="true">{{ opt.icon }}</mat-icon>
                <div class="theme-option-copy">
                  <span class="theme-option-label">{{ opt.label }}</span>
                  <span class="theme-option-desc">{{ opt.description }}</span>
                </div>
                @if (theme() === opt.value) {
                  <mat-icon class="theme-option-check" aria-hidden="true">check</mat-icon>
                }
              </button>
            }
          </div>
        </mat-tab>

        <!-- Stack Tab -->
        <mat-tab label="Stack">
          <div class="tab-panel">
            <p class="stack-hint">
              Sélectionnez vos technologies — vos choix sont triés par priorité et les autres restent accessibles.
            </p>

            @if (selectedCategories().length > 0) {
              <div class="stack-group">
                <p class="stack-group-label">Sélectionnées</p>
                <mat-chip-listbox multiple aria-label="Technologies sélectionnées">
                  @for (cat of selectedCategories(); track cat.id) {
                    <mat-chip-option [selected]="true" (click)="toggleStack(cat.id)">
                      {{ cat.title }}
                    </mat-chip-option>
                  }
                </mat-chip-listbox>
              </div>
            }

            @if (unselectedCategories().length > 0) {
              <div class="stack-group">
                <p class="stack-group-label">Autres</p>
                <mat-chip-listbox multiple aria-label="Autres technologies">
                  @for (cat of unselectedCategories(); track cat.id) {
                    <mat-chip-option [selected]="false" (click)="toggleStack(cat.id)">
                      {{ cat.title }}
                    </mat-chip-option>
                  }
                </mat-chip-listbox>
              </div>
            }

            @if (selectedStack().length === 0) {
              <p class="stack-empty">Aucune sélection — toutes les catégories sont affichées.</p>
            }

            <button matButton="outlined" type="button" class="clear-stack-btn" (click)="clearStack()">
              Tout afficher
            </button>
          </div>
        </mat-tab>
      </mat-tab-group>
    </mat-dialog-content>
  `,
  styles: `
    .prefs-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.25rem 1.25rem 0.5rem 1.5rem;
    }

    .prefs-title-group {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .prefs-badge {
      width: 40px;
      height: 40px;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .prefs-title {
      margin: 0;
      padding: 0;
      font-family: var(--prism-font-display);
      font-size: 1.375rem;
      font-weight: 600;
    }

    .prefs-content {
      padding-top: 0.5rem !important;
      padding-bottom: 1.5rem !important;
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

    .tab-panel {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding-top: 1.25rem;
    }

    .tab-panel mat-form-field {
      width: 100%;
    }

    .save-btn {
      width: 100%;
      height: 44px;
      margin-top: 0.25rem;
    }

    .theme-list {
      gap: 0.625rem;
    }

    .theme-option {
      display: flex;
      align-items: center;
      gap: 1rem;
      width: 100%;
      padding: 0.875rem 1rem;
      border-radius: var(--mat-sys-corner-medium);
      border: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-lowest);
      color: var(--mat-sys-on-surface);
      text-align: left;
      cursor: pointer;
      transition: background-color 150ms ease, border-color 150ms ease;
    }

    .theme-option:hover {
      background: var(--mat-sys-surface-container);
    }

    .theme-option--active {
      border-color: var(--mat-sys-primary);
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
    }

    .theme-option-icon {
      color: var(--mat-sys-on-surface-variant);
    }

    .theme-option--active .theme-option-icon,
    .theme-option-check {
      color: var(--mat-sys-primary);
    }

    .theme-option-copy {
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .theme-option-label {
      font: var(--mat-sys-title-small);
    }

    .theme-option-desc {
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
    }

    .theme-option--active .theme-option-desc {
      color: var(--mat-sys-on-primary-container);
    }

    .stack-hint {
      margin: 0;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }

    .stack-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .stack-group-label {
      margin: 0;
      font: var(--mat-sys-label-medium);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--mat-sys-on-surface-variant);
    }

    .stack-empty {
      margin: 0.25rem 0 0;
      text-align: center;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
    }

    .clear-stack-btn {
      width: 100%;
      margin-top: 0.5rem;
    }
  `,
})
export class UserPreferencesComponent {
  private readonly auth = inject(AuthService);
  private readonly themeService = inject(ThemeService);
  private readonly dialogRef = inject(MatDialogRef<UserPreferencesComponent>, { optional: true });
  private readonly dialogData = inject<UserPreferencesDialogData | null>(MAT_DIALOG_DATA, { optional: true });

  readonly categories = input<InterviewCategory[]>([]);
  readonly dismissed = output<void>();

  readonly user = this.auth.user;
  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly successMsg = signal('');

  readonly themeOptions: { value: ThemeOption; label: string; description: string; icon: string }[] = [
    { value: 'light', label: 'Clair', description: 'Mode jour', icon: 'light_mode' },
    { value: 'dark', label: 'Sombre', description: 'Mode nuit', icon: 'dark_mode' },
    { value: 'system', label: 'Système', description: 'Suit votre OS', icon: 'desktop_windows' },
  ];

  private readonly profileModel = signal<ProfileModel>(EMPTY_PROFILE);
  readonly profileForm = form(this.profileModel, (s) => {
    required(s.name, { message: 'Le nom est requis' });
  });

  readonly allCategories = computed(() => this.dialogData?.categories ?? this.categories());

  private readonly _selectedStack = signal<string[]>([]);
  readonly selectedStack = this._selectedStack.asReadonly();

  readonly selectedCategories = computed(() =>
    this.allCategories().filter(c => this._selectedStack().includes(c.id))
  );

  readonly unselectedCategories = computed(() =>
    this.allCategories().filter(c => !this._selectedStack().includes(c.id))
  );

  readonly theme = this.themeService.theme;
  readonly isStackSelected = (id: string) => this._selectedStack().includes(id);

  private readonly destroyRef = inject(DestroyRef);
  private feedbackTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    const meta = this.user()?.user_metadata;
    if (meta?.['name']) {
      this.profileModel.set({ name: meta['name'] as string });
    }
    this._selectedStack.set([...this.auth.stack()]);
    this.destroyRef.onDestroy(() => {
      if (this.feedbackTimer !== undefined) clearTimeout(this.feedbackTimer);
    });
  }

  close(): void {
    this.dismissed.emit();
    this.dialogRef?.close();
  }

  toggleStack(id: string): void {
    this._selectedStack.update(stack =>
      stack.includes(id) ? stack.filter(s => s !== id) : [...stack, id]
    );
    this.saveStack();
  }

  clearStack(): void {
    this._selectedStack.set([]);
    this.saveStack();
  }

  private saveStack(): void {
    void this.auth.updateProfile(this.profileModel().name, this._selectedStack());
  }

  setTheme(option: ThemeOption): void { this.themeService.setTheme(option); }

  saveProfile(): void {
    this.errorMsg.set('');
    submit(this.profileForm, {
      action: async () => {
        this.loading.set(true);
        try {
          const result = await this.auth.updateProfile(this.profileModel().name, this._selectedStack());
          if (result.error) {
            this.errorMsg.set(result.error);
          } else {
            this.successMsg.set('Profil mis à jour !');
            if (this.feedbackTimer !== undefined) clearTimeout(this.feedbackTimer);
            this.feedbackTimer = setTimeout(() => this.successMsg.set(''), 2000);
          }
        } finally {
          this.loading.set(false);
        }
      },
    });
  }
}
