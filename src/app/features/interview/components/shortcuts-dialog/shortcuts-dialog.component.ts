import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { LocaleService } from '@core/services/locale.service';
import type { Locale } from '@shared/i18n/translations';

interface ShortcutItem {
  readonly keys: readonly string[];
  readonly label: string;
}

const SHORTCUT_ITEMS: Readonly<Record<Locale, readonly ShortcutItem[]>> = {
  fr: [
    { keys: ['⌘', 'K'], label: 'Rechercher une question ou un thème' },
    { keys: ['J', 'K'], label: 'Question suivante / précédente' },
    { keys: ['Espace'], label: 'Révéler la réponse (Flashcard / Simulation)' },
    { keys: ['F'], label: 'Activer ou quitter le mode Flashcards' },
    { keys: ['B'], label: 'Ajouter ou retirer des favoris' },
    { keys: ['D'], label: 'Ouvrir le Deep Dive de la question' },
    { keys: ['V'], label: 'Marquer comme vue / non vue' },
    { keys: ['?'], label: 'Afficher les raccourcis clavier' },
    { keys: ['Échap'], label: 'Fermer le panneau ou effacer la recherche' },
  ],
  en: [
    { keys: ['⌘', 'K'], label: 'Search a question or topic' },
    { keys: ['J', 'K'], label: 'Next / previous question' },
    { keys: ['Space'], label: 'Reveal answer (Flashcard / Mock)' },
    { keys: ['F'], label: 'Toggle Flashcard mode' },
    { keys: ['B'], label: 'Add or remove bookmark' },
    { keys: ['D'], label: 'Open question Deep Dive' },
    { keys: ['V'], label: 'Mark as viewed / unviewed' },
    { keys: ['?'], label: 'Show keyboard shortcuts' },
    { keys: ['Esc'], label: 'Close pane or clear search' },
  ],
};

@Component({
  selector: 'app-shortcuts-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  styles: `
    .dialog-title {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      margin: 0;
    }

    .dialog-title mat-icon {
      color: var(--mat-sys-primary);
    }

    .shortcut-list {
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      min-width: min(360px, 78vw);
    }

    .shortcut-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      padding: 0.4375rem 0;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
    }

    .shortcut-row:last-child {
      border-bottom: none;
    }

    .shortcut-desc {
      margin: 0;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface);
    }

    .shortcut-keys {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 0.25rem;
      flex-shrink: 0;
    }

    kbd {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 1.625rem;
      height: 1.625rem;
      padding: 0 0.4375rem;
      border-radius: var(--mat-sys-corner-extra-small);
      border: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-high);
      font-family: var(--prism-font-mono);
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }
  `,
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <mat-icon aria-hidden="true">keyboard</mat-icon>
      <span>{{ i18n.t('shortcuts.title') }}</span>
    </h2>

    <mat-dialog-content>
      <dl class="shortcut-list">
        @for (item of shortcuts(); track item.label) {
          <div class="shortcut-row">
            <dt class="shortcut-desc">{{ item.label }}</dt>
            <dd class="shortcut-keys">
              @for (key of item.keys; track key) {
                <kbd>{{ key }}</kbd>
              }
            </dd>
          </div>
        }
      </dl>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button matButton="filled" type="button" mat-dialog-close>{{ i18n.t('app.close') }}</button>
    </mat-dialog-actions>
  `,
})
export class ShortcutsDialogComponent {
  protected readonly i18n = inject(LocaleService);
  readonly shortcuts = computed(() => SHORTCUT_ITEMS[this.i18n.locale()]);
}
