# Architecture

The browser renders the portal and generates the final PDF. It never queries tables directly. The Supabase publishable-key client invokes two public Edge Functions, which use the service role only inside the server runtime.

```text
Browser → lookup-volunteer → volunteers + certificates
Browser → verify-certificate → certificates → volunteers
Browser → React PDF + QR → PDF download
```

`certificates` has a unique `(volunteer_id, event_name, certificate_type)` constraint. The lookup function reads first, inserts if needed, and re-reads after a conflict so concurrent requests reuse the same UUID. Verification returns only the public certificate fields and never an email address.
