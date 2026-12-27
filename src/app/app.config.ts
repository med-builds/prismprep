import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { provideSupabase } from '@core/config/supabase.config';
import { providePrismIcons } from '@core/config/icons';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    providePrismIcons(),
    provideSupabase(environment.supabaseUrl, environment.supabaseAnonKey),
  ],
};
