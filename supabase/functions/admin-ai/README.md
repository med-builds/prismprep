# Admin AI assistance
The browser sends typed editorial actions, never credentials or arbitrary prompts.
The function requires a verified Supabase user JWT and checks that user's current
profile role. It reserves a bounded quota atomically in Postgres, then calls the
configured Gemini model. Supabase's JWT verification remains enabled.

Deploy:
1. Apply `supabase/admin_ai_quota.sql` (or its corresponding versioned migration).
2. Configure the `GEMINI_API_KEY` and an available `GEMINI_MODEL` using the project's
   Edge Function secrets; do not write secrets in source or client config.
3. Deploy `admin-ai` with JWT verification enabled.
4. Confirm the admin receives `{ available: true }` from the status action. Other signed-in users get 403.
   The AI UI remains disabled when the endpoint or its configuration is missing.
5. Smoke-test a test admin with a harmless prompt; non-admin and exhausted quota must
   not reach the provider. No automatic retries and no provider call from status.

The limit is 6 requests/minute and 20/day per admin, 50/day total.
Provider responses must finish normally before a suggestion can be accepted;
input and output limits and 30-second timeout are enforced.
