export function formatTime(ms) {
    const seconds = Math.floor(Math.max(0, ms) / 1000);
    return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
        .map(n => String(n).padStart(2, '0')).join(':');
}

export function recordingClock(now = () => performance.now()) {
    let resumedAt = null, total = 0;
    return {
        resume() { if (resumedAt === null) resumedAt = now(); },
        pause() { if (resumedAt !== null) { total += now() - resumedAt; resumedAt = null; } },
        elapsed() { return total + (resumedAt === null ? 0 : now() - resumedAt); }
    };
}

export function preferredMime(isSupported, audio) {
    const options = audio ? ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus']
        : ['video/webm;codecs=vp8', 'video/webm;codecs=vp9'];
    return [...options, 'video/webm'].find(isSupported) || '';
}

export function fileName(now = new Date()) {
    return 'OpenRecord-' + now.toISOString().slice(0, 19).replaceAll(':', '-') + 'Z.webm';
}

export function recorderMessage(error, stage) {
    if (error?.name === 'AbortError' && stage === 'file') return 'No file selected. You can still use the download option.';
    if (error?.name === 'NotAllowedError' || error?.name === 'AbortError') {
        return stage === 'devices'
            ? 'Camera or microphone access was not granted. Allow access in browser settings, or turn the option off.'
            : 'No source was shared. Choose a screen, window, or tab to start.';
    }
    if (error?.name === 'NotFoundError') return 'The selected screen, camera, or microphone is unavailable.';
    if (error?.name === 'NotReadableError') return 'The source could not be read. Check operating-system permissions or close other apps using it.';
    if (stage === 'file') return 'This device could not open a save location. Use the download option or choose another location.';
    return 'Recording could not start. Check browser permissions, then try a different source or disable optional devices.';
}

// Serialize writes and bound the pending disk queue. A stalled disk ends the
// session with a visible error instead of accumulating unbounded memory.
export function makeOutput({ writable, maxPending = 64 * 1024 * 1024, onFailure = () => {} } = {}) {
    let tail = Promise.resolve(), pending = 0, failure = null, chunks = [], bytes = 0, closed = false;
    const fail = error => {
        if (failure === null) {
            failure = error;
            onFailure(error);
        }
    };
    return {
        get bytes() { return bytes; },
        add(blob) {
            if (closed || failure || !blob?.size) return;
            if (!writable) { chunks.push(blob); bytes += blob.size; return; }
            if (pending + blob.size > maxPending) { fail(new Error('Disk writes could not keep up.')); return; }
            pending += blob.size;
            tail = tail.then(async () => {
                if (!failure) { await writable.write(blob); bytes += blob.size; }
            }).catch(fail).finally(() => { pending -= blob.size; });
        },
        async finish(type) {
            if (closed) throw new Error('Output is closed.');
            closed = true;
            await tail;
            if (failure) { if (writable) await writable.abort().catch(() => {}); throw failure; }
            if (writable) {
                try { await writable.close(); } catch (error) { await writable.abort().catch(() => {}); throw error; }
                return null;
            }
            const result = new Blob(chunks, { type });
            chunks = [];
            return result;
        },
        async abort() {
            if (closed) return;
            closed = true;
            chunks = [];
            await tail;
            if (writable) await writable.abort().catch(() => {});
        }
    };
}
