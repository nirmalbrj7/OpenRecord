# Manual release checks

Use a disposable browser profile, a harmless sample page and the unpacked extension.

- Toolbar opens the new recorder tab. Tab through settings and actions; focus is visible and the text status changes without the clock repeatedly announcing.
- On each supported desktop OS, choose a screen, window and browser tab separately. Try canceling the picker and denying mic/camera access; ensure there is no active sharing afterward.
- Select shared audio where available and try with and without a mic. Verify the exported file, including camera overlay in each corner and screen fit, not just the preview.
- Pause for several seconds and resume. Elapsed recorded time should exclude the pause. Stop from both the extension and the native sharing indicator. Verify the browser no longer shows camera or microphone access.
- Pick a file first and verify the saved WebM in a suitable player. Try the memory/download fallback and use the retry link. Test low disk space and longer captures before depending on it for important work.
- Confirm the ZIP contains a root manifest and no test files, external scripts, or host permissions.

## 1.0.0 verification record

Eight Node acceptance tests and ZIP integrity checks passed. A Chromium smoke test exercised the recorder page and WebM encoder with synthetic screen, camera and microphone inputs: focusable controls at phone width, optional overlay, pause/resume, matching timer, WebM download, and device cleanup. A simulated save dialog also drove disk-write sequencing and source-ended finalization. The supplied screenshots show the actual recorder interface with a synthetic source.

A full unpacked Chrome installation with the OS-native source picker, real devices, and Microsoft Edge still needs the manual checks above. The isolated runner could not start full Chrome with an extension profile. Shared system audio availability was not verified.
