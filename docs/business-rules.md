# Business rules

- **Certificate IDs** follow `TSI-YYYY-NNN`. Auto mode proposes the next number for the year; manual mode allows a custom ID.
- **Verification** needs four matching fields: certificate ID, student name, father's name, date of birth. Names are compared after normalising case and spacing.
- **Status**: a certificate is active or revoked. Revoked certificates do not verify as authentic. A revoked certificate can be restored.
- **Expiry** is optional. Safety-type credentials can carry one; others show "No expiry".
- **Students** have a course, an optional batch, a status (active, completed, archived) and an enrollment date. Archiving hides a record without deleting it.
- **Leads** come from the public admissions form with a status (new, contacted, enrolled). An admin can promote a lead to a student in one click.
- **Reviews** and **alumni** cards appear on the public site; admins manage them from the console.
- **CSV import** validates every row first and shows the problems in a preview before anything is saved.
