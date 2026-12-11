# Case study: a certificate preview that never shows the wrong student

**Problem.** The certificate studio renders a canvas and a QR code asynchronously. If an admin clicked Preview on one student and then quickly on another, the slower first render could finish last and paint over the second one. A wrong-name certificate in a verification product is the worst possible bug.

**Approach.**
- Each preview open gets a new token.
- Every async step (QR generation, canvas draw) checks that its token is still the current one before touching the screen.
- A reset function clears the modal state on close so nothing leaks into the next open.
- Preview opens from the table row's own action, so the data comes from that row only.

**Result.** The preview always shows the row that was clicked, even with fast repeated clicks.

**What I would add.** An automated browser test that clicks two rows rapidly and asserts the rendered name.
