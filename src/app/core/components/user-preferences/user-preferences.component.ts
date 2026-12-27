import { MatRadioModule } from '@angular/material/radio';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MaterialDialogDirective } from '@shared/directives/material-dialog.directive';
import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../services/auth.service';
import { ThemeService, ThemeOption } from '../../services/theme.service';
import type { InterviewCategory } from '../../models/interview.models';
type Tab = 'profile' | 'theme' | 'stack';

interface ProfileModel {
  name: string;
}

const EMPTY_PROFILE: ProfileModel = { name: '' };

@Component({
  selector: 'app-user-preferences',
  imports: [MatRadioModule, MatButtonToggleModule, FormField, LucideDynamicIcon, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MaterialDialogDirective],
  template: `
    <ng-template [appMaterialDialog]="{ width: '600px', ariaLabelledBy: 'prefs-title', role: 'dialog', autoFocus: 'first-tabbable' }" (appDialogDismissed)="dismissed.emit()">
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
            <svg lucideIcon="settings" class="w-6 h-6" />
          </div>
          <h2 id="prefs-title" class="text-xl font-bold tracking-tight" style="font-family: var(--font-display); color: var(--color-text-primary)">
            Préférences
          </h2>
        </div>

        @if (successMsg()) {
          <div class="mb-4 px-4 py-2.5 rounded-lg text-sm text-center flex items-center justify-center gap-2"
               style="background: var(--color-success-soft); color: var(--color-success)" role="status">
            <svg lucideIcon="circle-check-big" class="w-4 h-4" />
            {{ successMsg() }}
          </div>
        }

        @if (errorMsg()) {
          <div class="mb-4 px-4 py-2.5 rounded-lg text-sm text-center"
               style="background: var(--color-error-soft); color: var(--color-error)" role="alert">
            {{ errorMsg() }}
          </div>
        }

        <mat-button-toggle-group class="w-full mb-4" [value]="activeTab()" (change)="activeTab.set($event.value)" aria-label="Préférences">
          @for (tab of tabs; track tab.id) {
            <mat-button-toggle class="flex-1" [value]="tab.id">{{ tab.label }}</mat-button-toggle>
          }
        </mat-button-toggle-group>

        <!-- Profile Tab -->
        @if (activeTab() === 'profile') {
          <form (submit)="saveProfile(); $event.preventDefault()">
            <div class="flex flex-col gap-4">
              <div class="flex flex-col gap-1.5">
                <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Nom complet</mat-label>
                  <input matInput id="prefs-name" type="text"
                       [formField]="profileForm.name"
                       placeholder="Votre nom" />
                </mat-form-field>
                @if (profileForm.name().touched() && profileForm.name().invalid()) {
                  @for (error of profileForm.name().errors(); track error.kind) {
                    <span class="text-xs" style="color: var(--color-error)" role="alert">{{ error.message }}</span>
                  }
                }
              </div>
              <div class="flex flex-col gap-1.5">
                <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
                  <mat-label>Email</mat-label>
                  <input matInput id="prefs-email" type="email"
                       [value]="user()?.email ?? ''"
                       readonly />
                </mat-form-field>
                <span class="text-xs" style="color: var(--color-text-muted)">Non modifiable</span>
              </div>
            </div>
            <button matButton="filled" type="submit" [disabled]="loading()" class="w-full mt-3">
              {{ loading() ? 'Chargement...' : 'Enregistrer' }}
            </button>
          </form>
        }

        <!-- Theme Tab -->
        @if (activeTab() === 'theme') {
          <mat-radio-group class="flex flex-col gap-3" [value]="theme()" (change)="setTheme($event.value)" aria-label="Thème">
            @for (opt of themeOptions; track opt.value) {
              <mat-radio-button [value]="opt.value">
                <span class="inline-flex flex-col py-2">
                  <span>{{ opt.label }}</span>
                  <span class="text-xs" style="color: var(--mat-sys-on-surface-variant)">{{ opt.description }}</span>
                </span>
              </mat-radio-button>
            }
          </mat-radio-group>
        }

        <!-- Stack Tab -->
        @if (activeTab() === 'stack') {
          <div class="flex flex-col gap-3">
            <p class="text-sm mb-2" style="color: var(--color-text-muted)">Sélectionnez vos technologies — vos choix sont triés par priorité et les autres restent accessibles.</p>
            <div class="flex flex-col gap-3">
              @if (selectedCategories().length > 0) {
                <div>
                  <p class="text-xs font-medium uppercase tracking-wider mb-2" style="color: var(--color-text-muted)">Sélectionnées</p>
                  <div class="flex flex-wrap gap-2">
                    @for (cat of selectedCategories(); track cat.id) {
                      <button matButton="tonal" type="button" aria-pressed="true"
                        (click)="toggleStack(cat.id)"
                      >
                        {{ cat.title }}
                        <svg lucideIcon="x" class="w-3 h-3 ml-1 inline" />
                      </button>
                    }
                  </div>
                </div>
              }
              @if (unselectedCategories().length > 0) {
                <div>
                  <p class="text-xs font-medium uppercase tracking-wider mb-2" style="color: var(--color-text-muted)">Autres</p>
                  <div class="flex flex-wrap gap-2">
                    @for (cat of unselectedCategories(); track cat.id) {
                      <button matButton="outlined" type="button" aria-pressed="false"
                        (click)="toggleStack(cat.id)"
                      >
                        + {{ cat.title }}
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
            @if (selectedStack().length === 0) {
              <p class="text-xs text-center" style="color: var(--color-text-muted)">Aucune sélection — toutes les catégories sont affichées.</p>
            }
            <button matButton="outlined" type="button" class="w-full mt-4"
                    (click)="clearStack()">
              Tout afficher
            </button>
          </div>
        }
      </div>
    </ng-template>
  `,
  styles: `
    .dialog-content { position: relative; padding-top: 16px; padding-bottom: 24px; }
    .dialog-close { display: flex; justify-content: flex-end; }
  `,
})
export class UserPreferencesComponent {
  private readonly auth = inject(AuthService);
  private readonly themeService = inject(ThemeService);

