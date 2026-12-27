import { createAdminAiHandler } from './handler.ts';

Deno.serve(createAdminAiHandler({
  supabaseUrl: Deno.env.get('SUPABASE_URL') ?? '',
  anonKey: Deno.env.get('SUPABASE_ANON_KEY') ?? '',
  serviceRoleKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  geminiKey: Deno.env.get('GEMINI_API_KEY'),
  geminiModel: Deno.env.get('GEMINI_MODEL'),
}));
