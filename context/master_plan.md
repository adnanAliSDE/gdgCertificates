# MASTER BUILD PROMPT — GDG DevFest Jammu 2026 Certificate Portal

You are a senior full-stack engineer and software architect. Your task is to design and implement a production-ready certificate distribution and verification portal for **Google Developer Groups (GDG) Jammu — DevFest 2026**.

Build the complete application, not just a UI prototype. The frontend, database integration, certificate issuance, PDF generation, QR verification, error handling, and deployment configuration must all work.

Use engineering best practices, keep the architecture simple, and avoid unnecessary infrastructure.

---

# 1. Product Overview

Build a public-facing website where volunteers of GDG DevFest Jammu 2026 can download their volunteer certificates.

The organizer has a list of approximately 30 volunteers, containing:
- Volunteer name
- Volunteer email address

These records will be imported directly into Supabase PostgreSQL.

A volunteer should be able to:
1. Visit the certificate portal.
2. Enter their registered email address.
3. Have the system check whether they are an eligible volunteer.
4. Receive their personalized certificate if a matching record exists.
5. Download the certificate as a PDF.

Every issued certificate must have a unique UUID and a QR code.

When anyone scans the QR code, they should be redirected to a public verification page that checks the certificate against the Supabase database and displays its authenticity.

**Certificates are public documents. No login, signup, password, or email OTP is required.**

Anyone can download a certificate using the volunteer's registered email address. This is intentional.

---

# 2. Technology Stack

Use the following technologies.

| Component | Technology |
|---|---|
| Frontend | React |
| Build tool | Vite |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| Backend platform | Supabase |
| Database | Supabase PostgreSQL |
| Server-side logic | Supabase Serverless Functions |
| QR generation | `qrcode` npm package |
| PDF generation | `@react-pdf/renderer` |
| Icons | Lucide React |
| Deployment | Netlify |
| Source control | GitHub |

Do not introduce Django, Express, Firebase, Supabase, or another backend platform.

Supabase must remain the backend and database provider.

Before implementing Supabase integration:
- Inspect the installed Supabase SDK and its current documentation.
- Inspect available Supabase backend capabilities.
- Understand its authentication, database, serverless function, and permissions APIs.
- Use the actual SDK and supported APIs.
- Do not invent SDK methods or API endpoints.
- Do not assume that Supabase SDK compatibility means every Supabase feature is supported.

---

# 3. Core Product Principles

Follow these principles throughout implementation.

### 3.1 Simplicity

This is a small application serving approximately 30 volunteers.

Avoid:
- Unnecessary microservices.
- Complex authentication.
- Email OTP.
- External volunteer-management systems.
- Redis or background job queues.
- Unnecessary database tables.
- Complicated admin dashboards.
- Excessive abstraction.

### 3.2 Persistent certificate identity

Each volunteer must have one persistent certificate for this event and certificate type.

A certificate UUID must be generated only once.

Repeated downloads must reuse the same UUID.

The same certificate must always resolve to the same verification page.

### 3.3 Public accessibility

The portal and certificate verification pages must be accessible without authentication.

However, privileged database operations must remain server-side.

### 3.4 Data integrity

Certificate issuance must be idempotent.

If two requests attempt to issue a certificate simultaneously, the system must not create duplicate certificates.

Use database constraints and appropriate conflict handling.

---

# 4. Application Structure and Pages

Implement the following routes.

## 4.1 Home Page — `/`

This is the main certificate discovery and download page.

### Design

Create a professional, modern event-themed interface.

Visual direction:
- Google Developer Groups community aesthetic.
- Clean and minimal design.
- Modern typography.
- Light background.
- Subtle gradients.
- Blue, purple, and Google-inspired accent colors.
- Rounded cards and subtle shadows.
- Responsive layout.

The page should feel like an official event certificate portal rather than a generic SaaS dashboard.

### Page content

Header:
- GDG Jammu branding.
- DevFest 2026 label.
- Minimal navigation.

Hero section:

Title:
"Your Contribution Deserves Recognition."

Subtitle:
"Thank you for being part of GDG DevFest Jammu 2026. Find and download your official volunteer certificate."

Certificate lookup section:

- Email input.
- Submit button labelled "Find My Certificate".
- Input validation.
- Loading state.

Expected interactions:

1. User enters email.
2. Normalize the email by trimming whitespace and converting it to lowercase.
3. Call the backend lookup function.
4. If a volunteer exists, display the certificate download interface.
5. If no volunteer exists, display a friendly error message.
6. If a certificate already exists, retrieve and reuse it.

