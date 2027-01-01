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
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { AuthService } from '../../services/auth.service';
import { Haptics } from '../../services/haptics';
import { LocaleService } from '../../services/locale.service';
import { ThemeService, ThemeOption } from '../../services/theme.service';
import type { Locale } from '@shared/i18n/translations';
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
  host: {
    '(pointerdown)': 'haptics.notePointer($event)',
    '(keydown)': 'haptics.noteKeyboard()',
  },
  imports: [
    FormField,
    MatButtonModule,
    MatButtonToggleModule,
    MatChipsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTabsModule,
  ],
  template: `
    <div class="sheet-handle" aria-hidden="true"></div>

    <div class="prefs-header">
      <div class="prefs-title-group">
        <div class="prefs-badge" aria-hidden="true">
          @if (userInitial()) {
            <span class="prefs-initial">{{ userInitial() }}</span>
          } @else {
            <mat-icon>settings</mat-icon>
          }
        </div>
        <div class="prefs-title-copy">
          <h2 mat-dialog-title id="prefs-dialog-title" class="prefs-title" tabindex="-1">{{ i18n.t('prefs.title') }}</h2>
          @if (user()?.email; as email) {
            <p id="prefs-dialog-subtitle" class="prefs-email">{{ email }}</p>
          }
        </div>
      </div>
      <button
        matIconButton
        type="button"
        class="close-btn"
        (click)="close($event)"
        [attr.aria-label]="i18n.t('prefs.closeAria')"
      >
        <mat-icon aria-hidden="true">close</mat-icon>
      </button>
    </div>

    <mat-dialog-content class="prefs-content">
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

      <mat-tab-group [animationDuration]="tabAnimationDuration()">
        <!-- Profile Tab -->
        <mat-tab [label]="i18n.t('prefs.tabProfile')">
          <form class="tab-panel" (submit)="saveProfile($event)" [attr.aria-busy]="loading()" novalidate>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>{{ i18n.t('auth.fullName') }}</mat-label>
              <input
                matInput
                id="prefs-name"
                type="text"
                autocomplete="name"
                autocapitalize="words"
                enterkeyhint="done"
                [formField]="profileForm.name"
                [placeholder]="i18n.t('auth.namePlaceholder')"
              />
              @if (profileForm.name().touched() && profileForm.name().invalid()) {
                <mat-error>{{ i18n.t('prefs.nameRequired') }}</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ i18n.t('auth.email') }}</mat-label>
              <input
                matInput
                id="prefs-email"
                type="email"
                [value]="user()?.email ?? ''"
                readonly
              />
              <mat-hint>{{ i18n.t('prefs.notEditable') }}</mat-hint>
            </mat-form-field>

            <button
              matButton="filled"
              type="submit"
              class="save-btn"
              [disabled]="loading()"
              [attr.aria-busy]="loading()"
            >
              @if (loading()) {
                <mat-spinner diameter="18" class="btn-spinner" aria-hidden="true" />
              }
              <span>{{ loading() ? i18n.t('prefs.saving') : i18n.t('prefs.save') }}</span>
            </button>
          </form>
        </mat-tab>

        <!-- Appearance Tab (Theme & Language) -->
        <mat-tab [label]="i18n.t('prefs.tabAppearance')">
          <div class="tab-panel">
            <p class="stack-group-label">{{ i18n.t('prefs.themeTitle') }}</p>
            <p class="theme-hint">
              {{ i18n.t('prefs.themeHint') }}
            </p>

            <mat-button-toggle-group
              class="theme-toggle-group"
              [value]="theme()"
              (change)="setTheme($event.value)"
              hideSingleSelectionIndicator
              [attr.aria-label]="i18n.t('prefs.themeAria')"
            >
              @for (opt of themeOptions(); track opt.value) {
                <mat-button-toggle [value]="opt.value">
                  <mat-icon class="theme-toggle-icon" aria-hidden="true">{{ opt.icon }}</mat-icon>
                  <span>{{ opt.label }}</span>
                </mat-button-toggle>
              }
            </mat-button-toggle-group>

            <p class="theme-active-desc" aria-live="polite" aria-atomic="true">{{ activeThemeDescription() }}</p>

            <div class="appearance-section">
              <p class="stack-group-label">{{ i18n.t('lang.sectionTitle') }}</p>
              <p class="theme-hint">{{ i18n.t('lang.sectionHint') }}</p>

              <mat-button-toggle-group
                class="theme-toggle-group"
                [value]="i18n.locale()"
                (change)="setLocale($event.value)"
                hideSingleSelectionIndicator
                [attr.aria-label]="i18n.t('prefs.languageAria')"
              >
                <mat-button-toggle value="fr" lang="fr">{{ i18n.t('lang.fr') }}</mat-button-toggle>
                <mat-button-toggle value="en" lang="en">{{ i18n.t('lang.en') }}</mat-button-toggle>
              </mat-button-toggle-group>
            </div>
          </div>
        </mat-tab>

        <!-- Stack Tab -->
        <mat-tab [label]="i18n.t('prefs.tabStack')">
          <div class="tab-panel">
            <div class="stack-header-row">
              <p class="stack-hint">
                {{ i18n.t('prefs.stackHint') }}
              </p>
              @if (stackStatus(); as status) {
                <span class="stack-status" role="status" aria-live="polite" aria-atomic="true">{{ status }}</span>
              }
            </div>

            @if (selectedCategories().length > 0) {
              <div class="stack-group">
                <p class="stack-group-label">{{ i18n.t('prefs.selected') }}</p>
                <mat-chip-listbox multiple [attr.aria-label]="i18n.t('prefs.selectedAria')">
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
                <p class="stack-group-label">{{ i18n.t('prefs.others') }}</p>
                <mat-chip-listbox multiple [attr.aria-label]="i18n.t('prefs.othersAria')">
                  @for (cat of unselectedCategories(); track cat.id) {
                    <mat-chip-option [selected]="false" (click)="toggleStack(cat.id)">
                      {{ cat.title }}
                    </mat-chip-option>
                  }
                </mat-chip-listbox>
              </div>
            }

            @if (selectedStack().length === 0) {
              <p class="stack-empty">{{ i18n.t('prefs.stackEmpty') }}</p>
            } @else {
              <button matButton="outlined" type="button" class="clear-stack-btn" (click)="clearStack()">
                {{ i18n.t('prefs.showAll') }}
              </button>
            }
          </div>
        </mat-tab>
      </mat-tab-group>
    </mat-dialog-content>
  `,
  styles: `
    :host {
      display: block;
    }

    .sheet-handle {
      display: none;
    }

    .prefs-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 1.25rem 1rem 0.5rem 1.5rem;
    }

    .prefs-title-group {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }

    .prefs-badge {
      width: 40px;
      height: 40px;
      border-radius: 14px 6px 14px 6px;
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .prefs-initial {
      font-family: var(--prism-font-display);
      font-size: 1.125rem;
      font-weight: 700;
      line-height: 1;
    }

    .prefs-title-copy {
      min-width: 0;
    }

    .prefs-title {
      margin: 0;
      padding: 0;
      font-family: var(--prism-font-display);
      font-size: 1.3125rem;
      font-weight: 600;
      line-height: 1.2;
      outline: none;
    }

    .prefs-title::before {
      display: none;
    }

    .prefs-email {
      margin: 0.125rem 0 0;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .prefs-content {
      padding: 0.5rem 1.5rem 1.5rem !important;
    }

    .feedback-banner {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 0.875rem;
      margin-bottom: 0.875rem;
      border-radius: var(--mat-sys-corner-medium);
      font: var(--mat-sys-body-small);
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
      padding-top: 1.125rem;
    }

    .tab-panel mat-form-field {
      width: 100%;
    }

    .save-btn {
      width: 100%;
      --mat-button-filled-container-height: 44px;
      margin-top: 0.25rem;
    }

    .btn-spinner {
      display: inline-block;
      margin-right: 0.5rem;
      --mat-progress-spinner-active-indicator-color: currentColor;
    }

    .theme-hint {
      margin: 0;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }

    .theme-toggle-group {
      width: 100%;
      --mat-button-toggle-height: 44px;
    }

    .theme-toggle-group mat-button-toggle {
      flex: 1;
    }

    .theme-toggle-icon {
      font-size: 1.125rem;
      width: 1.125rem;
      height: 1.125rem;
      margin-right: 0.375rem;
      vertical-align: middle;
    }

    .theme-active-desc {
      margin: 0;
      padding: 0.625rem 0.875rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container-low);
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
    }

    .appearance-section {
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
      margin-top: 0.5rem;
      padding-top: 0.875rem;
      border-top: 1px solid var(--mat-sys-outline-variant);
    }

    .stack-header-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .stack-hint {
      margin: 0;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }

    .stack-status {
      flex-shrink: 0;
      font: var(--mat-sys-label-small);
      font-weight: 600;
      color: var(--prism-success);
      white-space: nowrap;
      padding-top: 0.125rem;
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
      --mat-button-outlined-container-height: 44px;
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

      .prefs-header {
        padding: 0.75rem 0.75rem 0.375rem 1.25rem;
      }

      .prefs-content {
        padding: 0.375rem 1.25rem max(1.25rem, env(safe-area-inset-bottom, 0px)) !important;
      }

      .close-btn {
        --mat-icon-button-state-layer-size: 44px;
        width: 44px;
        height: 44px;
      }

      .save-btn {
        --mat-button-filled-container-height: 48px;
      }

      .clear-stack-btn {
        --mat-button-outlined-container-height: 48px;
      }
    }

    @media (forced-colors: active) {
      .prefs-badge,
      .feedback-banner,
      .theme-active-desc {
        border: 1px solid CanvasText;
      }

      .sheet-handle {
        background: CanvasText;
      }
    }
  `,
})
export class UserPreferencesComponent {
  private readonly auth = inject(AuthService);
  protected readonly i18n = inject(LocaleService);
  protected readonly haptics = inject(Haptics);
  private readonly themeService = inject(ThemeService);
  private readonly dialogRef = inject(MatDialogRef<UserPreferencesComponent>, { optional: true });
  private readonly dialogData = inject<UserPreferencesDialogData | null>(MAT_DIALOG_DATA, { optional: true });

