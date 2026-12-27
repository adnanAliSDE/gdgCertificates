# Deployment

1. Create/link a Supabase project and run the migration in `supabase/migrations/`.
2. Deploy functions: `supabase functions deploy lookup-volunteer` and `supabase functions deploy verify-certificate`.
3. Import the organizer CSV using [IMPORT_VOLUNTEERS.md](./IMPORT_VOLUNTEERS.md). Keep the service-role key server-side only.
4. Connect this GitHub repository to Netlify. Use build command `npm run build` and publish directory `dist`.
5. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_APP_BASE_URL` in Netlify site environment variables. `VITE_APP_BASE_URL` must be the production HTTPS domain so QR codes resolve correctly.
6. Confirm `public/_redirects` is deployed, then test `/`, a direct `/verify/<uuid>` refresh, lookup, PDF download, and QR scanning on a phone.

## Production checklist

- Supabase RLS is enabled and no anon table grants exist.
- Edge Function logs contain no secrets or raw SQL errors.
- The volunteer CSV contains only eligible records.
- A repeated lookup returns the same certificate ID.
- Valid, revoked, unknown, and malformed IDs show separate verification states.
