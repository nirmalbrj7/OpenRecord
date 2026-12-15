export function supportsOverlay() {
    return typeof MediaStreamTrackProcessor === 'function'
        && typeof MediaStreamTrackGenerator === 'function'
        && typeof OffscreenCanvas === 'function';
}

export function composeVideo(screen, camera, options, onFailure) {
    const screenReader = new MediaStreamTrackProcessor({ track: screen, maxBufferSize: 1 }).readable;
    const cameraReader = new MediaStreamTrackProcessor({ track: camera, maxBufferSize: 1 }).readable;
    const track = new MediaStreamTrackGenerator({ kind: 'video' });
    const worker = new Worker('compose-worker.js');
    let ready = false, rejectReady;
    const startup = new Promise((resolve, reject) => {
        rejectReady = reject;
        worker.onmessage = ({ data }) => {
            if (data.ready) { ready = true; resolve(); }
            if (data.failed) ready ? onFailure() : reject(new Error('Compositor setup failed.'));
        };
        worker.onerror = () => ready ? onFailure() : reject(new Error('Compositor setup failed.'));
    });
    const stop = () => {
        rejectReady(new Error('Compositor stopped.'));
        worker.terminate();
        track.stop();
    };
    const timer = setTimeout(() => { if (!ready) stop(); }, 8000);
    worker.postMessage({ screen: screenReader, camera: cameraReader, output: track.writable, ...options },
        [screenReader, cameraReader, track.writable]);
    return { track, ready: startup.finally(() => clearTimeout(timer)), stop };
}

export async function mixAudio(shared, microphone, context) {
    const tracks = [...shared, ...microphone];
    if (tracks.length < 2) return tracks;
    await context.resume();
    const destination = context.createMediaStreamDestination();
    for (const track of tracks) {
        const input = context.createMediaStreamSource(new MediaStream([track]));
        const gain = context.createGain();
        gain.gain.value = 1 / Math.sqrt(tracks.length);
        input.connect(gain).connect(destination);
    }
    return destination.stream.getAudioTracks();
}