Do not reveal volunteer names or email addresses through a separate public listing API.

### Success state

Display:

- Volunteer name.
- Event name.
- Certificate type.
- Certificate download button.
- Certificate ID (optionally shortened for display).
- A small QR/verification explanation.

Example:

"Your certificate is ready!"

"Download your official volunteer certificate for GDG DevFest Jammu 2026."

Primary action:
"Download Certificate PDF"

Secondary action:
"Verify Certificate"

---

## 4.2 Certificate Verification Page — `/verify/:uuid`

This page is publicly accessible.

It must validate the UUID against the Supabase database.

### Valid certificate

Display:

- Verification status: VALID.
- Volunteer name.
- Event name: GDG DevFest Jammu 2026.
- Certificate type: Volunteer.
- Certificate ID.
- Issue date.
- Issuing organization: GDG Jammu.

Use a visually prominent success indicator.

Example:

"Certificate Verified"

"This certificate is authentic and has been issued by GDG Jammu."

### Revoked certificate

If a matching certificate exists but has been revoked:

Display:

"Certificate Revoked"

Explain that the certificate is no longer considered valid.

### Unknown certificate

If the UUID does not exist:

Display:

"Certificate Not Found"

Explain that the certificate ID could not be verified.

### Loading and errors

Provide:
- Loading skeleton.
- Network failure state.
- Invalid UUID handling.
- Retry option.

Never display a certificate as valid merely because its UUID has the correct format.

Always check the database.

Do not expose volunteer email addresses on the public verification page.

---

# 5. Database Design — Supabase PostgreSQL

Create the following tables.

## 5.1 `volunteers`

Stores the original list of eligible volunteers.

Fields:

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key |
| name | TEXT | NOT NULL |
| email | TEXT | NOT NULL, UNIQUE |
| created_at | TIMESTAMPTZ | Default NOW() |

Normalize emails to lowercase before insertion.

## 5.2 `certificates`

Stores issued certificates.

Fields:

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary key, generated once |
| volunteer_id | UUID | Foreign key to volunteers |
| event_name | TEXT | NOT NULL |
| certificate_type | TEXT | NOT NULL |
| issued_at | TIMESTAMPTZ | Default NOW() |
| revoked_at | TIMESTAMPTZ | Nullable |

Use a unique constraint on:

`(volunteer_id, event_name, certificate_type)`

The UUID must remain unchanged after issuance.

Use PostgreSQL's UUID generation capabilities or securely generate UUIDs server-side.

### Database integrity

Implement:
- Primary key constraints.
- Foreign key constraints.
- Unique certificate issuance constraint.
- Appropriate indexes.
- Non-null constraints.

Create migration SQL files.

Do not rely on frontend validation for database integrity.

---

# 6. Volunteer Data Import

The organizer will provide approximately 30 volunteer records.

Provide a straightforward import mechanism.

Preferred approach:

Create a CSV import template:

`volunteers_template.csv`

Expected format:

```csv
name,email
Volunteer One,volunteer1@example.com
Volunteer Two,volunteer2@example.com
```

Provide a SQL seed script or a small import utility that inserts the records into Supabase PostgreSQL.

Requirements:
- Normalize emails.
- Reject invalid email addresses.
- Prevent duplicate emails.
- Avoid accidentally overwriting existing volunteer records.
- Report imported and rejected rows.
- Make importing idempotent where practical.

Do not hardcode volunteer names or emails into the React frontend.

Do not expose volunteer data in a public JSON file.

---

# 7. Backend — Supabase Serverless Functions

Implement backend functionality using Supabase serverless functions.

Keep privileged operations inside server-side functions.

Do not expose service credentials or database administration credentials in the frontend.

Implement these functions.

## 7.1 `lookup-volunteer`

Purpose:

Find an eligible volunteer and issue or retrieve their certificate.

Input:

```json
{
  "email": "volunteer@example.com"
}
```

Workflow:

1. Validate input.
2. Normalize email.
3. Find the volunteer in PostgreSQL.
4. If no volunteer exists, return a controlled not-found response.
5. If a volunteer exists, check for an existing certificate.
6. If one exists, return its existing UUID.
7. If none exists, generate a UUID and insert the certificate.
8. Handle concurrent requests safely using the database unique constraint.
9. Return the certificate information.

Example response:

