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
  assert.match(chk, /if \(!pic\.covers\.some\(c => c\.on\)\) \{/);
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
