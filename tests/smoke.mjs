/**
 * English4Kids smoke test.
 *
 * Serves the repository from an in-process static server, opens the app in
 * headless Chromium, visits every main screen through the real home buttons,
 * and fails if any uncaught page error or console error shows up.
 *
 * Calls to outside hosts (Google Fonts, dictionary API, Gemini, CDNs) are
 * answered with an empty 204 so the test runs offline and never hangs.
 *
 * Run: npm test   (or: node tests/smoke.mjs)
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg'
};

function startServer() {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
    if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
      res.end(data);
    });
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// Home-screen buttons that open a screen, paired with the screen they should open.
const HUB_BUTTONS = [
  ['hub-btn-vocab', 'view-vocab-hub'],
  ['hub-btn-writing', 'view-writing-studio'],
  ['hub-btn-srs', 'view-srs'],
  ['hub-btn-milestones', 'view-milestones'],
  ['hub-btn-stories', 'view-stories-hub'],
  ['hub-btn-games', 'view-games-hub'],
  ['hub-btn-phonics', 'view-phonics'],
  ['hub-btn-treehouse', 'view-treehouse'],
  ['hub-btn-bedtime', 'view-bedtime-audio'],
  ['hub-btn-scavenger', 'view-scavenger'],
  ['btn-home-open-books', 'view-books-hub'],
  ['btn-home-open-talk', 'view-talk-studio'],
  ['btn-start-quest', null],
  ['btn-open-album', null]
];

// With today's time used up, the eye-break reminder must appear and must not
// go away through its own "rest" button, the back gesture or a reload.
async function checkEyeBreakLock(browser, base, watch, problems) {
  const context = await browser.newContext({ viewport: { width: 820, height: 1180 } });
  await context.route(url => !url.href.startsWith(base), route => route.fulfill({ status: 204, body: '' }));
  await context.addInitScript(() => {
    const d = new Date();
    const today = `${ d.getFullYear() }-${ String(d.getMonth() + 1).padStart(2, '0') }-${ String(d.getDate()).padStart(2, '0') }`;
    if (!sessionStorage.getItem('e4k_test_seeded')) {
      localStorage.setItem('e4k_parent_prefs_v1', JSON.stringify({ pin: null, dailyLimitMin: 10, usageDate: today, usedSeconds: 600, bonusSeconds: 0 }));
      sessionStorage.setItem('e4k_test_seeded', '1');
    }
  });
  const page = await context.newPage();
  watch(page, '[eye-break]');
  const isShown = () => page.evaluate(() => !document.getElementById('eye-break-modal').classList.contains('hidden'));

  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  if (!(await isShown())) problems.push('eye-break reminder not shown when over the daily limit');

  await page.locator('#btn-eye-break-rest').evaluate(el => el.click());
  await page.waitForTimeout(200);
  if (!(await isShown())) problems.push('eye-break reminder closed by its rest button');

  await page.goBack().catch(() => {});
  await page.waitForTimeout(300);
  if (!(await isShown())) problems.push('eye-break reminder closed by the back gesture');

  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(500);
  if (!(await isShown())) problems.push('eye-break reminder gone after reload');

  // Back closes the parent gate opened over the reminder, not the reminder.
  await page.locator('#btn-eye-break-unlock').click();
  await page.waitForTimeout(200);
  await page.goBack().catch(() => {});
  await page.waitForTimeout(300);
  const afterBack = await page.evaluate(() => ({
    gate: !document.getElementById('parent-gate-modal').classList.contains('hidden'),
    reminder: !document.getElementById('eye-break-modal').classList.contains('hidden')
  }));
  if (afterBack.gate || !afterBack.reminder) problems.push(`back over the parent gate: ${ JSON.stringify(afterBack) }`);

  // A parent can add 10 minutes: the gate must be on top and usable.
  await page.locator('#btn-eye-break-unlock').click();
  await page.waitForTimeout(200);
  const onTop = await page.evaluate(() => {
    const key = document.querySelector('#parent-gate-keypad [data-gate-key="5"]');
    const r = key.getBoundingClientRect();
    return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === key;
  });
  if (!onTop) {
    problems.push('parent gate opened behind the eye-break reminder');
  } else {
    const q = await page.locator('#parent-gate-question').textContent();
    const [a, b] = q.match(/\d+/g).map(Number);
    for (const d of String(a * b)) await page.locator(`[data-gate-key="${ d }"]`).click();
    await page.locator('[data-gate-key="ok"]').click();
    await page.waitForTimeout(200);
    if (await isShown()) problems.push('eye-break reminder still shown after a parent added 10 minutes');
  }

  await context.close();
}

// Parent gate: a correct answer opens the dashboard, three wrong answers lock
// the keypad, and removing a forgotten PIN asks for 2-digit × 2-digit sums.
async function checkParentGate(browser, base, watch, problems) {
  const context = await browser.newContext({ viewport: { width: 820, height: 1180 } });
  await context.route(url => !url.href.startsWith(base), route => route.fulfill({ status: 204, body: '' }));
  const page = await context.newPage();
  watch(page, '[gate]');
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(300);

  const openGate = async () => {
    await page.evaluate(() => window.openView('view-home'));
    await page.locator('#btn-parent-modal').evaluate(el => el.click());
  };
  const question = () => page.locator('#parent-gate-question').textContent();
  const type = async digits => {
    for (const d of String(digits)) await page.locator(`[data-gate-key="${ d }"]`).click();
    await page.locator('[data-gate-key="ok"]').click();
  };
  const solve = q => { const [a, b] = q.match(/\d+/g).map(Number); return { a, b, answer: a * b }; };

  await openGate();
  const first = solve(await question());
  if (first.a < 12 || first.b < 3) problems.push(`parent gate question too easy: ${ first.a } × ${ first.b }`);
  await type(first.answer);
  await page.waitForTimeout(200);
  const dash = await page.evaluate(() => document.querySelector('.view-section.active')?.id);
  if (dash !== 'view-parent-dashboard') problems.push(`correct gate answer opened ${ dash }, expected the dashboard`);

  await openGate();
  for (let i = 0; i < 3; i++) await type(1);
  const lockMsg = await page.locator('#parent-gate-error').textContent();
  if (!/chờ/.test(lockMsg || '')) problems.push(`no lockout after 3 wrong answers (message: ${ lockMsg })`);
  await type(solve(await question()).answer);
  const stillOpen = await page.evaluate(() => !document.getElementById('parent-gate-modal').classList.contains('hidden'));
  if (!stillOpen) problems.push('parent gate accepted an answer while locked');

  await page.evaluate(() => localStorage.setItem('e4k_parent_prefs_v1', JSON.stringify({ pin: '1234', dailyLimitMin: 0 })));
  await page.reload({ waitUntil: 'load' });
  await openGate();
  await page.locator('#btn-parent-gate-forgot').click();
  const forgot = solve(await question());
  if (forgot.b < 11) problems.push(`forgot-PIN question too easy: ${ forgot.a } × ${ forgot.b }`);

  await context.close();
}

// AI chat: the key travels in a header (not the URL), safety settings are
// sent, the child's profile name is not, a safety block becomes a gentle
// reply, and the key settings open only through the parent gate.
async function checkGeminiChat(browser, base, watch, problems) {
  const context = await browser.newContext({ viewport: { width: 820, height: 1180 } });
  const geminiCalls = [];
  await context.route(url => !url.href.startsWith(base), route => {
    const req = route.request();
    if (req.url().includes('generativelanguage.googleapis.com') && req.method() === 'POST') {
      geminiCalls.push({ url: req.url(), headers: req.headers(), body: req.postDataJSON() });
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ candidates: [{ finishReason: 'SAFETY', content: { parts: [] } }] })
      });
    }
    if (req.url().includes('generativelanguage.googleapis.com')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' });
    }
    return route.fulfill({ status: 204, body: '' });
  });
  await context.addInitScript(() => {
    localStorage.setItem('e4k_talk_prefs_v1', JSON.stringify({ geminiKey: 'TEST_KEY_123', geminiModel: 'gemini-3.5-flash-lite' }));
    localStorage.setItem('english4kids_profiles_v1', JSON.stringify({
      activeId: 'p1', profiles: [{ id: 'p1', name: 'Bống Secret', avatar: '🦁', ageGroup: 'age_6_7' }]
    }));
  });
  const page = await context.newPage();
  watch(page, '[gemini]');
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.openTalkStudio('ai'));
  await page.waitForTimeout(300);

  const configOpen = () => page.evaluate(() => document.getElementById('talk-ai-config-details').open);
  const gateOpen = () => page.evaluate(() => !document.getElementById('parent-gate-modal').classList.contains('hidden'));
  await page.locator('#talk-ai-config-details > summary').click();
  await page.waitForTimeout(200);
  if (await configOpen()) problems.push('Gemini key settings opened without the parent gate');
  if (!(await gateOpen())) problems.push('opening Gemini key settings did not ask for the parent gate');
  if (await gateOpen()) await page.locator('#btn-close-parent-gate').click();

  await page.locator('#ai-text-input').fill('Hello Leo');
  await page.locator('#ai-text-input').press('Enter');
  await page.waitForTimeout(800);

  if (!geminiCalls.length) {
    problems.push('AI chat sent no Gemini request');
  } else {
    const call = geminiCalls[0];
    if (/[?&]key=/.test(call.url)) problems.push('Gemini API key is in the request URL');
    if (call.headers['x-goog-api-key'] !== 'TEST_KEY_123') problems.push('Gemini API key header missing');
    if (!Array.isArray(call.body.safetySettings) || call.body.safetySettings.length < 4) problems.push('Gemini request has no safetySettings');
    if (JSON.stringify(call.body).includes('Bống Secret')) problems.push('child profile name sent to Gemini');
  }
  const lastBot = await page.locator('#ai-messages .talk-bubble.is-bot .tb-en').last().textContent().catch(() => '');
  if (!/something else/i.test(lastBot || '')) problems.push(`safety-blocked reply not handled gently (got: ${ lastBot })`);

  await context.close();
}

// Service worker: installs, caches the app shell, and answers an audio byte
// range request with a real 206 response built from the cached file.
async function checkServiceWorker(browser, base, problems) {
  const context = await browser.newContext({ serviceWorkers: 'allow' });
  await context.route(url => !url.href.startsWith(base), route => route.fulfill({ status: 204, body: '' }));
  const page = await context.newPage();
  page.on('pageerror', err => problems.push(`[sw] pageerror: ${ err.message }`));
  await page.goto(base, { waitUntil: 'load' });
  const ready = await page.evaluate(async () => {
    const timeout = new Promise(resolve => setTimeout(() => resolve(false), 15000));
    return Promise.race([navigator.serviceWorker.ready.then(() => true), timeout]);
  });
  if (!ready) {
    problems.push('service worker did not become ready');
    await context.close();
    return;
  }
  await page.reload({ waitUntil: 'load' });
  const result = await page.evaluate(async () => {
    const url = 'assets/audio/books/book_lion_mouse_p5.mp3';
    const full = await fetch(url).then(r => r.arrayBuffer());
    const part = await fetch(url, { headers: { Range: 'bytes=10-109' } });
    const partBuf = await part.arrayBuffer();
    const same = new Uint8Array(full.slice(10, 110)).every((b, i) => b === new Uint8Array(partBuf)[i]);
    const keys = await caches.keys();
    return {
      controlled: !!navigator.serviceWorker.controller,
      status: part.status,
      contentRange: part.headers.get('content-range'),
      length: partBuf.byteLength,
      same,
      keys
    };
  });
  if (!result.controlled) problems.push('page not controlled by the service worker after reload');
  if (result.status !== 206 || result.length !== 100 || !result.same || !/^bytes 10-109\//.test(result.contentRange || '')) {
    problems.push(`audio range request not served as 206: ${ JSON.stringify({ ...result, keys: undefined }) }`);
  }
  if (!result.keys.some(k => k.endsWith('-shell'))) problems.push(`no shell cache created (caches: ${ result.keys.join(', ') })`);
  await context.close();
}

// Google Cloud TTS: the key travels in a header, never in the request URL.
async function checkCloudTts(browser, base, watch, problems) {
  const context = await browser.newContext();
  const ttsCalls = [];
  await context.route(url => !url.href.startsWith(base), route => {
    const req = route.request();
    if (req.url().includes('texttospeech.googleapis.com')) {
      ttsCalls.push({ url: req.url(), headers: req.headers() });
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    }
    return route.fulfill({ status: 204, body: '' });
  });
  await context.addInitScript(() => {
    localStorage.setItem('english4kids_voice_prefs_v1', JSON.stringify({
      speechEngine: 'google', cloudProvider: 'google', cloudApiKey: 'TTS_KEY_456', accent: 'en-US'
    }));
  });
  const page = await context.newPage();
  watch(page, '[tts]');
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.speakEnglish('The lion is sleeping under the big tree.', 0.92));
  await page.waitForTimeout(800);
  if (!ttsCalls.length) {
    problems.push('Google Cloud TTS was not called');
  } else {
    if (ttsCalls.some(c => /[?&]key=/.test(c.url))) problems.push('Cloud TTS API key is in the request URL');
    if (ttsCalls[0].headers['x-goog-api-key'] !== 'TTS_KEY_456') problems.push('Cloud TTS API key header missing');
  }
  await context.close();
}

async function main() {
  const server = await startServer();
  const base = `http://127.0.0.1:${ server.address().port }/`;
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 820, height: 1180 }, serviceWorkers: 'allow' });
  await context.route(url => !url.href.startsWith(base), route => route.fulfill({ status: 204, body: '' }));

  const problems = [];
  const watch = (pg, label) => {
    pg.on('pageerror', err => problems.push(`${ label } pageerror: ${ err.message }`));
    pg.on('console', msg => {
      if (msg.type() !== 'error') return;
      const text = msg.text();
      // Failed loads of outside resources are expected here (they are stubbed).
      if (/Failed to load resource/i.test(text)) return;
      problems.push(`${ label } console.error: ${ text }`);
    });
  };

  const page = await context.newPage();
  watch(page, '[main]');

  const t0 = Date.now();
  await page.goto(base, { waitUntil: 'load' });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(800);

  const visited = [];
  for (const [btnId, expectedView] of HUB_BUTTONS) {
    await page.evaluate(() => window.openView && window.openView('view-home'));
    await page.evaluate(() => document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.add('hidden')));
    // The feature tiles live on the "Thư Viện Tự Do" tab of the home screen.
    if (btnId.startsWith('hub-btn-')) await page.locator('#home-tab-library').click();
    const btn = page.locator(`#${ btnId }`);
    if (!(await btn.count()) || !(await btn.isVisible())) {
      problems.push(`missing or hidden home button #${ btnId }`);
      continue;
    }
    // Some home buttons pulse forever, so click through the DOM instead of waiting for them to settle.
    await btn.evaluate(el => el.click());
    await page.waitForTimeout(300);
    const active = await page.evaluate(() => document.querySelector('.view-section.active')?.id || null);
    if (expectedView && active !== expectedView) {
      problems.push(`#${ btnId } opened ${ active }, expected ${ expectedView }`);
    }
    visited.push(`${ btnId } -> ${ active }`);
  }

  // The vendored Kokoro TTS library loads from this site and exposes its API
  // (the ~86 MB model itself is not downloaded here).
  const kokoro = await page.evaluate(async () => {
    try {
      const mod = await import('./third_party/kokoro-js-1.2.1/kokoro.web.js');
      return typeof mod.KokoroTTS?.from_pretrained === 'function' ? 'ok' : 'missing KokoroTTS.from_pretrained';
    } catch (err) {
      return String(err);
    }
  });
  if (kokoro !== 'ok') problems.push(`vendored Kokoro library: ${ kokoro }`);

  // Restoring a backup removes progress of profiles that are not in it.
  const restore = await page.evaluate(() => {
    localStorage.setItem('english4kids_progress_gone', '{"stars":1}');
    const ok = window.restoreAllProfilesBundle({
      activeId: 'keep',
      profiles: [{ id: 'keep', name: 'Bé A', avatar: '🦁', ageGroup: 'age_6_7' }],
      progressById: { keep: { stars: 5 }, stranger: { stars: 9 } }
    });
    return {
      ok,
      keep: localStorage.getItem('english4kids_progress_keep'),
      gone: localStorage.getItem('english4kids_progress_gone'),
      stranger: localStorage.getItem('english4kids_progress_stranger')
    };
  });
  if (!restore.ok || !restore.keep || restore.gone !== null || restore.stranger !== null) {
    problems.push(`restore left orphan progress: ${ JSON.stringify(restore) }`);
  }

  // A failed save (storage full) is reported on screen instead of only in the console.
  const toast = await page.evaluate(() => {
    const realSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (/^english4kids_(v1_)?progress/.test(String(k))) throw new DOMException('full', 'QuotaExceededError');
      return realSet.call(this, k, v);
    };
    state.stars += 1;
    saveProgress();
    Storage.prototype.setItem = realSet;
    const el = document.getElementById('e4k-back-toast');
    return el && el.classList.contains('is-visible') ? el.textContent : '';
  });
  if (!/Không lưu được/.test(toast)) problems.push('no on-screen warning when saving progress fails');

  // The parent gate opens from the header button.
  await page.evaluate(() => window.openView('view-home'));
  await page.locator('#btn-parent-modal').evaluate(el => el.click());
  const gateOpen = await page.evaluate(() => !document.getElementById('parent-gate-modal').classList.contains('hidden'));
  if (!gateOpen) problems.push('parent gate did not open');

  await checkEyeBreakLock(browser, base, watch, problems);
  await checkParentGate(browser, base, watch, problems);
  await checkGeminiChat(browser, base, watch, problems);
  await checkCloudTts(browser, base, watch, problems);
  await checkServiceWorker(browser, base, problems);

  await browser.close();
  server.close();

  console.log(`Loaded in ${ loadMs } ms`);
  visited.forEach(v => console.log(`  ok ${ v }`));
  if (problems.length) {
    console.error(`\n${ problems.length } problem(s):`);
    problems.forEach(p => console.error(`  ✗ ${ p }`));
    process.exit(1);
  }
  console.log('\nSmoke test passed.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
