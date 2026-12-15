# OpenRecord

A free, open-source local screen recorder for desktop Chrome and Microsoft Edge. Choose a screen, window or browser tab, optionally include microphone, available source audio and a webcam overlay, and save a WebM file. Pause, resume and recorded-time controls are included. No account, upload, watermark or app-imposed time limit.

![OpenRecord recorder](docs/assets/recorder-ready.png)

[Project website](https://nirmalbrj7.github.io/OpenRecord/) · [Privacy policy](https://nirmalbrj7.github.io/OpenRecord/privacy.html) · [Latest release](https://github.com/nirmalbrj7/OpenRecord/releases/latest)

## Install from source

1. Clone or download this repository. Open `chrome://extensions` or `edge://extensions`.
2. Enable **Developer mode**, select **Load unpacked**, and choose the **extension** directory.
3. Click OpenRecord’s toolbar icon. Set the options, then choose a source in the browser picker. For long recording, **Choose file before recording** is recommended where available.
4. Keep the recorder tab open. Return to it to pause, resume or stop. The browser’s own Stop sharing button can also end and save a recording.

## Limits and privacy

Availability of audio for screen/window/tab capture varies by source, browser and OS; choose to share audio in the native picker if offered. Webcam overlay uses a modern Chromium media-processing feature. If your browser does not support it, uncheck the overlay and continue with plain capture. Browser or system permissions may be required. Pause stops adding frames/audio to the result but does not revoke device access. Only stop releases devices.

Direct-to-file saving is browser-supported where offered; download fallback holds data in memory. Storage, memory, browser or hardware limits can end long captures. The output is WebM, not MP4. Some players cannot seek in an unindexed live WebM file until it is remuxed. No manifest host permissions or uploads. See the [privacy policy](docs/privacy.html).

## Development and release

- Run `node --test tests/*.test.mjs` with Node 24.
- Run `node scripts/package.mjs` with the system `zip` utility. The runtime upload ZIP goes into `dist/`.
- See [store-publishing instructions](docs/publish.md) and [manual acceptance checks](docs/testing.md). The Chromium test driver is optional and uses external dev tools, not runtime dependencies.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [Apache-2.0 license](LICENSE) · [Donate (Ko-fi)](https://ko-fi.com/nirmalbrj7)
