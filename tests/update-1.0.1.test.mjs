// Copyright (C) 2026 Anonaconda Code Lab · SPDX-License-Identifier: GPL-3.0-or-later
// Redact 1.0.1: zooming to tap the right thing, "nothing covered" keeps the original picture (hidden data removed),
// and Remark's fixes: a share folder per share, one Save or Share at a time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
await import('../src/paint.js');
const Paint = globalThis.RedactPaint;
const r = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('Paint.same: only exactly the same pixels count as the same picture', () => {
  const a = new Uint8ClampedArray([1, 2, 3, 255, 4, 5, 6, 255]);
  assert.equal(Paint.same(a, new Uint8ClampedArray(a)), true);
  const b = new Uint8ClampedArray(a); b[5] = 6;
  assert.equal(Paint.same(a, b), false, 'one value off by one');
  assert.equal(Paint.same(a, a.subarray(0, 4)), false, 'a different size');
  assert.equal(Paint.same(a, null), false);
});

test('nothing covered: the original is cleaned losslessly, must show the same pixels, and says so in large letters', () => {
  const s = r('src/save.js'), chk = s.split('async function check(pic)')[1].split('\n  }\n')[0];
  // only when no cover is on, and only for the picture kinds the cleaner handles
  assert.match(chk, /if \(!pic\.covers\.some\(c => c\.on\) && /);
  assert.match(chk, /\['jpeg', 'png', 'webp'\]\.includes\(det\.type\)/);
  assert.match(chk, /await Clean\.clean\(pic\.bytes\)/);
  // the cleaned file must decode to exactly the original's pixels, or a new picture is made as before
  assert.match(chk, /if \(d && Paint\.same\(d\.data, orig\.data\)\) \{ out = cleaned;[^\n]*lossless = true;/);
  assert.match(chk, /if \(!lossless\) \{[\s\S]*Paint\.paint\(/);
  // the same re-check and hidden-data check follow for both routes
  const at = k => chk.indexOf(k);
  assert.ok(at("$('keptNote').hidden = !lossless") > 0 && at("$('keptNote').hidden = !lossless") < at('await A.find(back)'));
  assert.ok(at('await A.find(back)') < at('Clean.inspect(out)'));
  assert.match(chk, /const name = outName\(pic, ext\);/);
  // the note: hidden until a lossless result, hidden again for every new check, prominent
  const body = r('src/body.html');
  assert.match(body, /<p class="kept-note" id="keptNote" role="status" hidden><b>Nothing covered:<\/b> the original picture kept, hidden data removed\.<\/p>/);
  assert.ok(body.indexOf('id="keptNote"') < body.indexOf('id="checkImg"'), 'above the picture');
  assert.match(s, /\$\('keptNote'\)\.hidden = true;/);
  assert.match(r('src/style.css'), /\.kept-note\{[^}]*border:2px solid var\(--accent\)[^}]*font-size:17px/);
  assert.match(s, /'image\/webp': \{ description: 'WebP picture'/, 'a WebP original saves as WebP');
});

test('zooming: double-tap, ambiguous taps, a short wait for finger taps only, hints lead with zooming', () => {
  const e = r('src/editor.js');
  assert.match(e, /finger: e\.pointerType === 'touch'/);
  assert.match(e, /if \(!d\.finger\) \{ tapAt\(hit\(\.\.\.toPic\(\.\.\.d\.start\)\)\); return; \}/, 'a mouse click acts at once');
  assert.match(e, /const DOUBLE_MS = 250;/);
  assert.match(e, /animateTo\(zoomedIn\(\) \? fitted\(\) : zoomedOn\(3, \.\.\.p\.pt\)\)/, 'double-tap zooms in, or back out');
  assert.match(e, /A\.toast\('Zoomed in so you can pick the right one\.'\)/);
  assert.match(e, /if \(ed\.v\.s >= ed\.fit \* MAX_ZOOM \* 0\.99\) return \{ c: at \|\| \[\.\.\.seen\]\[0\] \};/, 'fully zoomed in: no more guessing');
  assert.match(e, /flushTap\(\); ed\.tool = t;/, 'a waiting tap is not lost when the tool changes');
  assert.match(e, /select: 'Zoom in first \(pinch or double-tap\) to tap small things exactly\./);
  assert.match(r('docs/MANUAL.md'), /\*\*Zoom in first\*\* to work on small things/);
});

test('Android share: a folder of its own for each share, never reused (as in Remark)', () => {
  const j = r('mobile/android/app/src/main/java/com/anonacondacodelab/redact/RedactPlugin.java');
  assert.match(j, /shareCur = new File\(d, java\.util\.UUID\.randomUUID\(\)\.toString\(\)\)/);
  assert.match(j, /new File\(shareCur, String\.valueOf\(index\)\)/);
  assert.match(j, /new File\(shareCur, String\.valueOf\(i\)\)\.listFiles\(\)/);
  assert.ok(!/new File\(shareDir\(\), String\.valueOf/.test(j));
});

test('Save and Share: one at a time, each marks its own result', () => {
  const s = r('src/save.js');
  for (const b of ['btnSave', 'btnShare']) assert.match(s, new RegExp(`\\$\\('${b}'\\)\\.onclick = once\\(`));
  assert.match(s, /if \(busy \|\| !r \|\| !r\.bytes\) return;/);
  assert.match(s, /finally \{ busy = false;/);
  assert.ok(!/saved\(\);/.test(s));
  assert.match(s, /countUse\(cur === r\);/);
});

test('CodeRabbit PR #3: animated and see-through pictures are redrawn; waiting taps act before anything else', async () => {
  const s = r('src/save.js');
  assert.match(s, /if \(!pic\.covers\.some\(c => c\.on\) && !animated\(pic\.bytes\) && opaque\(orig\.data\)\) \{/);
  // the animation check itself, on real chunk layouts
  const body = s.slice(s.indexOf('  function animated(b) {'), s.indexOf('  function opaque('));
  const animated = new Function('b', body.replace('function animated(b) {', '').replace(/\}\s*$/, ''));
  const chunk = (t, data = []) => { const n = data.length; return [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255, ...Buffer.from(t), ...data, 0, 0, 0, 0]; };
  const png = (...c) => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...chunk('IHDR', new Array(13).fill(0)), ...c.flat(), ...chunk('IEND')]);
  assert.equal(animated(png(chunk('acTL', new Array(8).fill(0)), chunk('IDAT', [1]))), true, 'APNG');
  assert.equal(animated(png(chunk('IDAT', [1]))), false, 'still PNG');
  assert.equal(animated(png(chunk('IDAT', [1]), chunk('acTL', new Array(8).fill(0)))), false, 'acTL after IDAT is not an APNG');
  const webp = (...c) => { const d = c.flat(); const n = d.length + 4; return new Uint8Array([...Buffer.from('RIFF'), n & 255, (n >> 8) & 255, (n >> 16) & 255, n >>> 24, ...Buffer.from('WEBP'), ...d]); };
  const wc = (t, data) => [...Buffer.from(t), data.length & 255, (data.length >> 8) & 255, 0, 0, ...data, ...(data.length & 1 ? [0] : [])];
  assert.equal(animated(webp(wc('VP8X', [0x02, 0, 0, 0, 0, 0, 0, 0, 0, 0]), wc('ANIM', [0, 0, 0, 0, 0, 0]))), true, 'animated WebP');
  assert.equal(animated(webp(wc('VP8X', [0x10, 0, 0, 0, 0, 0, 0, 0, 0, 0]), wc('VP8 ', [1, 2, 3]))), false, 'still WebP with alpha flag only');
  assert.equal(animated(webp(wc('VP8 ', [1, 2, 3]))), false, 'simple WebP');
  // see-through pixels
  const opaque = new Function('px', s.slice(s.indexOf('function opaque(px) {') + 21, s.indexOf('\n', s.indexOf('function opaque(px) {'))).replace(/\}\s*$/, ''));
  assert.equal(opaque(new Uint8ClampedArray([1, 2, 3, 255, 4, 5, 6, 255])), true);
  assert.equal(opaque(new Uint8ClampedArray([1, 2, 3, 255, 4, 5, 6, 0])), false);
  // a waiting finger tap acts before a button, a key, a wheel zoom, a pinch or a pan changes anything
  const e = r('src/editor.js');
  assert.match(e, /document\.addEventListener\('pointerdown', e => \{ if \(e\.target !== canvas\) flushTap\(\); \}, true\);/);
  // safe because the category bar updates its buttons in place: a pressed button is never replaced before its click
  assert.match(e, /if \(ids\.length && ids\.join\(\) === have\.join\(\)\) \{[\s\S]*?return;\n    \}/);
  assert.match(e, /const list = ed\.pic\.covers\.filter\(c => c\.cat === cat\.id\);\n\s*remember\(\); const to = list\.some\(c => !c\.on\)/, 'counted when pressed');
  // on the canvas: a mouse, another tool, a press elsewhere or a resize handle lets the waiting tap act first
  assert.match(e, /if \(pending && \(e\.pointerType !== 'touch' \|\| ed\.tool !== 'select' \|\| handle\(\)\[1\] >= 0 \|\|\n\s*Math\.hypot\(sx - pending\.pt\[0\], sy - pending\.pt\[1\]\) >= 30\)\) flushTap\(\);/);
  assert.match(e, /flushTap\(\);\n    if \(ed\.tool === 'select'\) \{\n      const \[sel, corner\] = handle\(\);/, 'the handle is looked up again after the tap acted');
  assert.match(e, /document\.addEventListener\('keydown', \(\) => flushTap\(\), true\);/);
  assert.match(e, /e\.preventDefault\(\); flushTap\(\); cancelAnimationFrame\(anim\);/);
  assert.match(e, /if \(pointers\.size === 2\) \{[^\n]*\n\s*flushTap\(\);/);
  assert.match(e, /> 8\) \{ flushTap\(\); d\.mode = 'pan'; \}/);
  // the encoding canvas is released before the new file is decoded
  assert.match(s, /convertToBlob\(\{ type: mime, quality: 0\.92 \}\);\n\s*cv\.width = cv\.height = 1;/);
});
