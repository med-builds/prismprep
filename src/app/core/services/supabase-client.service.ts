import { Service, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, supabaseAuthStorageKey } from '../config/supabase.config';
import type { Database } from '../models/database.types';

@Service()
export class SupabaseClientService {
  private readonly url = inject(SUPABASE_URL);
  private readonly anonKey = inject(SUPABASE_ANON_KEY);

  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly client: SupabaseClient<Database> = createClient<Database>(this.url, this.anonKey, {
    auth: {
      storageKey: supabaseAuthStorageKey(this.url),
      flowType: 'pkce',
      persistSession: this.browser,
      autoRefreshToken: this.browser,
      detectSessionInUrl: this.browser,
    },
  });
}
