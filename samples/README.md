# Code sample: public input guards

Pure helpers extracted from the private app so they can be read and tested on their own: name normalisation, verification URL building, QR text parsing, a storage-backed attempt limiter, input sanitising and upload-file checks.

Run (Node 18 or newer):

```
node --test publicInputGuards.test.mjs
```

Expected: 10 tests, 10 pass.
