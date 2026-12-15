# OpenRecord 1.0.0 | Store submission

## Use these files

| Field | File or value |
| --- | --- |
| Extension upload, Chrome and Edge | `OpenRecord-1.0.0-store.zip` from `node scripts/package.mjs`. Upload the ZIP as-is. |
| Chrome store icon | `extension/icons/icon128.png` (128×128) |
| Edge store logo | `docs/assets/logo-300.png` (300×300) |
| Screenshots | `docs/assets/recorder-ready.png`, `docs/assets/recorder-active.png` (1280×800 each) |
| Small promotional tile | `docs/assets/promo-440x280.png` |
| Website | `https://nirmalbrj7.github.io/OpenRecord/` — verify after deployment |
| Privacy URL | `https://nirmalbrj7.github.io/OpenRecord/privacy.html` — verify after deployment |
| Category | Productivity |
| Support | GitHub Issues, or contact@nirmalad.com.np |

## Listing text

**Name:** OpenRecord

**Summary:** Record a screen, window or tab and save a local WebM video. No account, watermark, or app-imposed time limit.

**Description:** OpenRecord saves recordings on your device. Choose a screen, window or browser tab through your browser's picker; add a microphone and an optional webcam overlay. Source sound is available when the browser and selected source support it. Pause or resume, view elapsed recording time, and save as a WebM file. Choose your destination before recording for direct-to-file output where supported, or download at the end. No recording account or upload. Keep the recorder tab open. Browser, hardware and available storage still set practical limits.

**Single purpose:** Record a screen, window or tab explicitly selected by the user and save a local WebM video. Optional microphone, source audio and webcam overlay, along with pause/resume and timer controls, support that recording workflow.

**Storage permission:** Not applicable. OpenRecord has no `storage` manifest permission. It writes only the recording selected by the user through the local file picker or a browser download.

**Host permissions:** None. It does not request host access or inject scripts into websites. Sensitive sources are granted through the native screen, camera and microphone dialogs.

**Remote code:** No. All executable code is packaged with the extension.

**Data handling:** User-selected screen video and any enabled audio or webcam track are processed locally and are not uploaded or sold. Conservative disclosure categories are **website content** (capture can include website pixels), **user activity** (recorded interactions can appear on video, not collected as click/keystroke telemetry), and **personal communications** (optional audio or on-screen communications can be recorded). There is no separate account, history, location, financial, or health collection. A video can incidentally contain sensitive information of any kind. Match the current dashboard wording; the [Chrome data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) requires disclosure even for local handling. Check any publisher-side practices before making certifications.

**Reviewer notes:** Click the toolbar icon. Select optional capture settings and then **Choose source & record**. Pick a screen, window, or browser tab and allow browser/OS permissions. Turn on shared audio in the picker if offered. Pause, resume, then stop and verify the local WebM. For direct-to-file output, choose a file before recording. No test account is needed. Keep the recorder tab open. To replay a specific workflow, use a harmless sample tab.

## Submission

1. Verify the GitHub Pages homepage and policy URLs open without a login. For this project, GitHub Pages publishes from main → /docs. Forks can use the same branch setup.
2. **Chrome:** Sign in to the [developer dashboard](https://chrome.google.com/webstore/devconsole/), add an item, upload the ZIP, fill Store listing/Privacy practices/Distribution, add screenshots and reviewer notes, then submit for review. See [Chrome listing requirements](https://developer.chrome.com/docs/webstore/cws-dashboard-listing).
3. **Edge:** Open [Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/overview), create an extension entry, upload the same ZIP, then set properties, listing assets, availability and certification notes. See [Microsoft publishing requirements](https://learn.microsoft.com/microsoft-edge/extensions-chromium/publish/publish-extension).
4. Verify review status and matching public versions afterward. Packaging the extension is not submission or approval.

## Positioning

Lead with ownership of the recorded file, not a claim to beat every workflow. Loom’s [Starter recording length](https://support.atlassian.com/loom/docs/how-long-can-i-record/) is plan-limited; Screencastify describes its [free tier on its pricing page](https://www.screencastify.com/pricing). OpenRecord intentionally forgoes hosted sharing and editing in favor of local capture, disk streaming, and a small permissions footprint. These are different trade-offs, not performance claims.
