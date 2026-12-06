/**
 * English4Kids service worker: makes repeat visits fast and lets the app work offline.
 *
 * - App code (HTML/JS/CSS): network first, so a new version on GitHub Pages shows up
 *   right away; the cached copy is used only when offline.
 * - Images, fonts and word-audio MP3s: cache first, so each picture or sound is
 *   downloaded once and then appears instantly.
 *   - Pictures and sounds from other sites are fetched with CORS when the site
 *     allows it. An "opaque" (no-CORS) copy counts as several MB against the
 *     storage quota whatever its real size, so those go to a small separate cache.
 *   - Audio players ask for byte ranges; those are answered from the cached
 *     file with a proper 206 response (Safari will not play audio otherwise).
 */
const VERSION = 'e4k-v19';
const SHELL_CACHE = `${ VERSION }-shell`;
const MEDIA_CACHE = `${ VERSION }-media`;
const OPAQUE_CACHE = `${ VERSION }-opaque`;
const MAX_MEDIA_ENTRIES = 1500;
const MAX_OPAQUE_ENTRIES = 40;

const SHELL_FILES = [
  './',
  'index.html',
  'css/01-base-home.css',
  'css/02-flashcards-quiz.css',
  'css/03-games-phonics.css',
  'css/04-search-theatre-layout.css',
  'css/05-backup-srs-exams.css',
  'css/06-voice-theatre-profiles.css',
  'css/07-montessori-art.css',
  'css/08-storybook-world.css',
  'css/09-quest-install-speed.css',
  'css/10-books.css',
  'css/11-talk-studio.css',
  'css/12-features-curriculum.css',
  'css/13-ai-chat-treehouse.css',
  'css/14-parent.css',
  'css/15-bedtime.css',
  'css/16-call-leo.css',
  'css/17-scavenger.css',
  'utils.js',
  'vocab-data.js',
  'profiles.js',
  'app.js',
  'voice.js',
  'kokoro-worker.js',
  'art.js',
  'games.js',
  'phonics.js',
  'tracing.js',
  'stories-data.js',
  'stories.js',
  'books-data.js',
  'books.js',
  'talk-data.js',
  'talk.js',
  'srs.js',
  'milestones.js',
  'backup.js',
  'quest.js',
  'writing.js',
  'journey.js',
  'treehouse.js',
  'parent.js',
  'bedtime.js',
  'scavenger.js',
  'little-mode.js',
  'pwa.js',
  'manifest.json',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(cache => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => !k.startsWith(VERSION)).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function isMediaRequest(url, request) {
  if (request.destination === 'image' || request.destination === 'font' || request.destination === 'audio') return true;
  if (/\.(webp|png|svg|jpg|jpeg|gif|woff2?|mp3|ogg)$/i.test(url.pathname)) return true;
  return url.hostname === 'fonts.googleapis.com';
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - maxEntries; i++) {
    await cache.delete(keys[i]);
  }
}

// Store a copy without ever failing the page's request (e.g. when storage is full).
function putInCache(cacheName, key, response, maxEntries) {
  caches.open(cacheName)
    .then(cache => cache.put(key, response))
    .then(() => trimCache(cacheName, maxEntries))
    .catch(() => {});
}

async function findCached(url) {
  for (const name of [MEDIA_CACHE, OPAQUE_CACHE]) {
    const cache = await caches.open(name);
    const hit = await cache.match(url);
    if (hit) return hit;
  }
  return null;
}

// Fetch the whole file (never a byte range), with CORS for other sites when possible.
async function fetchFullCopy(request) {
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    return fetch(request.url, { credentials: 'same-origin' });
  }
  try {
    return await fetch(request.url, { mode: 'cors', credentials: 'omit' });
  } catch (err) {
    // The site does not allow CORS: only a no-cors request may get an opaque copy.
    if (request.mode !== 'no-cors') throw err;
    return fetch(request.url, { mode: 'no-cors', credentials: 'omit' });
  }
}

// Answer "Range: bytes=start-end" from a full response.
async function partialResponse(response, rangeHeader) {
  const buffer = await response.arrayBuffer();
  const size = buffer.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/.exec(String(rangeHeader).trim());
  const headers = new Headers(response.headers);
  if (!match || (match[1] === '' && match[2] === '')) {
    return new Response(buffer, { status: 200, headers });
  }
  let start;
  let end;
  if (match[1] === '') {
    start = Math.max(0, size - Number(match[2]));
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
  }
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${ size }` } });
  }
  headers.set('Content-Range', `bytes ${ start }-${ end }/${ size }`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(buffer.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers });
}

async function cacheFirst(request) {
  const range = request.headers.get('range');
  const cached = await findCached(request.url);
  if (cached) {
    return range && cached.type !== 'opaque' ? partialResponse(cached, range) : cached;
  }
  const response = await fetchFullCopy(request);
  if (response.type === 'opaque') {
    putInCache(OPAQUE_CACHE, request.url, response.clone(), MAX_OPAQUE_ENTRIES);
    return response;
  }
  if (response.status === 200) {
    putInCache(MEDIA_CACHE, request.url, response.clone(), MAX_MEDIA_ENTRIES);
    return range ? partialResponse(response, range) : response;
  }
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) cache.put(request, response.clone()).catch(() => {});
    return response;
  } catch (err) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const shell = await cache.match('index.html');
      if (shell) return shell;
    }
    throw err;
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (isMediaRequest(url, request)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(request));
  }
  // Other cross-origin requests (dictionary lookups, cloud TTS, Google Drive) go straight to the network.
});
