import { fileName, formatTime, makeOutput, preferredMime, recorderMessage, recordingClock } from './core.mjs';
import { composeVideo, mixAudio, supportsOverlay } from './composition.mjs';

const el = id => document.getElementById(id);
const preview = el('preview'), placeholder = el('placeholder');
const start = el('start'), pause = el('pause'), stop = el('stop');
const options = el('options'), error = el('error'), status = el('status');
const download = el('download'), timer = el('timer'), tag = el('state-tag');
const pickFile = el('pick-file'), clearFile = el('clear-file'), destination = el('destination');
const states = {idle:'Ready', preparing:'Choosing source', recording:'Recording', paused:'Paused', saving:'Saving', complete:'File ready'};
const busy = new Set(['preparing', 'recording', 'paused', 'saving']);
let state = 'idle', current = null, selectedFile = null, blobUrl = null;
let pickerOpen = false;
const quality = { balanced: { maxWidth:1920, maxHeight:1080, bits:5_000_000 }, compact: { maxWidth:1280, maxHeight:720, bits:2_500_000 } };

function render(next) {
    state = next;
    tag.textContent = states[next];
    tag.dataset.state = next;
    options.disabled = busy.has(next) || pickerOpen;
    start.hidden = ['recording', 'paused', 'saving'].includes(next);
    start.disabled = next === 'preparing' || pickerOpen;
    pause.hidden = stop.hidden = !['recording', 'paused'].includes(next);
    pause.textContent = next === 'paused' ? 'Resume' : 'Pause';
    pause.setAttribute('aria-pressed', String(next === 'paused'));
    document.title = next === 'recording' ? 'Recording • OpenRecord' : next === 'paused' ? 'Paused • OpenRecord' : 'OpenRecord | Screen recorder';
}
function showError(message = '') {
    error.textContent = message;
    error.hidden = !message;
}
function updateDestination() {
    destination.textContent = selectedFile
        ? 'Write directly to ' + selectedFile.name + ' on this device.'
        : 'Download after recording. Uses memory until saved.';
    clearFile.hidden = !selectedFile;
    pickFile.textContent = selectedFile ? 'Choose another file' : 'Choose file before recording';
}
function dismissDownload() {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    blobUrl = null;
    download.hidden = true;
    download.removeAttribute('href');
}
function releaseMedia(session) {
    clearInterval(session.interval);
    session.compositor?.stop();
    for (const stream of [session.screen, session.devices]) for (const track of stream?.getTracks() ?? []) track.stop();
    if (session.audio && session.audio.state !== 'closed') void session.audio.close().catch(() => {});
    preview.pause();
    preview.srcObject = null;
    preview.hidden = true;
    placeholder.hidden = false;
}
function beginStop(session, message, problem = '') {
    if (current !== session || session.stopping) return;
    session.stopping = true;
    session.problem = problem;
    session.clock.pause();
    timer.textContent = formatTime(session.clock.elapsed());
    render('saving');
    status.textContent = message;
    if (session.recorder.state !== 'inactive') session.recorder.stop();
}
async function complete(session) {
    let saved = false;
    releaseMedia(session);
    try {
        if (session.problem) throw new Error(session.problem);
        const blob = await session.output.finish(session.recorder.mimeType || 'video/webm');
        if (!session.output.bytes) throw new Error('No video was recorded. Try recording for at least a moment.');
        if (blob) {
            blobUrl = URL.createObjectURL(blob);
            download.href = blobUrl;
            download.download = session.name;
            download.hidden = false;
            download.click();
            status.textContent = 'Recording ready. Use Download recording if it did not save automatically.';
        } else {
            status.textContent = 'Saved to ' + session.name + '.';
        }
        saved = true;
    } catch (cause) {
        await session.output.abort();
        showError(session.problem || cause.message || 'The file could not be saved.');
        status.textContent = 'Recording ended without a saved file. Check available storage and try again.';
    } finally {
        current = null;
        updateDestination();
        render(saved ? 'complete' : 'idle');
        if (!download.hidden) download.focus(); else start.focus();
    }
}

pickFile.addEventListener('click', async () => {
    if (busy.has(state) || pickerOpen) return;
    pickerOpen = true;
    render(state);
    try {
        selectedFile = await window.showSaveFilePicker({
            suggestedName: fileName(),
            types: [{ description:'WebM video', accept:{ 'video/webm':['.webm'] } }]
        });
        updateDestination();
        showError();
    } catch (cause) {
        if (cause.name !== 'AbortError') showError(recorderMessage(cause, 'file'));
    } finally { pickerOpen = false; render(state); }
});
if (typeof showSaveFilePicker !== 'function') {
    pickFile.hidden = true;
    el('options').querySelector('.save > small').textContent = 'Direct-to-file saving is not available here. Long recordings can use substantial memory.';
}
clearFile.addEventListener('click', () => { selectedFile = null; updateDestination(); pickFile.focus(); });
el('cam').addEventListener('change', () => { el('corner-row').hidden = !el('cam').checked; });