  readonly categories = input<InterviewCategory[]>([]);
  readonly dismissed = output<void>();

  readonly user = this.auth.user;
  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly successMsg = signal('');
  readonly activeTab = signal<Tab>('profile');

  readonly tabs: { id: Tab; label: string }[] = [
    { id: 'profile', label: 'Profil' },
    { id: 'theme', label: 'Thème' },
    { id: 'stack', label: 'Stack' },
  ];

  readonly themeOptions: { value: ThemeOption; label: string; description: string; icon: string }[] = [
    { value: 'light', label: 'Clair', description: 'Mode jour', icon: 'sun' },
    { value: 'dark', label: 'Sombre', description: 'Mode nuit', icon: 'moon' },
    { value: 'system', label: 'Système', description: 'Suit votre OS', icon: 'monitor' },
  ];

  private readonly profileModel = signal<ProfileModel>(EMPTY_PROFILE);
  readonly profileForm = form(this.profileModel, (s) => {
    required(s.name, { message: 'Le nom est requis' });
  });

  readonly allCategories = computed(() => this.categories());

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

  constructor() {
    // Init profile form with current user name
    const meta = this.user()?.user_metadata;
    if (meta?.['name']) {
      this.profileModel.set({ name: meta['name'] as string });
    }

    // Init stack from auth
    this._selectedStack.set([...this.auth.stack()]);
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
    this.auth.updateProfile(this.profileModel().name, this._selectedStack());
  }

  setTheme(option: ThemeOption): void { this.themeService.setTheme(option); }

  saveProfile(): void {
    this.errorMsg.set('');
    this.loading.set(true);
    this.auth.updateProfile(this.profileModel().name, this._selectedStack()).then(result => {
      this.loading.set(false);
      if (result.error) {
        this.errorMsg.set(result.error);
      } else {
        this.successMsg.set('Profil mis à jour !');
        setTimeout(() => this.successMsg.set(''), 2000);
      }
    });
  }
}