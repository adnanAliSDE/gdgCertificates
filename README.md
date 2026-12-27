# GDG DevFest Jammu 2026 Certificate Portal

A public, mobile-friendly certificate lookup and verification portal for GDG Jammu volunteers. Certificates are issued once per volunteer/event/type in Supabase and PDFs are generated in the browser with a QR link back to the verification page.

## Stack

React + TypeScript + Vite, Tailwind CSS, React Router, Supabase Edge Functions/Postgres, `@react-pdf/renderer`, `qrcode`, and Netlify.

## Local development

1. Install Node.js 20+ and run `npm install`.
2. Copy `.env.example` to `.env.local` and provide the Supabase URL, publishable key, and local app URL.
3. Apply the migration and deploy the two Edge Functions; see [DEPLOYMENT.md](./DEPLOYMENT.md).
4. Run `npm run dev`.

`npm run build` runs a strict TypeScript build and creates the Netlify-ready `dist/` directory.