start.addEventListener('click', async () => {
    if (busy.has(state) || pickerOpen) return;
    showError();
    if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder !== 'function') {
        showError('Screen recording is not available in this browser context. Open OpenRecord using the Chrome or Edge toolbar.');
        return;
    }
    const withMic = el('mic').checked, withCam = el('cam').checked, withShared = el('source-audio').checked;
    if (withCam && !supportsOverlay()) {
        showError('Webcam composition is not supported in this browser. Update Chrome or Edge, or uncheck Webcam overlay.');
        return;
    }
    const profile = quality[el('quality').value], corner = el('corner').value;
    const session = { clock: recordingClock(), name: selectedFile?.name || fileName() };
    let stage = 'capture', writable = null, qualityNotice = '';
    current = session;
    render('preparing');
    status.textContent = 'Use the browser picker to choose a source.';
    try {
        // Start both prerequisites synchronously within the Start click.
        if (withMic && withShared && typeof AudioContext === 'function') {
            session.audio = new AudioContext();
            void session.audio.resume().catch(() => {});
        }
        session.screen = await navigator.mediaDevices.getDisplayMedia({
            video: { frameRate: { ideal: 30 } },
            audio: withShared,
            ...(withShared ? {systemAudio:'include', windowAudio:'system'} : {}),
            selfBrowserSurface: 'exclude'
        });
        const screenTrack = session.screen.getVideoTracks()[0];
        if (!screenTrack || screenTrack.readyState === 'ended') throw new Error('Capture ended.');
        try { await screenTrack.applyConstraints({ width:{max:profile.maxWidth},height:{max:profile.maxHeight},frameRate:{max:30} }); }
        catch { qualityNotice = ' The source could not use the selected frame size.'; }
        stage = 'devices';
        if (withMic || withCam) session.devices = await navigator.mediaDevices.getUserMedia({
            audio: withMic ? { echoCancellation:true, noiseSuppression:true } : false,
            video: withCam ? { width:{ideal:640}, height:{ideal:480}, frameRate:{ideal:24} } : false
        });
        stage = 'capture';
        const shared = session.screen.getAudioTracks(), mic = session.devices?.getAudioTracks() ?? [];
        if (shared.length + mic.length > 1 && !session.audio) throw new Error('Audio mixing unavailable.');
        const audio = await mixAudio(shared, mic, session.audio);
        if (withCam) {
            session.compositor = composeVideo(screenTrack, session.devices.getVideoTracks()[0], { ...profile, corner },
                () => { if (session.recorder) beginStop(session, 'Saving after webcam composition stopped.'); });
            await session.compositor.ready;
        }
        if (screenTrack.readyState === 'ended') throw new Error('Capture ended.');
        const stream = new MediaStream([session.compositor?.track || screenTrack, ...audio]);
        const mimeType = preferredMime(t => MediaRecorder.isTypeSupported(t), audio.length > 0);
        if (!mimeType) throw new Error('WebM encoding unavailable.');
        session.recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond:profile.bits });
        if (selectedFile) {
            stage = 'file';
            writable = await selectedFile.createWritable();
        }
        session.output = makeOutput({ writable, onFailure: () => beginStop(session, 'Stopping because the disk could not keep up.', 'The file could not be written. Check free space and choose a writable location.') });
        session.recorder.addEventListener('dataavailable', event => session.output.add(event.data));
        session.recorder.addEventListener('error', () => beginStop(session, 'The browser stopped the recorder.', 'A browser recording error prevented the video from being saved.'));
        session.recorder.addEventListener('stop', () => void complete(session), { once:true });
        screenTrack.addEventListener('ended', () => beginStop(session, 'Sharing ended. Saving the recording.'), { once:true });
        if (screenTrack.readyState === 'ended') throw new Error('Capture ended.');
        session.recorder.start(1000);
        selectedFile = null; // Always require a fresh destination for each recording.
        dismissDownload();
        preview.srcObject = stream;
        preview.hidden = false;
        placeholder.hidden = true;
        void preview.play().catch(() => {});
        session.clock.resume();
        timer.textContent = '00:00:00';
        session.interval = setInterval(() => { timer.textContent = formatTime(session.clock.elapsed()); }, 250);
        render('recording');
        status.textContent = 'Recording. Keep this tab open.' + (withShared && !shared.length ? ' Shared audio was not provided by the browser.' : '') + qualityNotice;
        pause.focus();
    } catch (cause) {
        releaseMedia(session);
        if (session.output) await session.output.abort();
        else if (writable) await writable.abort().catch(() => {});
        current = null;
        render('idle');
        showError(recorderMessage(cause, stage));
        status.textContent = 'No recording is running.';
        start.focus();
    }
});
pause.addEventListener('click', () => {
    if (!current || current.stopping) return;
    if (state === 'recording' && current.recorder.state === 'recording') {
        current.recorder.pause(); current.clock.pause(); render('paused');
        status.textContent = 'Paused. The browser still shares the source until you stop.';
    } else if (state === 'paused' && current.recorder.state === 'paused') {
        current.recorder.resume(); current.clock.resume(); render('recording');
        status.textContent = 'Recording. Keep this tab open.';
    }
    timer.textContent = formatTime(current.clock.elapsed());
});
stop.addEventListener('click', () => { if (current) beginStop(current, 'Finishing your local video…'); });
window.addEventListener('beforeunload', event => {
    if (!busy.has(state)) return;
    event.preventDefault();
    event.returnValue = '';
});
window.addEventListener('pagehide', () => {
    if (current && !current.stopping) releaseMedia(current);
    dismissDownload();
});