```json
{
  "success": true,
  "certificate": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "volunteer_name": "Volunteer One",
    "event_name": "GDG DevFest Jammu 2026",
    "certificate_type": "Volunteer",
    "issued_at": "2026-12-27T10:00:00Z"
  }
}
```

Never return unnecessary database fields.

## 7.2 `verify-certificate`

Purpose:

Verify a certificate using its UUID.

Input:

```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000"
}
```

Workflow:

1. Validate UUID format.
2. Query the certificate.
3. Join the associated volunteer record.
4. Check whether the certificate exists.
5. Check its revocation status.
6. Return the appropriate verification result.

Valid response:

```json
{
  "status": "valid",
  "certificate": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "volunteer_name": "Volunteer One",
    "event_name": "GDG DevFest Jammu 2026",
    "certificate_type": "Volunteer",
    "issued_at": "2026-12-27T10:00:00Z"
  }
}
```

Revoked response:

```json
{
  "status": "revoked"
}
```

Not-found response:

```json
{
  "status": "not_found"
}
```

Do not return the volunteer's email.

## 7.3 Security requirements

- Never expose database admin credentials.
- Use server-side privileged access only where necessary.
- Configure PostgreSQL Row Level Security according to Supabase's supported capabilities.
- Prevent anonymous clients from directly inserting, updating, or deleting certificate records.
- Restrict volunteer table access.
- Allow public verification only through the intended verification function.
- Validate and sanitize inputs.
- Implement reasonable rate limiting if supported by the platform.
- Return generic errors rather than exposing SQL errors or internal implementation details.

No user authentication is required for the intended public download workflow.

---

# 8. Certificate PDF Generation

This is one of the most important parts of the project.

Create a professionally designed, print-ready certificate.

Use `@react-pdf/renderer`.

The certificate must be dynamically generated from the backend response.

### Certificate content

Include:

- GDG Jammu branding.
- DevFest 2026 event title.
- Certificate of Appreciation / Volunteer Certificate.
- Volunteer name.
- Appreciation statement.
- Event name.
- Event year.
- Certificate ID.
- QR code.
- Issuing organization.

Suggested certificate text:

"Certificate of Appreciation"

"This certificate is proudly presented to"

`[VOLUNTEER NAME]`

"In recognition of their valuable contribution, dedication, and support as a volunteer at GDG DevFest Jammu 2026."

"Thank you for helping us build a stronger developer community."

"Google Developer Groups Jammu"

### Design direction

The certificate should look like a professionally issued technology conference certificate.

Requirements:

- Landscape A4 format.
- High-resolution output.
- Proper typography hierarchy.
- Elegant borders.
- Subtle geometric or technology-inspired decorative elements.
- Professional spacing.
- Clear name emphasis.
- Good print contrast.
- QR code positioned in a dedicated corner.
- Certificate ID visible near the QR code.

Avoid:
- Overly decorative designs.
- Excessive gradients.
- Clutter.
- Too many fonts.
- Generic office-document styling.

Use locally bundled fonts where supported.

Create a reusable certificate template component.

### PDF generation workflow

1. Obtain the volunteer's certificate data from the backend.
2. Construct the verification URL:

`https://YOUR_DOMAIN/verify/{UUID}`

3. Generate a QR code from that URL.
4. Render the certificate using React PDF.
5. Generate the PDF.
6. Trigger a browser download.

Filename format:

`GDG-DevFest-2026-Volunteer-{VolunteerName}.pdf`

Sanitize filenames.

### Important

The QR code must contain the public verification URL, not just the UUID.

The PDF must be generated using the same persistent UUID every time.

Regenerating a PDF must never create a new certificate.

---

# 9. QR Code Implementation

Use the `qrcode` npm package.

Generate a QR code for:

`https://YOUR_DOMAIN/verify/{UUID}`

Requirements:

- Sufficient resolution.
- High error correction.
- Good contrast.
- White background.
- Appropriate quiet zone.
- Scannable when printed on A4 paper.

Test QR codes using a real QR scanner.

Ensure that the generated QR code points to the production domain after deployment.

Do not hardcode development URLs.

Use environment-based configuration for the application base URL.

---

# 10. Frontend Architecture

Use a clean and maintainable project structure.

Suggested structure:

