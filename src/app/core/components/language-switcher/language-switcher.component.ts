import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Haptics } from '@core/services/haptics';
import { LocaleService } from '@core/services/locale.service';
import type { Locale } from '@shared/i18n/translations';

@Component({
  selector: 'app-language-switcher',
  imports: [MatFormField, MatInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @defer (on immediate; hydrate on immediate) {
      <mat-form-field class="prism-language-select" appearance="outline" subscriptSizing="dynamic">
        <select
          matNativeControl
          #picker
          [attr.aria-label]="i18n.t('lang.sectionTitle')"
          (change)="selectLocale(picker.value, $event)"
        >
          @for (locale of locales; track locale) {
            <option [value]="locale" [selected]="locale === i18n.locale()" [attr.lang]="locale">
              {{ i18n.t(locale === 'fr' ? 'lang.fr' : 'lang.en') }}
            </option>
          }
        </select>
      </mat-form-field>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      width: 7.5rem;
      min-height: 48px;
    }

    mat-form-field {
      width: 100%;
    }

    select {
      min-height: 48px;
    }
  `,
})
export class LanguageSwitcherComponent {
  protected readonly i18n = inject(LocaleService);
  private readonly haptics = inject(Haptics);
  protected readonly locales: readonly Locale[] = ['fr', 'en'];

  selectLocale(locale: string, event: Event): void {
    if ((locale !== 'fr' && locale !== 'en') || this.i18n.locale() === locale) return;
    this.haptics.pulseOnTouch('tick', event);
    this.i18n.setLocale(locale, { navigate: true });
  }
}
