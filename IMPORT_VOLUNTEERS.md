# Import volunteers

Copy `volunteers_template.csv` to `volunteers.csv`, replace the example rows, and keep the header `name,email`. Emails are trimmed and lowercased. Invalid rows are rejected; existing emails are skipped; no existing volunteer is overwritten.

```powershell
$env:SUPABASE_URL="https://your-project.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY="server-only-key"
node scripts/import-volunteers.mjs volunteers.csv
```

Never put the service-role key in `.env.local`, the browser, Git, or Netlify frontend variables.