```text
src/
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   ├── certificate/
│   │   ├── CertificateLookup.tsx
│   │   ├── CertificateResult.tsx
│   │   └── CertificatePDF.tsx
│   ├── verification/
│   │   ├── VerificationResult.tsx
│   │   └── VerificationStatus.tsx
│   └── ui/
│
├── pages/
│   ├── HomePage.tsx
│   ├── VerifyPage.tsx
│   └── NotFoundPage.tsx
│
├── services/
│   ├── Supabase.ts
│   ├── certificateService.ts
│   └── pdfService.ts
│
├── hooks/
│   └── useCertificate.ts
│
├── types/
│   └── certificate.ts
│
├── utils/
│   ├── email.ts
│   └── uuid.ts
│
├── config/
│   └── environment.ts
│
├── App.tsx
└── main.tsx

public/
├── assets/
└── _redirects
```

You may adjust the structure if there is a better architectural reason.

### Architecture principles

- Components must not directly execute database queries.
- Keep backend communication in service modules.
- Use reusable UI components.
- Use TypeScript types for API responses.
- Keep PDF generation separate from database operations.
- Centralize environment configuration.
- Avoid unnecessary state-management libraries.
- Prefer React hooks and local state for this small application.

---

# 11. User Experience and Error Handling

Implement all relevant states.

### Lookup

- Empty email.
- Invalid email.
- Searching.
- Volunteer found.
- Volunteer not found.
- Backend unavailable.
- Unexpected error.

### Certificate generation

- Generating PDF.
- Download successful.
- Generation failed.
- Retry action.

### Verification

- Loading.
- Valid.
- Revoked.
- Not found.
- Invalid UUID.
- Network failure.

Use meaningful messages.

Avoid exposing raw backend error messages.

Make the interface responsive for mobile devices because volunteers will likely access the portal through their phones.

Ensure accessibility:
- Semantic HTML.
- Keyboard navigation.
- Proper labels.
- Visible focus states.
- Accessible status messages.
- Sufficient color contrast.

---

# 12. Visual Design Requirements

Create a polished visual experience.

### General aesthetic

Reference the visual quality of:
- Modern Google Developer community websites.
- Technology conference landing pages.
- Professional certificate platforms.

Use:
- Clean layouts.
- Generous whitespace.
- Subtle motion.
- Smooth transitions.
- Clear typography.
- Restrained use of color.

### Homepage layout

1. Header with GDG Jammu identity.
2. Hero section with event branding.
3. Certificate lookup card.
4. Short explanation of the download process.
5. Certificate verification information.
6. Footer with event and community attribution.

### Verification page

The verification page should be designed as an official validation document.

A person scanning a QR code should immediately understand whether the certificate is authentic.

Make the verification status the most visually prominent element.

Do not make the verification page look like a generic dashboard.

---

# 13. Netlify Deployment

Prepare the application for Netlify deployment.

### Build settings

Build command:

`npm run build`

Publish directory:

`dist`

### SPA routing

Create:

`public/_redirects`

Contents:

```text
/* /index.html 200
```

Ensure direct access to `/verify/:uuid` works after deployment.

### Environment variables

Use appropriate Vite environment variables for public configuration.

Example:

```env
VITE_Supabase_BASE_URL=
VITE_Supabase_ANON_KEY=
VITE_APP_BASE_URL=
```

Use the exact public configuration required by the Supabase SDK.

Never put:
- Database passwords.
- Service-role keys.
- Admin tokens.
- Private service-account credentials.

in frontend environment variables.

These must remain server-side.

### Deployment documentation

Create a `DEPLOYMENT.md` containing:

1. GitHub repository setup.
2. Netlify project connection.
3. Build configuration.
4. Environment variable setup.
5. Supabase project configuration.
6. Database migration instructions.
7. Volunteer import instructions.
8. Serverless function deployment.
9. Custom domain configuration.
10. Production testing checklist.

---

# 14. Testing Requirements

Do not consider the project complete simply because the homepage renders.

Test the complete workflow.

### Volunteer lookup tests

- Existing volunteer.
- Non-existing volunteer.
- Uppercase email.
- Email with surrounding spaces.
- Invalid email.
- Repeated lookup.

### Issuance tests

- First request creates one certificate.
- Second request returns the same UUID.
- Concurrent requests do not create duplicates.
- Unique constraint works.
- Revoked certificates cannot be treated as valid.

### PDF tests

- Correct volunteer name.
- Correct event information.
- Correct UUID.
- Correct QR URL.
- PDF downloads successfully.
- PDF renders correctly in common PDF readers.
- Certificate is landscape A4.

### Verification tests

- Valid UUID.
- Revoked UUID.
- Unknown UUID.
- Invalid UUID format.
- Direct URL access.
- QR scanner redirects to the verification page.

