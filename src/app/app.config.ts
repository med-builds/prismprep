import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { provideSupabase } from '@core/config/supabase.config';
import { providePrismIcons } from '@core/config/icons';
import { provideChunkErrorRecovery } from '@core/config/chunk-error-handler';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideChunkErrorRecovery(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions({ skipInitialTransition: true }),
    ),
    provideHttpClient(),
    providePrismIcons(),
    provideSupabase(environment.supabaseUrl, environment.supabaseAnonKey),
  ],
};
