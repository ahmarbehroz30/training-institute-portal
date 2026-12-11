# Security model (pattern level)

- **Public key only in the browser.** The front end holds only the public, row-level-security-governed key. No service keys are shipped.
- **Row-level security everywhere.** Every table has policies; public roles get the narrowest read they need, writes need an authenticated admin.
- **Verification by function.** Public verification goes through a `SECURITY DEFINER` function that requires all four identifying fields and returns a limited column set, so a visitor cannot browse records.
- **Attempt limiting.** Five attempts per browser session on the verify form.
- **Input handling.** Text inputs are sanitised before use; phone numbers are normalised; uploaded images are checked for type and size and their names are sanitised.
- **Browser hardening.** A Content-Security-Policy header limits where scripts, styles, images and connections can come from.
- **Audit mindset.** I keep a private list of improvements I would make next (finer admin roles, moderation for public submissions, moving shared configuration out of the client). Those details are not published.
