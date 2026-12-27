import { inject, provideEnvironmentInitializer } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';

// Configure Material Symbols Outlined as the default font icon set for <mat-icon>.
export const providePrismIcons = () =>
  provideEnvironmentInitializer(() => {
    inject(MatIconRegistry).setDefaultFontSetClass('material-symbols-outlined');
  });
