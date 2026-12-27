import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { Component, inject, input, signal, output, effect, OnDestroy } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { SearchShortcutDirective } from '@shared/directives/search-shortcut.directive';
import { AuthService } from '@core/services/auth.service';
import { AuthModalComponent } from '@core/components/auth-modal/auth-modal.component';
import { UserPreferencesComponent } from '@core/components/user-preferences/user-preferences.component';
import type { InterviewCategory } from '@core/models/interview.models';

@Component({
  selector: 'app-header',
  imports: [MatFormFieldModule, MatInputModule, MatMenuModule, MatButtonModule, RouterLink, LucideDynamicIcon, FormField, SearchShortcutDirective, AuthModalComponent, UserPreferencesComponent],
  styles: `
    :host { display: block; }
    header { background: var(--mat-sys-surface); }
    .header-row {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center; gap: 16px;
      max-width: 1240px; margin: auto; padding: 8px 24px;
    }
    .brand { display: flex; align-items: center; gap: 8px; width: fit-content; min-height: 48px; text-decoration: none; }
    .logo-text { font: var(--mat-sys-headline-small); font-weight: 700; color: var(--mat-sys-on-surface); }
    .search-wrap { min-width: 0; max-width: 480px; width: 100%; justify-self: center; }
    .search-field { width: 100%; }
    .header-row.focused { grid-template-columns: minmax(0, 1fr) auto; }
    .header-actions { display: flex; align-items: center; gap: 4px; justify-content: flex-end; }
    .user-initial { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: var(--mat-sys-corner-full); background: var(--mat-sys-primary-container); color: var(--mat-sys-on-primary-container); }
    .account-email { display: none; }
    @media (min-width: 1024px) {
      .account-email { display: inline-block; max-width: 140px; overflow: hidden; text-overflow: ellipsis; }
    }
    @media (max-width: 639px) {
      .header-row { grid-template-columns: minmax(0, 1fr) auto; gap: 4px 8px; padding: 8px 16px; }
      .search-wrap { grid-row: 2; grid-column: 1 / -1; max-width: none; }
      .header-actions { grid-column: 2; grid-row: 1; }
      .logo-text { font: var(--mat-sys-title-large); font-weight: 700; }
    }
  `,
  template: `
    <header>
      @if (showAuthModal()) {
        <app-auth-modal (dismissed)="showAuthModal.set(false)" />
      }
      @if (showPreferences()) {
        <app-user-preferences [categories]="categories()" (dismissed)="showPreferences.set(false)" />
      }

      <div class="header-row" [class.focused]="hideSearch()">
        <!-- Logo -->
        <a class="brand" routerLink="/" aria-label="Prism — Aujourd’hui">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" class="shrink-0 w-7 h-7 sm:w-8 sm:h-8" aria-hidden="true">
            <polygon points="16,2 30,28 16,22 2,28" fill="var(--mat-sys-primary)" />
            <polygon points="16,2 22,14 16,11 10,14" fill="var(--mat-sys-on-primary)" opacity="0.9" />
            <polygon points="16,22 22,14 16,17 10,14" fill="var(--mat-sys-on-primary)" opacity="0.5" />
          </svg>
          <span class="logo-text">Prism</span>
        </a>

        @if (!hideSearch()) {
        <div class="search-wrap prism-search" appSearchShortcut>
          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="search-field">
            <mat-label>Rechercher une question</mat-label>
            <svg matPrefix lucideIcon="search" class="w-5 h-5" aria-hidden="true" />
            <input matInput id="search-input" type="search" [formField]="searchForm.query" (input)="onSearchInput($event)"
              aria-label="Rechercher dans les questions" autocomplete="off" />
            @if (searchForm.query().value()) {
              <button matIconButton matSuffix type="button" (click)="clearSearch()" aria-label="Effacer la recherche">
                <svg lucideIcon="x" class="w-4 h-4" aria-hidden="true" />
              </button>
            }
          </mat-form-field>
        </div>
        }
        <div class="header-actions">
          @if (auth.user(); as user) {
            <!-- User dropdown -->
            <div class="relative">
              <button matButton="outlined" type="button" [matMenuTriggerFor]="accountMenu" aria-label="Compte">
                <span class="user-initial">{{ user.email?.[0]?.toUpperCase() ?? '?' }}</span>
                <span class="account-email">{{ user.email }}</span>
                <svg lucideIcon="chevron-down" class="w-3 h-3" style="color: var(--mat-sys-on-surface-variant); flex-shrink: 0" />
              </button>

              <mat-menu #accountMenu="matMenu">
                <button mat-menu-item (click)="openPreferences()">
                  <svg lucideIcon="settings" class="w-4 h-4 inline me-2" aria-hidden="true" /> Préférences
                </button>
                @if (auth.isAdmin()) {
                  <a mat-menu-item routerLink="/admin">
                    <svg lucideIcon="shield" class="w-4 h-4 inline me-2" aria-hidden="true" /> Admin
                  </a>
                }
                <button mat-menu-item (click)="signOut()">
                  <svg lucideIcon="log-out" class="w-4 h-4 inline me-2" aria-hidden="true" /> Déconnexion
                </button>
              </mat-menu>
            </div>
          } @else {
            <button [matButton]="quietAccount() ? 'outlined' : 'filled'" type="button" (click)="showAuthModal.set(true)">Connexion</button>
          }

          <button matIconButton type="button" (click)="toggleTheme.emit()" aria-label="Basculer le thème">
            <svg [lucideIcon]="isDark() ? 'sun' : 'moon'" class="h-4 w-4"></svg>
          </button>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent implements OnDestroy {
  readonly auth = inject(AuthService);
  readonly categories = input<InterviewCategory[]>([]);
  readonly searchQuery = input('');
  readonly quietAccount = input(false);
  readonly hideSearch = input(false);
  readonly isDark = signal(false);
  readonly showAuthModal = signal(false);
  readonly showPreferences = signal(false);

  searchModel = signal({ query: '' });
  searchForm = form(this.searchModel);

  searchChange = output<string>();
  toggleTheme = output<void>();

  private themeObserver: MutationObserver | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      this.searchModel.set({ query: this.searchQuery() });
    });
    this.isDark.set(document.documentElement.classList.contains('dark'));
    effect(() => {
      const update = () => this.isDark.set(document.documentElement.classList.contains('dark'));
      if (this.themeObserver) this.themeObserver.disconnect();
      this.themeObserver = new MutationObserver(update);
      this.themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    });

  }

  openPreferences(): void {
    this.showPreferences.set(true);
  }

  signOut(): void {
    this.auth.signOut();
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchModel.update(m => ({ ...m, query: value }));
    if (this.debounceTimer !== null) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.searchChange.emit(value), 150);
  }

  clearSearch(): void {
    if (this.debounceTimer !== null) clearTimeout(this.debounceTimer);
    this.searchModel.update(m => ({ ...m, query: '' }));
    this.searchChange.emit('');
  }

  ngOnDestroy(): void {
    this.themeObserver?.disconnect();
    if (this.debounceTimer !== null) clearTimeout(this.debounceTimer);
  }
}