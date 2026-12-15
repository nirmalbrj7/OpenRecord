import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileName, formatTime, makeOutput, preferredMime, recorderMessage, recordingClock } from '../extension/core.mjs';

test('clock excludes pause time and handles long recordings', () => {
    let now = 100;
    const timer = recordingClock(() => now);
    timer.resume();
    now += 5200;
    assert.equal(timer.elapsed(), 5200);
    timer.pause();
    now += 20000;
    assert.equal(timer.elapsed(), 5200);
    timer.resume();
    now += 1200;
    assert.equal(formatTime(timer.elapsed()), '00:00:06');
    assert.equal(formatTime(125 * 3_600_000), '125:00:00');
});
test('file name is stable and avoids invalid Windows punctuation', () => {
    assert.equal(fileName(new Date('2026-12-15T01:02:03Z')), 'OpenRecord-2026-12-15T01-02-03Z.webm');
});
test('encoder selects tested WebM, not an unsupported default type', () => {
    assert.equal(preferredMime(value => value === 'video/webm;codecs=vp8,opus', true), 'video/webm;codecs=vp8,opus');
    assert.equal(preferredMime(value => value === 'video/webm', false), 'video/webm');
    assert.equal(preferredMime(() => false, true), '');
});
test('memory sink emits one ordered result and ignores empty chunks', async () => {
    const output = makeOutput();
    for (const data of ['a', '', 'bc']) output.add(new Blob([data]));
    const blob = await output.finish('video/webm');
    assert.equal(await blob.text(), 'abc');
    assert.equal(blob.type, 'video/webm');
    assert.equal(output.bytes, 3);
});
test('disk sink commits in order', async () => {
    const effects = [];
    const output = makeOutput({ writable: {
        async write(blob) { effects.push(await blob.text()); },
        async close() { effects.push('committed'); },
        async abort() { effects.push('aborted'); }
    } });
    output.add(new Blob(['1']));
    output.add(new Blob(['2']));
    assert.equal(await output.finish('video/webm'), null);
    assert.deepEqual(effects, ['1', '2', 'committed']);
});
test('disk error and queue limit abort the file without a success result', async () => {
    let failures = 0, aborts = 0;
    const disk = { async write() { throw new Error('disk full'); }, async close() { assert.fail('disk should not commit'); }, async abort() { aborts++; } };
    const bad = makeOutput({writable:disk,onFailure:()=>failures++});
    bad.add(new Blob(['hi']));
    await assert.rejects(bad.finish('video/webm'), /disk full/);
    const slow = makeOutput({writable:disk,maxPending:1,onFailure:()=>failures++});
    slow.add(new Blob(['hi']));
    await assert.rejects(slow.finish('video/webm'), /keep up/);
    assert.equal(aborts, 2);
    assert.equal(failures, 2);
});
test('device denial and source cancellation are distinguished', () => {
    assert.match(recorderMessage({name:'NotAllowedError'}, 'devices'), /Camera or microphone/);
    assert.match(recorderMessage({name:'NotAllowedError'}, 'capture'), /No source was shared/);
});
test('manifest has no browser host, read-tab, or storage permission', async () => {
    const dir = new URL('../extension/', import.meta.url);
    const manifest = JSON.parse(await readFile(new URL('manifest.json', dir), 'utf8'));
    for(const key of ['permissions','optional_permissions','host_permissions','optional_host_permissions','content_scripts']) assert.equal(manifest[key],undefined);
    assert.match(manifest.content_security_policy.extension_pages, /connect-src 'none'/);
    for(const path of [manifest.background.service_worker, ...Object.values(manifest.icons), 'recorder.html','privacy.html']) await readFile(new URL(path,dir));
});
