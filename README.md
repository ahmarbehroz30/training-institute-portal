# Training Institute Web Portal with Verifiable Certificates

A public website, admin console and certificate studio for a training institute, built on static HTML and vanilla JavaScript with Supabase as the backend. Employers and visitors can verify any certificate online, by form or by scanning its QR code.

![Stack](https://img.shields.io/badge/frontend-HTML%20%2B%20vanilla%20JS-informational) ![Backend](https://img.shields.io/badge/backend-Supabase%20(Postgres%2C%20Auth%2C%20Storage%2C%20Realtime)-3ecf8e) ![Tests](https://img.shields.io/badge/sample%20tests-10%20passing-brightgreen) ![Source](https://img.shields.io/badge/source-private-lightgrey)

> **This is a showcase repository.** It contains documentation, diagrams, screenshots and a small tested code sample. The full source code is private.
> Built for **The Spectrum Institute**, Swat, Pakistan. Live site: **https://spectruminstitute.uk**
> The institute's team has since changed parts of the live UI themselves, so the live site no longer matches these screenshots exactly. The screenshots below come from my own build, running locally with fictional demo data. No real student, staff or certificate data is shown.

## Screenshots (local build, demo data)

### Public site

| Certificate verification | Course catalog |
|---|---|
| ![Verification](docs/screenshots/public/certificate-verification-light.jpg) | ![Courses](docs/screenshots/public/course-catalog-light.jpg) |
| Four fields or a QR scan. Only safe fields come back. | Programme list with search. |

| Alumni wall | Admissions portal |
|---|---|
| ![Alumni](docs/screenshots/public/alumni-wall-light.jpg) | ![Admissions](docs/screenshots/public/admissions-portal-light.jpg) |
| Cards managed from the admin console, updated live. | Inquiry form that feeds the admin Leads tab. |

### Admin console

| Dashboard | Certificate studio |
|---|---|
| ![Dashboard](docs/screenshots/admin/dashboard-light.jpg) | ![Studio](docs/screenshots/admin/certificate-studio-light.jpg) |
| Live counts and two Chart.js charts. | Click-to-edit canvas, QR code, high-resolution PDF export. |

| Students | Certificates |
|---|---|
| ![Students](docs/screenshots/admin/students-light.jpg) | ![Certificates](docs/screenshots/admin/certificates-light.jpg) |
| Search, filters, manual entry and CSV import. | Issue, edit, revoke and restore. |

More: [courses and batches](docs/screenshots/admin/courses-and-batches-light.jpg), [inquiry leads](docs/screenshots/admin/inquiry-leads-light.jpg), [alumni directory](docs/screenshots/admin/alumni-directory-light.jpg), [mobile verification](docs/screenshots/mobile/verification-light.jpg), [mobile menu](docs/screenshots/mobile/navigation-drawer-light.jpg).

### Dark theme

The whole site also has a dark theme, switched with a toggle.

| Admin dashboard | Certificate studio |
|---|---|
| ![Dashboard dark](docs/screenshots/admin/dashboard-dark.jpg) | ![Studio dark](docs/screenshots/admin/certificate-studio-dark.jpg) |

| Verification | Course catalog |
|---|---|
| ![Verification dark](docs/screenshots/public/certificate-verification-dark.jpg) | ![Courses dark](docs/screenshots/public/course-catalog-dark.jpg) |

## What it does

| Area | Features |
|---|---|
| Public website | 14 pages: courses, admissions, faculty, about, rules, research, alumni, contact, certificate verification. Light and dark theme, mobile drawer menu, SEO files and security headers. |
| Verification | Certificate ID, student name, father's name and date of birth must all match. QR scan opens a deep link that verifies automatically. Five attempts per browser session. |
| Admin console | 6 tabs: students, courses and batches, certificates, inquiry leads, reviews, alumni. Dashboard stats and charts. |
| Certificate studio | Canvas-rendered certificate with click-to-edit text, saved layout, QR code, and a 2x high-resolution PDF export. |
| Data tools | CSV bulk import with a validation preview, CSV template download, optional Google Sheet sync. |
| Public content | Alumni cards with photo upload to storage, reviews and leads submitted from the public site. |

## Architecture

![Architecture](docs/architecture.svg)

Details: [docs/architecture.md](docs/architecture.md)

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Static HTML5, one CSS file, vanilla JavaScript (no framework, no bundler) |
| Backend | Supabase: Postgres with row-level security, Auth, Storage, Realtime |
| Server logic | One `SECURITY DEFINER` RPC for verification; an email edge function (Deno) |
| Libraries | Chart.js, jsPDF, PapaParse, qrcodejs, html5-qrcode (from CDN) |
| Hosting | Netlify static hosting with a Content-Security-Policy header |

## Engineering highlights

- **Verification through one narrow door.** The verify page calls a database function that checks all four fields and returns only the columns it should show. See [docs/security-model.md](docs/security-model.md).
- **Rate limiting in the client.** Five verification attempts per browser session, with the logic in a small pure module that has tests ([samples](samples/)).
- **Stale-async protection in the certificate studio.** Opening a preview while another one is still rendering can paint the wrong student's certificate. A token guard prevents it. See [docs/case-study-certificate-studio.md](docs/case-study-certificate-studio.md).
- **Upload hygiene.** Alumni photos are type- and size-checked and file names are sanitised before upload.
- **Database as code.** 9 SQL files with 37 row-level-security policies and 6 triggers, kept in the repository.
- **Measured size (private source):** about 6,400 lines of JavaScript, 3,400 lines of CSS, 2 admin pages, 14 public pages.

## Key business rules

Certificate IDs are sequential (`TSI-YYYY-NNN`), can be revoked and restored, and only active certificates verify. Details in [docs/business-rules.md](docs/business-rules.md).

## Honest limits

I list these because a reviewer should know them:

- Application logic lives in one large script file. I would split it into modules and add a build step next.
- There is no automated test suite for the full app. Only the extracted pure helpers in `samples/` are tested.
- Admin access is a single role. Role separation (for example read-only staff) is not built.
- The email edge function exists but is not connected to the front end.
- An `assessments` table exists in the schema without a user interface.

## About AI assistance

I used AI coding assistants as part of development. I made the design decisions, tested the result and deployed it myself.

## For hiring managers

This project shows end-to-end ownership: schema and security policies, a live deployment for a real institute, a public flow that handles untrusted input, a document-generation feature, and an honest list of what to improve. I can walk through any part of it in an interview, including the private code.

## For institutes and training centers

If you need a branded site, student records, certificates with QR verification and an admin console like this, I can set it up for you. Contact me below.

## Contact

- **Ahmar Behroz**
- GitHub: [ahmarbehroz30](https://github.com/ahmarbehroz30)
- Email: ahmarbehroz30@gmail.com
- LinkedIn: [ahmarbehroz30](https://www.linkedin.com/in/ahmarbehroz30/)

## License

Copyright (c) Ahmar Behroz. All rights reserved. See [LICENSE](LICENSE).
