// Offscreen composition keeps the overlay independent of the recorder tab's
// paint loop. The main thread manages device permissions and recording state.
self.onmessage = async ({ data }) => {
    const screen = data.screen.getReader(), camera = data.camera.getReader(), output = data.output.getWriter();
    let latestCamera = null, active = true;
    const cameraLoop = (async () => {
        try {
            while (active) {
                const { value, done } = await camera.read();
                if (done) break;
                if (!active) { value.close(); break; }
                latestCamera?.close();
                latestCamera = value;
            }
        } catch {
            // Screen continues if the camera ends.
        } finally {
            latestCamera?.close();
            latestCamera = null;
        }
    })();
    try {
        const { value: first, done } = await screen.read();
        if (done) throw new Error('Capture ended before it produced video.');
        const ratio = Math.min(1, data.maxWidth / first.displayWidth, data.maxHeight / first.displayHeight);
        const w = Math.max(2, Math.floor(first.displayWidth * ratio / 2) * 2);
        const h = Math.max(2, Math.floor(first.displayHeight * ratio / 2) * 2);
        const canvas = new OffscreenCanvas(w, h), ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) { first.close(); throw new Error('No compositor is available.'); }
        async function draw(frame) {
            let composed;
            try {
                ctx.fillStyle = '#101924';
                ctx.fillRect(0, 0, w, h);
                const fit = Math.min(w / frame.displayWidth, h / frame.displayHeight);
                ctx.drawImage(frame, (w - frame.displayWidth * fit) / 2, (h - frame.displayHeight * fit) / 2, frame.displayWidth * fit, frame.displayHeight * fit);
                const cam = latestCamera;
                if (cam) {
                    const cw = Math.round(Math.min(w * 0.24, h * 0.34));
                    const ch = Math.round(cw * 0.75), pad = Math.max(6, Math.round(w * 0.018));
                    const x = data.corner.endsWith('r') ? w - cw - pad : pad;
                    const y = data.corner.startsWith('b') ? h - ch - pad : pad;
                    const zoom = Math.max(cw / cam.displayWidth, ch / cam.displayHeight);
                    ctx.save();
                    ctx.beginPath();
                    ctx.roundRect(x, y, cw, ch, Math.max(3, Math.round(cw * 0.045)));
                    ctx.clip();
                    ctx.drawImage(cam, x + (cw - cam.displayWidth * zoom) / 2, y + (ch - cam.displayHeight * zoom) / 2, cam.displayWidth * zoom, cam.displayHeight * zoom);
                    ctx.restore();
                }
                composed = new VideoFrame(canvas, { timestamp: frame.timestamp });
                await output.write(composed);
            } finally {
                frame.close();
                composed?.close();
            }
        }
        await draw(first);
        self.postMessage({ ready: true });
        while (active) {
            const { value, done: ended } = await screen.read();
            if (ended) break;
            await draw(value);
        }
    } catch {
        self.postMessage({ failed: true });
    } finally {
        active = false;
        await Promise.allSettled([screen.cancel(), camera.cancel(), output.close(), cameraLoop]);
    }
};