  readonly categories = input<InterviewCategory[]>([]);
  readonly dismissed = output<void>();

  readonly user = this.auth.user;
  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly successMsg = signal('');
  readonly stackStatus = signal('');

  readonly userInitial = computed(() => {
    const meta = this.user()?.user_metadata;
    const name = meta?.['name'] ?? meta?.['full_name'];
    if (typeof name === 'string' && name.trim()) {
      return name.trim()[0]!.toUpperCase();
    }
    const email = this.user()?.email;
    return email ? email[0]!.toUpperCase() : '';
  });

  readonly themeOptions = computed<readonly { value: ThemeOption; label: string; description: string; icon: string }[]>(() => [
    { value: 'light', label: this.i18n.t('theme.light'), description: this.i18n.t('theme.lightDesc'), icon: 'light_mode' },
    { value: 'dark', label: this.i18n.t('theme.dark'), description: this.i18n.t('theme.darkDesc'), icon: 'dark_mode' },
    { value: 'system', label: this.i18n.t('theme.system'), description: this.i18n.t('theme.systemDesc'), icon: 'desktop_windows' },
  ]);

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
  readonly tabAnimationDuration = computed(() => {
    const reduced = typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    return reduced ? '0ms' : '180ms';
  });
  readonly activeThemeDescription = computed(() => {
    const active = this.theme();
    return this.themeOptions().find(opt => opt.value === active)?.description ?? '';
  });
  readonly isStackSelected = (id: string) => this._selectedStack().includes(id);

