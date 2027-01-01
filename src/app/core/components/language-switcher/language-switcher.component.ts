import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { Haptics } from '@core/services/haptics';
import { LocaleService } from '@core/services/locale.service';
import type { Locale } from '@shared/i18n/translations';

@Component({
  selector: 'app-language-switcher',
  imports: [MatIconButton, MatIcon, MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger, MatTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      matIconButton
      type="button"
      class="language-trigger"
      [matMenuTriggerFor]="languageMenu"
      [matTooltip]="i18n.t('lang.sectionTitle')"
      [attr.aria-label]="i18n.t('lang.switchLabel')"
    >
      <span class="language-trigger-content" aria-hidden="true">
        <mat-icon>language</mat-icon>
        <span>{{ i18n.t('lang.code') }}</span>
      </span>
    </button>

    <mat-menu #languageMenu="matMenu" class="prism-language-menu" xPosition="before" [aria-label]="i18n.t('lang.sectionTitle')">
      <ng-template matMenuContent>
        @for (locale of locales; track locale) {
          <button
            mat-menu-item
            type="button"
            role="menuitemradio"
            [attr.aria-checked]="locale === i18n.locale()"
            [attr.lang]="locale"
            (click)="selectLocale(locale, $event)"
          >
            <mat-icon aria-hidden="true" [class.unselected]="locale !== i18n.locale()">check</mat-icon>
            {{ i18n.t(locale === 'fr' ? 'lang.fr' : 'lang.en') }}
          </button>
        }
      </ng-template>
    </mat-menu>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
    }

    .language-trigger {
      width: 48px;
      height: 48px;
      padding: 0;
      color: var(--mat-sys-on-surface-variant);
    }

    .language-trigger-content {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 1px;
      font: var(--mat-sys-label-small);
      font-weight: 600;
    }

    .language-trigger-content mat-icon {
      width: 20px;
      height: 20px;
      font-size: 20px;
    }

    .unselected {
      visibility: hidden;
    }
  `,
})
export class LanguageSwitcherComponent {
  protected readonly i18n = inject(LocaleService);
  private readonly haptics = inject(Haptics);
  protected readonly locales: readonly Locale[] = ['fr', 'en'];

  selectLocale(locale: Locale, event: Event): void {
    if (this.i18n.locale() === locale) return;
    this.haptics.pulseOnTouch('tick', event);
    this.i18n.setLocale(locale);
  }
}
