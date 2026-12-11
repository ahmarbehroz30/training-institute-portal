# Architecture

![Architecture](architecture.svg)

1. A visitor opens a static page from Netlify. The page loads one script and one stylesheet.
2. Public pages read published data (courses, reviews, alumni) directly from Supabase with the public key, under row-level security.
3. Certificate verification calls one RPC. The function checks all four fields and returns only a safe set of columns.
4. Reviews, alumni cards and leads update on the page through Realtime channels.
5. An admin signs in with Supabase Auth. The console then reads and writes students, courses, batches, certificates, leads, reviews and alumni.
6. Alumni photos upload to a storage bucket after client-side checks.
7. The certificate studio draws the certificate on a canvas, embeds a QR code that deep-links to the verify page, and exports a PDF.

Why no framework: the site is mostly content, it has to be easy for a small institute to host, and a static deploy keeps running cost near zero. The trade-off is a large script file, listed in the README under honest limits.