### Deployment tests

- Netlify production build.
- React Router refresh.
- Production API connectivity.
- Production QR URL.
- Mobile responsiveness.

---

# 15. Documentation

Create the following documentation files:

1. `README.md`
   - Project overview.
   - Features.
   - Technology stack.
   - Local development setup.

2. `ARCHITECTURE.md`
   - System architecture.
   - Database design.
   - Backend function responsibilities.
   - Certificate lifecycle.
   - Security model.

3. `DATABASE.md`
   - Tables.
   - Relationships.
   - Constraints.
   - Migration instructions.

4. `DEPLOYMENT.md`
   - Supabase setup.
   - Netlify deployment.
   - Environment variables.
   - Production configuration.

5. `IMPORT_VOLUNTEERS.md`
   - CSV format.
   - Import procedure.
   - Duplicate handling.
   - Validation.

---

# 16. Implementation Workflow

Follow this sequence.

## Phase 1 — Project inspection and planning

- Inspect the existing repository.
- Check for AGENTS.md and project-specific instructions.
- Check existing dependencies.
- Inspect available Supabase integration documentation.
- Understand the available Supabase capabilities.
- Identify any technical limitations.
- Create an implementation plan.

Do not overwrite existing working code without understanding it.

## Phase 2 — Project setup

- Configure React, Vite and TypeScript.
- Install dependencies.
- Configure Tailwind CSS.
- Configure React Router.
- Establish the project structure.
- Configure environment variables.

## Phase 3 — Database and backend

- Create database migrations.
- Create volunteer and certificate tables.
- Configure constraints and permissions.
- Implement volunteer import.
- Implement `lookup-volunteer`.
- Implement `verify-certificate`.
- Test the backend independently.

## Phase 4 — Frontend

- Build the homepage.
- Build the lookup interface.
- Implement loading, success and error states.
- Integrate Supabase functions.
- Implement verification route.

## Phase 5 — Certificate generation

- Build the certificate design.
- Implement QR generation.
- Integrate React PDF.
- Implement download functionality.
- Verify certificate consistency.

## Phase 6 — Testing and refinement

- Test all backend functions.
- Test the complete volunteer workflow.
- Test QR scanning.
- Test mobile layouts.
- Fix issues.
- Verify production configuration.

## Phase 7 — Deployment

- Configure Netlify.
- Configure production environment variables.
- Deploy the application.
- Test direct verification URLs.
- Test actual PDF downloads.
- Verify production QR codes.

---

# 17. Important Development Rules

Follow these rules throughout implementation.

1. Do not build fake or mock backend functionality for the final application.
2. Do not hardcode volunteer records.
3. Do not generate a new UUID on every download.
4. Do not expose private Supabase credentials.
5. Do not implement unnecessary authentication.
6. Do not expose the complete volunteer database to public clients.
7. Do not trust UUID format alone during verification.
8. Do not create unnecessary infrastructure.
9. Do not use outdated or deprecated SDK methods.
10. Do not assume Supabase features without checking its actual documentation.
11. Use proper error handling.
12. Keep code modular but avoid overengineering.
13. Write meaningful TypeScript types.
14. Ensure the application works on mobile.
15. Ensure that all routes work after Netlify deployment.

If an Supabase capability is unavailable, investigate the supported alternative rather than silently substituting another backend.

---

# 18. Definition of Done

The project is complete only when all of the following are true:

- [ ] React application is functional.
- [ ] Supabase PostgreSQL is configured.
- [ ] Volunteer records can be imported.
- [ ] Volunteers can find their certificates using email.
- [ ] Certificate IDs are generated only once.
- [ ] Repeated requests reuse existing certificate IDs.
- [ ] PDFs are generated successfully.
- [ ] Every PDF contains a QR code.
- [ ] QR codes open the correct verification URL.
- [ ] Verification checks the actual database.
- [ ] Valid, revoked and unknown certificates are distinguished.
- [ ] No authentication is required.
- [ ] Sensitive credentials remain server-side.
- [ ] Mobile experience works correctly.
- [ ] Netlify deployment works.
- [ ] Documentation is complete.

**Final objective:** Deliver a fully working, production-deployable GDG DevFest Jammu 2026 Certificate Portal, not merely a frontend demonstration.

Prioritize correctness, simplicity, maintainability, and a polished user experience.

Start by inspecting the repository and available Supabase capabilities. Then create the implementation plan and execute the phases systematically.