  private readonly destroyRef = inject(DestroyRef);
  private feedbackTimer?: ReturnType<typeof setTimeout>;
  private stackTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    const meta = this.user()?.user_metadata;
    const initialName = meta?.['name'] ?? meta?.['full_name'];
    if (typeof initialName === 'string' && initialName.trim()) {
      this.profileModel.set({ name: initialName });
    }
    this._selectedStack.set([...this.auth.stack()]);
    this.destroyRef.onDestroy(() => {
      if (this.feedbackTimer !== undefined) clearTimeout(this.feedbackTimer);
      if (this.stackTimer !== undefined) clearTimeout(this.stackTimer);
    });
  }

  close(event?: Event): void {
    this.haptics.pulseOnTouch('tap', event);
    this.dismissed.emit();
    this.dialogRef?.close();
  }

  toggleStack(id: string): void {
    this.haptics.pulseOnTouch('tick');
    this._selectedStack.update(stack =>
      stack.includes(id) ? stack.filter(s => s !== id) : [...stack, id]
    );
    void this.saveStack();
  }

  clearStack(): void {
    this.haptics.pulseOnTouch('tap');
    this._selectedStack.set([]);
    void this.saveStack();
  }

  private async saveStack(): Promise<void> {
    this.errorMsg.set('');
    this.stackStatus.set(this.i18n.t('prefs.saving'));
    const result = await this.auth.updateProfile(this.profileModel().name, this._selectedStack());
    if (result.error) {
      this.stackStatus.set('');
      this.errorMsg.set(result.error);
      return;
    }
    this.stackStatus.set(this.i18n.t('prefs.saved'));
    if (this.stackTimer !== undefined) clearTimeout(this.stackTimer);
    this.stackTimer = setTimeout(() => this.stackStatus.set(''), 1800);
  }

  setTheme(option: ThemeOption): void {
    this.haptics.pulseOnTouch('tick');
    this.themeService.setTheme(option);
  }

  setLocale(locale: Locale): void {
    this.haptics.pulseOnTouch('tick');
    this.i18n.setLocale(locale, { navigate: true });
  }

  saveProfile(event?: Event): void {
    event?.preventDefault();
    if (this.loading()) return;
    this.errorMsg.set('');
    if (this.profileForm.name().invalid()) {
      this.profileForm.name().markAsTouched();
      if (typeof document !== 'undefined') {
        document.getElementById('prefs-name')?.focus();
      }
      return;
    }
    submit(this.profileForm, {
      action: async () => {
        this.loading.set(true);
        try {
          const result = await this.auth.updateProfile(this.profileModel().name, this._selectedStack());
          if (result.error) {
            this.errorMsg.set(result.error);
          } else {
            this.successMsg.set(this.i18n.t('prefs.profileUpdated'));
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
