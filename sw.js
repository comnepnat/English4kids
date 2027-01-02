/**
 * English4Kids service worker: makes repeat visits fast and lets the app work offline.
 *
 * - App code (HTML/JS/CSS): network first, so a new version on GitHub Pages shows up
 *   right away; the cached copy is used only when offline.
 * - Artwork per topic (storybook/*.js), animal calls and letter sounds: cache first; every version has its own copy.
 * - Images, fonts and word-audio MP3s: cache first, so each picture or sound is
 *   downloaded once and then appears instantly.
 */
const VERSION = 'e4k-v57';
const SHELL_CACHE = `${ VERSION }-shell`;
const MEDIA_CACHE = `${ VERSION }-media`;
const VOICE_CACHE = 'e4k-voices'; // recorded sentences: kept when the app is updated, each pack has its own version
const MAX_MEDIA_ENTRIES = 1500;
let mediaPutCount = 0;

// Artwork of one topic each, see TOPIC_FILES in storybook.js
const TOPIC_ART = [
  'pre_a1_montessori_sensory', 'pre_a1_practical_life', 'food_drinks', 'clothes', 'home', 'toys_play',
  'vehicles', 'nature_weather', 'actions_daily', 'a1_sports_music', 'a1_nature_botany', 'a1_crafts_diy',
  'sea_bugs', 'places', 'actions_play', 'feelings', 'opposites', 'space_magic', 'a2_shopping_cooking',
  'a2_jobs_city', 'a2_math_geometry', 'a2_geography_continents', 'b1_science_tech', 'b1_environment',
  'b1_lifestyle_travel', 'b1_communication', 'b1_media_arts', 'b1_health_medicine', 'b1_work_finance',
  'b1_history_culture', 'b1_ecology_biology', 'b1_inventors_engineering', 'b2_critical_thinking',
  'b2_society_community', 'b2_future_innovation', 'b2_academic_debate', 'b2_psychology_mind',
  'b2_economics_law', 'b2_earth_cosmos', 'b2_academic_verbs', 'b2_literature_rhetoric', 'b2_global_leadership'
].map(topic => `storybook/${ topic }.js`);

// Calls of the animals, see animal-sounds.js
const ANIMAL_CALLS = [
  'bear', 'bee', 'bird', 'camel', 'cat', 'chicken', 'cow', 'cricket', 'deer', 'dog', 'dolphin', 'duck',
  'elephant', 'fly', 'fox', 'frog', 'goat', 'gorilla', 'grasshopper', 'hippo', 'horse', 'kitten', 'koala',
  'lion', 'monkey', 'mosquito', 'mouse', 'owl', 'penguin', 'pig', 'puppy', 'rabbit', 'rooster', 'sheep',
  'tiger', 'turkey', 'wasp', 'whale', 'zebra'
].map(name => `assets/audio/animals/${ name }.mp3`);

// Sounds of the letters, see SOUND_CLIPS in phonics.js
const LETTER_SOUNDS = [
  'a', 'ar', 'ay', 'b', 'ch', 'd', 'e', 'ee', 'er', 'eye', 'f', 'fr', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'ng',
  'o', 'oh', 'oo', 'or', 'p', 'qu', 'r', 's', 'sh', 'st', 't', 'th', 'tr', 'u', 'v', 'w', 'x', 'y', 'you', 'z'
].map(name => `assets/audio/phonics/${ name }.mp3`);

const SHELL_FILES = [
  './',
  'index.html',
  'styles.css',
  'storybook.css',
  'storybook-pages.css',
  'journey-map.css',
  'vocab-data.js',
  'profiles.js',
  'app.js',
  'mascot-actor.js',
  'stage-motion.js',
  'storybook-art.js',
  'storybook-animals.js',
  'storybook-fruits.js',
  'storybook-people.js',
  'storybook-body.js',
  'storybook-shapes.js',
  'storybook-numbers.js',
  'storybook-school.js',
  'storybook-everyday.js',
  'storybook-kit.js',
  'storybook-signs.js',
  'storybook-meaning.js',
  'why-wrong.js',
  'storybook-scenes.js',
  'storybook-places.js',
  'storybook-tales.js',
  'storybook-sky.js',
  'storybook.js',
  'animal-sounds.js',
  'card-voice.js',
  'card-motion.js',
  'voice.js',
  'word-sounds.js',
  'speech-coach.js',
  'kokoro-worker.js',
  'art.js',
  'games.js',
  'boardgames-engine.js',
  'boardgames.js',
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
  'tricky-words.js',
  'writing.js',
  'focus-mode.js',
  'journey.js',
  'treehouse.js',
  'parent.js',
  'bedtime.js',
  'scavenger.js',
  'little-mode.js',
  'pwa.js',
  'manifest.json',
  'assets/icons/icon-192-v2.png',
  'assets/icons/icon-512-v2.png',
  ...TOPIC_ART,
  ...ANIMAL_CALLS,
  ...LETTER_SOUNDS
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
        keys.filter(k => !k.startsWith(VERSION) && k !== VOICE_CACHE).map(k => caches.delete(k))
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

/** A new version of a voice pack is stored: forget the one before it. */
async function dropOldPack(cache, request) {
  const { pathname } = new URL(request.url);
  const old = (await cache.keys()).filter(k => k.url !== request.url && new URL(k.url).pathname === pathname);
  await Promise.all(old.map(k => cache.delete(k)));
}

async function cacheFirst(request, cacheName = MEDIA_CACHE) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  // Opaque (cross-origin, no-cors) responses are fine to cache for images and audio.
  if (response && (response.ok || response.type === 'opaque')) {
    cache.put(request, response.clone()).then(() => {
      if (cacheName === VOICE_CACHE) return dropOldPack(cache, request);
      if (cacheName !== MEDIA_CACHE) return;
      mediaPutCount += 1;
      if (mediaPutCount % 40 === 0) return trimCache(MEDIA_CACHE, MAX_MEDIA_ENTRIES);
    });
  }
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) cache.put(request, response.clone());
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

  // The artwork of a topic, the calls of the animals and the letter sounds belong to this version of the app, so the stored copy opens at once
  if (url.origin === self.location.origin && /\/(storybook\/\w+\.js|assets\/audio\/(animals|phonics)\/\w+\.mp3)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request, SHELL_CACHE));
    return;
  }
  if (url.origin === self.location.origin && /\/assets\/audio\/cards\/\w+\.bin$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request, VOICE_CACHE));
    return;
  }
  if (isMediaRequest(url, request)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(request));
  }
  // Other cross-origin requests (dictionary lookups, cloud TTS, Google Drive) go straight to the network.
});
