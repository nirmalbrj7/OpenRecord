# Contributing to OpenRecord

Open a GitHub issue for a reproducible bug or a proposed change. Include the Chrome or Edge version, OS, source type (screen, window or tab), and whether audio/camera was enabled. Use a harmless synthetic page for examples. Do not attach private recordings or device identifiers.

1. Fork the repository and make a topic branch.
2. Load the `extension/` folder as an unpacked extension and test changes.
3. Run `node --test tests/*.test.mjs` and `node scripts/package.mjs`.
4. Open a pull request with the problem, keyboard/mobile impact, and test results. Changes affecting capture, permissions or retention require matching updates to the privacy policy and store forms.

By submitting a contribution you agree it is offered under Apache-2.0, unless explicitly agreed otherwise.
