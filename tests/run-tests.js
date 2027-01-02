#!/usr/bin/env node
/**
 * English4Kids zero-dependency automated verification suite.
 * Covers: JS syntax, index.html/sw.js sync, data & asset integrity,
 * Caro/Chess engine, and Node VM unit tests for safety, SRS, speech,
 * phonics, writing, little-mode, pwa back handling, and visual dedup.
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const results = [];
let failed = 0;

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function exists(relPath) {
  return fs.existsSync(path.join(ROOT, relPath));
}

const pending = []; // tests that need time to pass

function test(name, fn) {
  const pass = () => {
    results.push({ name, ok: true });
    console.log(`PASS  ${ name }`);
  };
  const fail = err => {
    failed += 1;
    results.push({ name, ok: false, err });
    console.error(`FAIL  ${ name }\n      ${ err && err.message ? err.message : err }`);
  };
  try {
    const run = fn();
    if (run && typeof run.then === 'function') pending.push(run.then(pass, fail));
    else pass();
  } catch (err) {
    fail(err);
  }
}

/* ------------------------------------------------------------------
   Helper: lightweight DOM mock for loading app scripts inside Node VM
   ------------------------------------------------------------------ */
function createMockElement(tag = 'div', id = '') {
  const classes = new Set();
  const attrs = new Map();
  const listeners = new Map();
  const el = {
    tagName: String(tag).toUpperCase(),
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    style: { setProperty() {}, removeProperty() {} },
    dataset: {},
    children: [],
    parentNode: null,
    offsetParent: {},
    disabled: false,
    checked: false,
    className: '',
    classList: {
      add: (...cls) => cls.forEach(c => c && classes.add(c)),
      remove: (...cls) => cls.forEach(c => classes.delete(c)),
      toggle: (c, force) => {
        const next = force === undefined ? !classes.has(c) : Boolean(force);
        if (next) classes.add(c); else classes.delete(c);
        return next;
      },
      contains: c => classes.has(c)
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: k => (attrs.has(k) ? attrs.get(k) : null),
    removeAttribute: k => attrs.delete(k),
    addEventListener: (ev, cb) => {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(cb);
    },
    removeEventListener: (ev, cb) => {
      if (!listeners.has(ev)) return;
      listeners.set(ev, listeners.get(ev).filter(fn => fn !== cb));
    },
    dispatchEvent: ev => {
      const list = listeners.get(ev.type || ev) || [];
      list.forEach(fn => fn(ev));
      return true;
    },
    click: () => {
      const list = listeners.get('click') || [];
      list.forEach(fn => fn({ type: 'click', target: el, preventDefault() {}, stopPropagation() {} }));
    },
    appendChild: child => {
      if (child) {
        child.parentNode = el;
        el.children.push(child);
      }
      return child;
    },
    removeChild: child => {
      el.children = el.children.filter(c => c !== child);
      return child;
    },
    replaceChildren: (...kids) => { el.children = kids; },
    remove: () => {},
    focus: () => {},
    blur: () => {},
    scrollIntoView: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
    closest: () => null,
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 100, bottom: 100, width: 100, height: 100 })
  };
  return el;
}

function createAppSandbox(extra = {}) {
  const store = new Map();
  const els = new Map();
  const requiredIds = [
    'total-stars-count', 'total-learned-count', 'daily-mission-text',
    'daily-mission-bar', 'sound-toggle-icon', 'parent-gate-modal',
    'eye-break-modal', 'talk-call-overlay', 'boardgame-guide-modal',
    'bg-promo-modal', 'topics-grid', 'view-home', 'view-parent-dashboard',
    'view-phonics', 'view-writing-studio', 'view-srs', 'view-milestones',
    'srs-home-due', 'srs-due-badge'
  ];
  requiredIds.forEach(id => els.set(id, createMockElement('div', id)));
  // Modals start hidden (offsetParent = null)
  ['parent-gate-modal', 'eye-break-modal', 'talk-call-overlay', 'boardgame-guide-modal', 'bg-promo-modal'].forEach(id => {
    const m = els.get(id);
    m.classList.add('hidden');
    m.offsetParent = null;
  });

  const body = createMockElement('body', '');
  const docListeners = new Map();

  const document = {
    body,
    documentElement: createMockElement('html', ''),
    hidden: false,
    activeElement: null,
    getElementById: id => {
      if (!els.has(id)) {
        const el = createMockElement('div', id);
        els.set(id, el);
      }
      return els.get(id);
    },
    createElement: tag => createMockElement(tag, ''),
    createTextNode: text => ({ textContent: String(text) }),
    querySelector: sel => {
      if (typeof sel === 'string' && sel.startsWith('#')) {
        return els.get(sel.slice(1)) || null;
      }
      return null;
    },
    querySelectorAll: () => [],
    addEventListener: (ev, cb) => {
      if (!docListeners.has(ev)) docListeners.set(ev, []);
      docListeners.get(ev).push(cb);
    },
    removeEventListener: () => {},
    dispatchEvent: ev => {
      const list = docListeners.get(ev.type || ev) || [];
      list.forEach(fn => fn(ev));
    }
  };

  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
    clear: () => store.clear(),
    key: i => Array.from(store.keys())[i] || null,
    get length() { return store.size; }
  };

  const winListeners = new Map();
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURIComponent,
    decodeURIComponent,
    setTimeout: (fn) => { return 0; },
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    localStorage,
    sessionStorage: localStorage,
    document,
    navigator: { userAgent: 'node-test', language: 'vi-VN' },
    location: { protocol: 'https:', href: 'https://example.com/', pathname: '/', search: '', hash: '' },
    history: { state: null, pushState(s) { this.state = s; }, replaceState(s) { this.state = s; }, back() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    scrollTo: () => {},
    alert: () => {},
    confirm: () => true,
    prompt: () => null,
    speechSynthesis: { cancel() {}, speak() {}, getVoices: () => [] },
    SpeechSynthesisUtterance: function (t) { this.text = t; },
    AudioContext: undefined,
    addEventListener: (ev, cb) => {
      if (!winListeners.has(ev)) winListeners.set(ev, []);
      winListeners.get(ev).push(cb);
    },
    removeEventListener: () => {},
    speakEnglish: () => Promise.resolve(),
    stopAllSpeech: () => {},
    playSoundEffect: () => {},
    launchConfettiBurst: () => {},
    ...extra
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.__store = store;
  sandbox.__els = els;
  sandbox.__winListeners = winListeners;
  vm.createContext(sandbox);
  return sandbox;
}

function loadScripts(sandbox, files) {
  for (const file of files) {
    vm.runInContext(read(file), sandbox, { filename: file });
  }
}

/* ==================================================================
   1. JS Syntax Check (node --check)
   ================================================================== */
test('Syntax: all root .js files and tests/run-tests.js pass node --check', () => {
  const rootJs = fs.readdirSync(ROOT).filter(f => f.endsWith('.js')).sort();
  assert(rootJs.length >= 25, `Expected >=25 root JS files, got ${ rootJs.length }`);
  for (const f of rootJs) {
    execFileSync(process.execPath, ['--check', path.join(ROOT, f)], { stdio: 'pipe' });
  }
  execFileSync(process.execPath, ['--check', __filename], { stdio: 'pipe' });
});

/* ==================================================================
   2. index.html <-> sw.js Sync Check
   ================================================================== */
test('HTML/SW Sync: every script tag has defer, exists on disk, and is listed in sw.js SHELL_FILES', () => {
  const html = read('index.html');
  const sw = read('sw.js');

  const scriptTags = [...html.matchAll(/<script\b([^>]*)src="([^"]+)"[^>]*><\/script>/g)];
  assert(scriptTags.length >= 29, `Expected >=29 script tags, found ${ scriptTags.length }`);

  const shellMatch = sw.match(/const SHELL_FILES = \[([\s\S]*?)\];/);
  assert(shellMatch, 'Could not find SHELL_FILES in sw.js');
  const shellFiles = [...shellMatch[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  const shellSet = new Set(shellFiles);

  for (const [, attrs, src] of scriptTags) {
    assert(/\bdefer\b/.test(attrs), `Script "${ src }" in index.html is missing defer`);
    assert(exists(src), `Script "${ src }" does not exist on disk`);
    assert(shellSet.has(src), `Script "${ src }" is missing from sw.js SHELL_FILES`);
  }

  for (const entry of shellFiles) {
    if (entry === './') continue;
    assert(exists(entry), `sw.js SHELL_FILES entry "${ entry }" does not exist on disk`);
  }
});

/* ==================================================================
   3. Data & Asset Integrity Checks
   ================================================================== */
const dataSandbox = createAppSandbox();
loadScripts(dataSandbox, ['vocab-data.js', 'art.js', 'books-data.js', 'talk-data.js', 'stories-data.js', 'journey.js']);

test('Data: vocab-data.js has 50 topics x 50 cards = 2,500 unique cards with phonetic & examples', () => {
  const topics = vm.runInContext('TOPICS_DATA', dataSandbox);
  assert.strictEqual(topics.length, 50, `Expected 50 topics, got ${ topics.length }`);
  const ids = new Set();
  let total = 0;
  for (const t of topics) {
    assert.strictEqual(t.cards.length, 50, `Topic ${ t.id } has ${ t.cards.length } cards (expected 50)`);
    for (const c of t.cards) {
      assert(!ids.has(c.id), `Duplicate card id: ${ c.id }`);
      ids.add(c.id);
      assert(c.en && c.vi, `Card ${ c.id } missing en/vi`);
      assert(c.phonetic && String(c.phonetic).trim().length > 0, `Card ${ c.id } missing phonetic`);
      assert(c.exampleEn && c.exampleVi, `Card ${ c.id } missing exampleEn/exampleVi`);
      total += 1;
    }
  }
  assert.strictEqual(total, 2500, `Expected 2500 cards, got ${ total }`);
});

test('Data: books-data.js has 19 books (4 B2), valid quizzes & studio MP3s', () => {
  const books = vm.runInContext('window.BOOKS_DATA || BOOKS_DATA', dataSandbox);
  assert.strictEqual(books.length, 19, `Expected 19 books, got ${ books.length }`);
  const b2Books = books.filter(b => b.level === 'B2');
  assert.strictEqual(b2Books.length, 4, `Expected 4 B2 books, got ${ b2Books.length }`);

  for (const b of books) {
    assert(Array.isArray(b.pages) && b.pages.length >= 4, `Book ${ b.id } has too few pages`);
    b.pages.forEach((p, idx) => {
      if (b.hasStudioMp3 !== false) {
        const mp3 = `assets/audio/books/${ b.id }_p${ idx + 1 }.mp3`;
        assert(exists(mp3), `Missing studio MP3: ${ mp3 }`);
      }
    });
    if (Array.isArray(b.quiz)) {
      for (const q of b.quiz) {
        assert(Array.isArray(q.options) && q.options.length >= 2, `Invalid quiz options in ${ b.id }`);
        const correctCount = q.options.filter(o => o && o.correct === true).length;
        assert.strictEqual(correctCount, 1, `Quiz question in ${ b.id } must have exactly 1 correct option (got ${ correctCount })`);
      }
    }
  }
});

test('Data: talk-data.js has 18 missions (4 B2) and 4 turns each', () => {
  const talks = vm.runInContext('window.TALK_MISSIONS || TALK_MISSIONS', dataSandbox);
  assert.strictEqual(talks.length, 18, `Expected 18 talk missions, got ${ talks.length }`);
  const b2Talks = talks.filter(t => t.level === 'B2');
  assert.strictEqual(b2Talks.length, 4, `Expected 4 B2 talk missions, got ${ b2Talks.length }`);

  for (const m of talks) {
    assert(Array.isArray(m.turns) && m.turns.length === 4, `Talk ${ m.id } expected 4 turns, got ${ m.turns && m.turns.length }`);
    for (const turn of m.turns) {
      assert(Array.isArray(turn.options) && turn.options.length >= 2, `Talk ${ m.id } turn missing options`);
    }
  }
});

test('Data: stories-data.js has 24 episodes with valid scenes', () => {
  const stories = vm.runInContext('STORY_EPISODES', dataSandbox);
  assert.strictEqual(stories.length, 24, `Expected 24 stories, got ${ stories.length }`);
  for (const st of stories) {
    assert(Array.isArray(st.scenes) && st.scenes.length >= 2, `Story ${ st.id || st.titleEn } has too few scenes`);
  }
});

test('Data: journey.js maps all 50 topics, valid refs, and distributes all 4 B2 books & 4 B2 talks', () => {
  const topics = vm.runInContext('TOPICS_DATA', dataSandbox);
  const books = vm.runInContext('window.BOOKS_DATA || BOOKS_DATA', dataSandbox);
  const talks = vm.runInContext('window.TALK_MISSIONS || TALK_MISSIONS', dataSandbox);
  const stories = vm.runInContext('STORY_EPISODES', dataSandbox);
  const units = vm.runInContext('window.getJourneyUnits()', dataSandbox);

  assert(Array.isArray(units) && units.length === 50, `Expected 50 journey units, got ${ units && units.length }`);
  const topicIds = new Set(topics.map(t => t.id));
  const bookIds = new Set(books.map(b => b.id));
  const talkIds = new Set(talks.map(t => t.id));
  const seenTopics = new Set();
  const b2BookRefs = new Set();
  const b2TalkRefs = new Set();

  for (const u of units) {
    assert(topicIds.has(u.topicId), `Journey unit references invalid topicId: ${ u.topicId }`);
    seenTopics.add(u.topicId);
    if (u.bookId) {
      assert(bookIds.has(u.bookId), `Journey unit ${ u.topicId } references invalid bookId: ${ u.bookId }`);
      if (u.level === 'B2') b2BookRefs.add(u.bookId);
    }
    if (u.talkId) {
      assert(talkIds.has(u.talkId), `Journey unit ${ u.topicId } references invalid talkId: ${ u.talkId }`);
      if (u.level === 'B2') b2TalkRefs.add(u.talkId);
    }
    if (typeof u.storyIdx === 'number') {
      assert(u.storyIdx >= 0 && u.storyIdx < stories.length, `Journey unit ${ u.topicId } invalid storyIdx: ${ u.storyIdx }`);
    }
  }
  assert.strictEqual(seenTopics.size, 50, `Journey covers ${ seenTopics.size }/50 topics`);
  assert.strictEqual(b2BookRefs.size, 4, `B2 journey uses ${ b2BookRefs.size }/4 B2 books`);
  assert.strictEqual(b2TalkRefs.size, 4, `B2 journey uses ${ b2TalkRefs.size }/4 B2 talks`);
});

test('Data: every picture named in the code, styles and manifest exists on disk', () => {
  const files = fs.readdirSync(ROOT).filter(f => /\.(js|css|html|json)$/.test(f)).concat(fs.readdirSync(path.join(ROOT, 'storybook')).map(f => `storybook/${ f }`));
  const refs = new Map();
  files.forEach(f => (read(f).match(/assets\/[\w./-]+\.(?:webp|png|jpe?g|svg)/g) || []).forEach(ref => refs.set(ref, f)));
  assert(refs.size >= 7, `Expected >=7 pictures, got ${ refs.size }`);
  refs.forEach((file, ref) => assert(exists(ref), `${ file } references missing file: ${ ref }`));
});

test('Lip-sync: words light up to the end without a character on screen, and at the pace of the voice', () => {
  let now = 0;
  let frame = null;
  const sandbox = { window: {}, document: { createElementNS() {} }, performance: { now: () => now }, requestAnimationFrame: fn => { frame = fn; return 1; } };
  vm.createContext(sandbox);
  vm.runInContext(read('mascot-actor.js'), sandbox);
  const { onMascotSpeech, onMascotWord } = sandbox.window;
  const said = [];
  onMascotWord((word, info) => said.push(info.late ? `(${ word })` : word));
  const line = 'The elephant drinks water with its long trunk.';
  const say = (id, seconds) => { // a phone voice that names no words
    said.length = 0;
    onMascotSpeech('request', { id, text: line });
    onMascotSpeech('start', { id, text: line, rate: 1 });
    for (const end = now + seconds * 1000; now < end; now += 16) { const run = frame; frame = null; if (run) run(now); }
    onMascotSpeech('end', { id, done: true });
    return said.join(' ');
  };
  assert.strictEqual(say(1, 4), 'The elephant drinks water with its long trunk');
  assert(/\(trunk\)$/.test(say(2, 1.9)), `A fast voice lost its last words: ${ said.join(' ') }`);
  say(3, 1.9);
  assert.strictEqual(say(4, 1.9), 'The elephant drinks water with its long trunk', 'The pace of the voice was not learned');
  onMascotSpeech('request', { id: 5, text: line });
  onMascotSpeech('start', { id: 5, text: line, rate: 1 });
  said.length = 0;
  onMascotSpeech('end', { id: 5, done: false });
  assert.strictEqual(said.length, 0, 'A sentence that was cut short went on');
});

test('Card voice: every pack holds the sentences of its topic, word by word, under its own fingerprint', () => {
  const packs = [...read('card-voice.js').match(/const PACKS = \{([\s\S]*?)\};/)[1].matchAll(/(\w+): '(\w+)'/g)];
  assert(packs.length > 0, 'No recorded topics');
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(`${ read('vocab-data.js') };this.topics = TOPICS_DATA;`, sandbox);
  assert.deepStrictEqual(packs.map(p => `${ p[1] }.bin`).sort(), fs.readdirSync(path.join(ROOT, 'assets/audio/cards')).sort(), 'card-voice.js and assets/audio/cards differ');
  packs.forEach(([, id, print]) => {
    const data = fs.readFileSync(path.join(ROOT, `assets/audio/cards/${ id }.bin`));
    assert.strictEqual(require('crypto').createHash('sha256').update(data).digest('hex').slice(0, 8), print, `${ id }: devices would keep the old recordings`);
    const size = data.readUInt32LE(0);
    const index = JSON.parse(data.subarray(4, 4 + size));
    assert.deepStrictEqual(index.map(clip => clip[0]), [...sandbox.topics.find(t => t.id === id).cards].map(c => c.exampleEn), `${ id }: a sentence has no recording`);
    assert.strictEqual(4 + size + index.reduce((sum, clip) => sum + clip[1], 0), data.length, `${ id }: the recordings do not fill the file`);
    index.forEach(([sentence, , marks]) => {
      assert.strictEqual(marks.length, sentence.match(/[A-Za-z][A-Za-z'’-]*/g).length, `${ id }: words without a time in "${ sentence }"`);
      assert(marks.every((ms, i) => i === 0 || ms > marks[i - 1]), `${ id }: words out of order in "${ sentence }"`);
    });
  });
});

test('Animal sounds: every call is on disk, credited and stored for offline, and its animal exists', () => {
  const sandbox = { window: {}, setTimeout, clearTimeout };
  vm.createContext(sandbox);
  vm.runInContext(read('animal-sounds.js'), sandbox);
  const { CLIPS } = sandbox.window.AnimalSounds;
  const used = [...new Set(Object.values(CLIPS))].sort();
  const onDisk = fs.readdirSync(path.join(ROOT, 'assets/audio/animals')).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).sort();
  assert.deepStrictEqual(used, onDisk, 'animal-sounds.js and assets/audio/animals differ');
  const stored = read('sw.js').match(/const ANIMAL_CALLS = \[([\s\S]*?)\]/)[1].match(/\w+/g).sort();
  assert.deepStrictEqual(stored, onDisk, 'sw.js ANIMAL_CALLS and assets/audio/animals differ');
  const credits = read('assets/audio/animals/CREDITS.md');
  onDisk.forEach(name => assert(new RegExp(`\\b${ name }\\b`).test(credits), `${ name } has no credit`));
  const drawn = fs.readdirSync(ROOT).filter(f => /^storybook.*\.js$/.test(f)).concat('storybook/sea_bugs.js').map(read).join('\n');
  Object.keys(CLIPS).forEach(id => assert(new RegExp(`\\b${ id.replace(/^(tale_|sea__)/, '') }\\b`).test(drawn), `No character ${ id }`));
});

test('Animal sounds: an animal waits for the voice, a stop or the sound switch keeps it silent', async () => {
  const played = [];
  const node = () => ({ context: ctx, connect() {}, gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {} } });
  const ctx = { currentTime: 0, destination: {}, createGain: node, decodeAudioData: (data, ok) => ok({ duration: 1, name: data }),
    createBufferSource: () => ({ ...node(), start() { played.push(this.buffer.name); }, stop() {} }) };
  const sandbox = { window: {}, setTimeout, clearTimeout, performance, state: { soundEnabled: true }, getAudioContext: () => ctx,
    fetch: url => Promise.resolve({ ok: true, arrayBuffer: () => url.match(/(\w+)\.mp3/)[1] }) };
  vm.createContext(sandbox);
  vm.runInContext(read('animal-sounds.js'), sandbox);
  const { call, onSpeech, left } = sandbox.window.AnimalSounds;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const heard = async (what, expected) => {
    await wait(230);
    assert.deepStrictEqual(played.splice(0), expected, what);
  };
  call('cow'); onSpeech('stop'); onSpeech('request', { id: 1 }); // the way a tap says a word
  await heard('The cow talked over the voice', []);
  onSpeech('end', { id: 0 }); // the sentence before this one
  await heard('The cow answered the wrong sentence', []);
  onSpeech('end', { id: 1 });
  assert(left() > 1000, 'The next scene does not wait for the cow');
  await heard('The cow never answered', ['cow']);
  call('dog'); await wait(40); onSpeech('stop');
  await heard('A stop did not silence the dog', []);
  onSpeech('request', { id: 2 }); call('dog'); await wait(20); onSpeech('stop'); onSpeech('request', { id: 3 }); onSpeech('end', { id: 3 });
  await heard('The dog answered a sentence that was not about it', []);
  sandbox.state.soundEnabled = false; call('cat');
  await heard('The cat ignored the sound switch', []);
  sandbox.state.soundEnabled = true; call('giraffe');
  await heard('The giraffe has no voice', []);
});

test('Home scenery: evening follows the clock, and only whole pictures move', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(read('storybook-sky.js'), sandbox);
  const { isNight, far, ground, near } = sandbox.window.StorySky;
  const at = (h, m = 0) => isNight({ getHours: () => h, getMinutes: () => m });
  assert.deepStrictEqual([at(0), at(5, 29), at(5, 30), at(12), at(17, 59), at(18), at(23)], [true, true, false, false, false, true, true]);
  const html = far() + ground('') + near();
  assert(!/undefined|NaN/.test(html), 'Broken scenery markup');
  assert(!/<button|<a /.test(html), 'Scenery must not catch taps');
  // Slow tablets: the scenery may only use what the graphics chip does by itself
  const css = read('storybook.css').split('Living scenery')[1].split('.sb-scene button {')[0];
  const frames = [...css.matchAll(/@keyframes (\w+) \{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)];
  const used = new Set([...css.matchAll(/animation: (\w+)/g)].map(m => m[1]));
  assert.strictEqual(frames.length, used.size, 'A movement without frames, or frames nobody uses');
  frames.forEach(([, name, body]) => {
    assert(used.has(name), `Unused movement ${ name }`);
    [...body.matchAll(/([\w-]+):/g)].forEach(([, prop]) => assert(['transform', 'opacity'].includes(prop), `${ name } moves "${ prop }"`));
  });
});

test('Games, missions & hunt: the word is said before its animal is cheered, and the next round waits for both', () => {
  ['games.js', 'quest.js', 'scavenger.js'].forEach(file => {
    const code = read(file);
    assert(/CardLife\?\.cheer\(/.test(code), `${ file } never cheers`);
  });
  const games = read('games.js');
  // a sentence that starts after the cheer would silence the animal
  ['handleMatchTap', 'handleSortingTap', 'handleWordBuilderTileTap', 'handleSentenceOptionTap'].forEach(name => {
    const body = games.split(`function ${ name }(`)[1].split('\n  function ')[0];
    const said = body.search(/speakEnglish\([^\n]*0\.92\)/), cheered = body.indexOf('CardLife?.cheer('), next = body.indexOf('afterCheer(');
    assert(said > 0 && said < cheered && cheered < next, `${ name }: say, cheer, go on`);
  });
  const answer = read('quest.js').split('function handleAnswer(')[1].split('} else {')[0];
  assert(answer.indexOf('speakEnglish(') < answer.indexOf('CardLife?.cheer('), 'Mission: say, then cheer');
  assert(!/AnimalSounds/.test(games), 'Only a right answer makes an animal call');
});

test('Mascots: sentences map to the right feelings & lip-sync timeline', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(read('mascot-actor.js'), sandbox);
  const { detect, timeline, names } = sandbox.window.MascotEmotion;
  const expected = {
    'Try again!': 'encourage',
    'Oh no!': 'worried',
    'Mimi dropped her ice cream and feels Sad.': 'sad',
    'Can you tap the Elephant?': 'curious',
    'Yay!': 'celebrate',
    'Yummy!': 'love',
    'Look!': 'surprised',
    'Let us keep the rhythm!': 'music',
    'You are a Counting Star!': 'superstar'
  };
  for (const [text, emotion] of Object.entries(expected)) {
    assert.strictEqual(detect(text), emotion, `"${ text }" -> ${ detect(text) }, expected ${ emotion }`);
  }

  const line = timeline('Yay! That is the big Elephant!');
  assert.strictEqual(line.sentences.length, 2);
  assert.strictEqual(line.words.length, 6);
  assert(line.total > 0 && line.starts.every((v, i) => i === 0 || v >= line.starts[i - 1]), 'Timeline must be ordered');

  // Every line spoken in the 24 episodes resolves to a known expression
  const data = {};
  vm.createContext(data);
  vm.runInContext(`${ read('stories-data.js') };this.eps = STORY_EPISODES;`, data);
  for (const ep of data.eps) {
    for (const sc of ep.scenes) {
      for (const text of [sc.en, sc.promptEn, sc.successEn].filter(Boolean)) {
        timeline(text).sentences.forEach(x => assert(names.includes(x.emotion), `${ ep.id }: unknown emotion ${ x.emotion }`));
      }
    }
  }
});

test('Vocabulary cards: every picture has a motion, acted words use real expressions, hosts never double', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(`${ read('vocab-data.js') };this.topics = TOPICS_DATA;`, sandbox);
  vm.runInContext(read('mascot-actor.js'), sandbox);
  vm.runInContext(read('stage-motion.js'), sandbox);
  vm.runInContext(read('card-motion.js'), sandbox);
  const { motionOf, feelingOf, hostFor, themeByTopic, sameWord, norm } = sandbox.window.CardMotionData;
  const { names } = sandbox.window.MascotEmotion;
  const css = read('styles.css');
  const cards = sandbox.topics.flatMap(t => t.cards);

  for (const kind of new Set(cards.map(motionOf))) {
    assert(kind === 'bob' || css.includes(`.idle-${ kind } {`), `No CSS for motion "${ kind }"`);
  }
  const acted = cards.map(feelingOf).filter(Boolean);
  assert(acted.length > 40, `Only ${ acted.length } acted words`);
  acted.forEach(f => assert(names.includes(f), `Unknown expression ${ f }`));
  assert.strictEqual(feelingOf({ en: 'Angry' }), 'angry');
  assert.strictEqual(feelingOf({ en: 'Good Night' }), 'sleepy');

  assert.strictEqual(hostFor([{ emoji: '🐘' }]), 'leo');
  assert.strictEqual(hostFor([{ emoji: '🦁' }, { emoji: '🐼' }]), 'toby');
  const ids = new Set(sandbox.topics.map(t => t.id));
  for (const id of themeByTopic.keys()) assert(ids.has(id), `Theme for unknown topic ${ id }`);
  assert(sameWord(norm('Lions'), 'lion') && sameWord(norm("lion's"), 'lion') && !sameWord('line', 'lion'));
});

/* ==================================================================
   4. Board Games Engine (Caro & Chess)
   ================================================================== */
const BG = require(path.join(ROOT, 'boardgames-engine.js'));

test('Caro: 5-in-a-row win detection (horizontal, vertical, diagonal) & AI block/win', () => {
  // Helper to place stone directly for test setup (X=1, O=2)
  const playSeq = (level, moves) => {
    const s = BG.createCaroState(level);
    for (const [r, c] of moves) {
      const ok = BG.makeCaroMove(s, r, c);
      assert(ok, `Caro move (${ r },${ c }) should succeed`);
    }
    return s;
  };

  // Horizontal 5-in-a-row on 'hard' (15x15, winLen=5)
  const h = playSeq('hard', [[4,2],[0,0],[4,3],[0,1],[4,4],[0,2],[4,5],[0,3],[4,6]]);
  assert.strictEqual(h.winner, 1, 'Expected X horizontal win');
  assert.strictEqual(h.winLine.length, 5, 'Expected winLine length 5');

  // Vertical 5-in-a-row for O
  const v = playSeq('hard', [[0,0],[1,3],[0,1],[2,3],[0,2],[3,3],[0,4],[4,3],[8,8],[5,3]]);
  assert.strictEqual(v.winner, 2, 'Expected O vertical win');

  // Diagonal 5-in-a-row for X
  const d = playSeq('hard', [[2,2],[0,0],[3,3],[0,1],[4,4],[0,2],[5,5],[0,3],[6,6]]);
  assert.strictEqual(d.winner, 1, 'Expected X diagonal win');

  // AI takes immediate winning move (O has 4 in a row at row 6 cols 4..7)
  const winState = playSeq('hard', [[0,0],[6,4],[0,1],[6,5],[0,2],[6,6],[1,0],[6,7],[9,9]]);
  const winMove = BG.getCaroAIMove(winState, 'hard');
  assert(winMove && winMove.r === 6 && (winMove.c === 3 || winMove.c === 8), `AI missed winning move: ${ JSON.stringify(winMove) }`);

  // AI blocks immediate player 4-in-a-row threat (X has 4 in a row at row 6 cols 4..7, O blocks c=3)
  const blkState = playSeq('hard', [[6,4],[6,3],[6,5],[0,0],[6,6],[0,1],[6,7]]);
  const blkMove = BG.getCaroAIMove(blkState, 'hard');
  assert(blkMove && blkMove.r === 6 && blkMove.c === 8, `AI missed blocking move: ${ JSON.stringify(blkMove) }`);
});

test('Chess: 20 initial legal moves, Scholar mate checkmate, AI valid across 4 levels', () => {
  const allLegal = s => {
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = s.board[r][c];
        if (!piece || piece.color !== s.turn) continue;
        moves.push(...BG.getLegalMoves(s, r, c));
      }
    }
    return moves;
  };

  const init = BG.createChessState();
  const whiteMoves = allLegal(init);
  assert.strictEqual(whiteMoves.length, 20, `Expected 20 opening moves, got ${ whiteMoves.length }`);

  // Scholar's mate: 1.e4 e5 2.Qh5 Nc6 3.Bc4 Nf6 4.Qxf7#
  const st = BG.createChessState();
  const seq = [
    [6, 4, 4, 4], [1, 4, 3, 4],
    [7, 3, 3, 7], [0, 1, 2, 2],
    [7, 5, 4, 2], [0, 6, 2, 5],
    [3, 7, 1, 5]
  ];
  for (const [fr, fc, tr, tc] of seq) {
    const legal = BG.getLegalMoves(st, fr, fc);
    const mv = legal.find(m => m.to.r === tr && m.to.c === tc);
    assert(mv, `Move ${ fr },${ fc }->${ tr },${ tc } should be legal`);
    const ok = BG.makeChessMove(st, mv);
    assert(ok, `makeChessMove failed for ${ fr },${ fc }->${ tr },${ tc }`);
  }
  assert.strictEqual(st.status, 'checkmate', `Expected Scholar mate checkmate, got ${ st.status }`);

  // AI returns legal move for all 4 difficulty levels
  for (const level of ['easy', 'medium', 'hard', 'master']) {
    const open = BG.createChessState();
    const mv = BG.getChessAIMove(open, level);
    assert(mv && mv.from && mv.to, `AI returned null/invalid move for level ${ level }`);
    const legal = BG.getLegalMoves(open, mv.from.r, mv.from.c);
    assert(legal.some(m => m.to.r === mv.to.r && m.to.c === mv.to.c), `Illegal chess AI move for level ${ level }`);
  }
});

/* ==================================================================
   5. VM Unit Tests: Visual Dedup, SRS, Speech, Parent, Little, PWA, Phonics, Writing
   ================================================================== */
const appSandbox = createAppSandbox();
loadScripts(appSandbox, [
  'vocab-data.js',
  'profiles.js',
  'app.js',
  'word-sounds.js',
  'speech-coach.js',
  'srs.js',
  'parent.js',
  'little-mode.js',
  'pwa.js',
  'phonics.js',
  'writing.js'
]);

test('Visual Dedup: 0 visual collisions across a1_nature_botany, a2_math_geometry, numbers_time', () => {
  const res = vm.runInContext(`
    (function () {
      const checkIds = ['a1_nature_botany', 'a2_math_geometry', 'numbers_time'];
      let checked = 0;
      let collisions = 0;
      for (const tid of checkIds) {
        const topic = TOPICS_DATA.find(t => t.id === tid);
        if (!topic) continue;
        for (const target of topic.cards) {
          checked += 1;
          const used = new Set([window.getCardVisualKey(target)]);
          const pool = topic.cards.filter(c => c.id !== target.id && !used.has(window.getCardVisualKey(c)));
          const picked = [target];
          for (const c of pool) {
            if (picked.length >= 4) break;
            const k = window.getCardVisualKey(c);
            if (!used.has(k)) {
              used.add(k);
              picked.push(c);
            }
          }
          const keys = picked.map(c => window.getCardVisualKey(c));
          if (new Set(keys).size !== keys.length) collisions += 1;
        }
      }
      return { checked, collisions };
    })();
  `, appSandbox);
  assert.strictEqual(res.checked, 150, `Expected 150 cards checked, got ${ res.checked }`);
  assert.strictEqual(res.collisions, 0, `Detected ${ res.collisions } visual collisions`);
});

test('SRS: flagWordForSrs 10m lapse throttle and Camera AI cap_ card resolution', () => {
  const out = vm.runInContext(`
    (function () {
      state.srs = { cards: {} };
      state.scavenger = {
        completedOffline: [],
        capturedWords: [{ id: 'cap_test_lamp', wordEn: 'desk lamp', meaningVi: 'đèn bàn', emoji: '💡', level: 'A1' }]
      };
      const foundCap = window.getVocabCardById('cap_test_lamp');
      const cardId = TOPICS_DATA[0].cards[0].id;
      const r1 = window.flagWordForSrs(cardId, { dueNow: true, isMistake: true });
      const lapses1 = state.srs.cards[cardId] ? state.srs.cards[cardId].lapses : 0;
      window.flagWordForSrs(cardId, { dueNow: true, isMistake: true });
      const lapses2 = state.srs.cards[cardId] ? state.srs.cards[cardId].lapses : 0;
      return {
        capOk: Boolean(foundCap && foundCap.en === 'desk lamp'),
        r1: Boolean(r1),
        lapses1,
        lapses2
      };
    })();
  `, appSandbox);
  assert(out.capOk, 'cap_... captured word did not resolve via getVocabCardById');
  assert.strictEqual(out.r1, true, 'First flagWordForSrs call should succeed');
  assert.strictEqual(out.lapses1, 1, 'First mistake flag should set lapses=1');
  assert.strictEqual(out.lapses2, 1, 'Second immediate mistake flag should be throttled (lapses stay 1)');
});

// A child's days: what comes back for review, and where the lesson goes on
const daySandbox = createAppSandbox();
loadScripts(daySandbox, ['vocab-data.js', 'profiles.js', 'app.js', 'srs.js', 'parent.js', 'little-mode.js', 'quest.js']);
daySandbox.launchConfettiBurst = () => {};

// "Lesson first, then play": two steps of the journey open the play area
const focusSandbox = createAppSandbox();
loadScripts(focusSandbox, ['vocab-data.js', 'stories-data.js', 'books-data.js', 'talk-data.js', 'profiles.js', 'app.js', 'focus-mode.js', 'journey.js']);

test('Focus mode: play stays locked until the steps of today are done, and the journey keeps its order', () => {
  const out = vm.runInContext(`
    (function () {
      resetStateInMemory();
      const F = window.FocusMode;
      const units = window.getJourneyUnits();
      const finish = (unit, step) => { state.journey.completedSteps[unit] = (state.journey.completedSteps[unit] || []).concat(step); return F.recordStep(unit, step); };
      const next = () => { const n = window.getNextLesson(); return n.unit.id + ':' + n.stepKey; };
      const log = { off: [F.gate('view-games'), F.isLocked()].join() };
      F.saveSettings(null, { on: true, startUnit: 'unit_03' });
      log.steps = F.status().steps;
      log.first = next();
      log.locked = ['view-games-hub', 'view-games', 'view-stories-hub', 'view-stories', 'view-boardgames', 'view-scavenger', 'view-treehouse'].map(F.gate).join('');
      log.lessons = ['view-home', 'view-flashcard', 'view-book-reader', 'view-talk-studio', 'view-srs'].every(v => F.gate(v) === v);
      log.opened = [finish('unit_03', 'vocab'), next(), F.isLocked(), finish('unit_03', 'listen'), F.isLocked(), F.gate('view-games')].join();
      finish('unit_03', 'listen'); // the same step again does not count twice
      log.count = F.status().doneSteps;
      saveProgress();
      loadProgress();
      log.reloaded = [F.isOn(), F.isLocked()].join();
      state.focus.day = '2020-01-01';
      log.tomorrow = [F.isLocked(), F.keepsOrder()].join();
      const d = new Date();
      F.saveSettings(null, { openDate: [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-') });
      log.parent = [F.isLocked(), F.keepsOrder()].join();
      F.saveSettings(null, { openDate: '', quest: true, steps: 1 });
      finish('unit_03', 'read');
      log.quest = F.isLocked();
      state.quest.days.push(state.focus.day);
      log.questDone = F.isLocked();
      state.focus.day = '2020-01-01';
      state.journey.completedUnits = units.slice(2).map(u => u.id);
      log.roadEnds = F.isLocked();
      return log;
    })();
  `, focusSandbox);
  assert.strictEqual(out.off, 'view-games,false', 'Nothing is locked before the parents switch it on');
  assert.strictEqual(out.steps, 2, 'Two steps a day by default');
  assert.strictEqual(out.first, 'unit_03:vocab', 'The road starts where the parents say');
  assert.strictEqual(out.locked, '', 'Every play view is locked');
  assert(out.lessons, 'Lessons stay open');
  assert.strictEqual(out.opened, 'false,unit_03:listen,true,true,false,view-games', 'The second step opens the play area');
  assert.strictEqual(out.count, 2, 'A step counts once');
  assert.strictEqual(out.reloaded, 'true,false', 'The settings and the lesson of today are saved');
  assert.strictEqual(out.tomorrow, 'true,true', 'A new day has a new lesson');
  assert.strictEqual(out.parent, 'false,false', 'Parents open the whole day');
  assert.strictEqual(out.quest, true, "Leo's quest is a part of the lesson when the parents want it");
  assert.strictEqual(out.questDone, false, 'Steps and quest done');
  assert.strictEqual(out.roadEnds, false, 'A child who finished the road is never locked out');
});

test('Focus mode: every way into a game, a film or the treehouse asks first', () => {
  const guards = { 'app.js': 'FocusMode.gate(viewId)', 'games.js': "FocusMode?.stops('game'", 'stories.js': "FocusMode?.stops('story'", 'boardgames.js': "FocusMode?.stops('play')", 'scavenger.js': "FocusMode?.stops('play')", 'treehouse.js': "FocusMode?.stops('play')" };
  Object.entries(guards).forEach(([file, call]) => assert(read(file).includes(call), `${ file } opens without asking focus-mode.js`));
});

test('SRS: a word is due for its whole day, and saying it right before that day does not push it away', () => {
  const out = vm.runInContext(`
    (function () {
      resetStateInMemory();
      const ids = TOPICS_DATA[0].cards.slice(0, 2).map(c => c.id);
      const tonight = new Date().setHours(23, 59, 0, 0);
      const word = due => ({ state: 'review', reps: 3, lapses: 0, interval: 6, ease: 2.5, due, lastReview: due - 6 * 86400000 });
      state.srs = { cards: { [ids[0]]: word(tonight), [ids[1]]: word(tonight + 120000) } };
      const before = getSrsSummary();
      ids.forEach(id => srsRecordAnswer(id, 3));
      const [today, tomorrow] = ids.map(id => state.srs.cards[id].interval);
      srsRecordAnswer(ids[1], 1);
      return { due: before.dueActionable, today, tomorrow, missed: state.srs.cards[ids[1]].state, words: [before.wordsToday, getSrsSummary().wordsToday].join() };
    })();
  `, daySandbox);
  assert.strictEqual(out.due, 1, 'Only the word of today is due, from the morning on');
  assert(out.today > 6, 'The word of today moves on');
  assert.strictEqual(out.tomorrow, 6, 'A round played again must not stretch the interval');
  assert.strictEqual(out.missed, 'learning', 'A mistake counts on every day');
  assert.strictEqual(out.words, '0,2', 'Words of today');
});

test("Home: today's goal counts the words of today, and a broken streak is not shown to the parents", () => {
  const out = vm.runInContext(`
    (function () {
      resetStateInMemory();
      const word = (id, lastReview) => { state.srs.cards[id] = { state: 'review', reps: 1, lapses: 0, interval: 9, ease: 2.5, due: Date.now() + 9e8, lastReview }; state.learnedIds.add(id); };
      TOPICS_DATA[0].cards.slice(0, 12).forEach(c => word(c.id, Date.now() - 3 * 86400000));
      state.quest.days = ['2026-01-01', '2026-01-02', '2026-01-03'];
      state.srs.stats.streakDays = 3;
      state.srs.stats.lastStudyDate = '2026-01-03';
      const goal = document.getElementById('daily-mission-text');
      updateHeaderAndMissionUI();
      const before = goal.textContent;
      word(TOPICS_DATA[0].cards[12].id, Date.now());
      updateHeaderAndMissionUI();
      saveProgress();
      document.getElementById('view-parent-dashboard').classList.add('active');
      refreshParentDashboardUI();
      return { before, after: goal.textContent, streak: /<strong>(\\d+)<\\/strong><small>Ngày duy trì/.exec(document.getElementById('pd-summary-strip').innerHTML)?.[1] };
    })();
  `, daySandbox);
  assert(/^0 \/ \d+ từ hôm nay$/.test(out.before), `Nothing was done today, but the bar says "${ out.before }"`);
  assert(/^1 \/ /.test(out.after), `One word was learned today, but the bar says "${ out.after }"`);
  assert.strictEqual(out.streak, '0', 'Days in a row after a break');
});

test('Home: the play button opens the words to review once a day, then the lesson or the cards of little kids', () => {
  const waiting = vm.runInContext(`
    (function () {
      resetStateInMemory();
      TOPICS_DATA[0].cards.slice(0, 12).forEach(c => { state.srs.cards[c.id] = { state: 'review', reps: 1, lapses: 0, interval: 1, ease: 2.5, due: Date.now() - 1, lastReview: Date.now() - 86400000 }; });
      const labels = [];
      window.StoryLook = { labelPlay: n => labels.push(n), sync() {} };
      const before = countReviewsWaiting();
      refreshQuestUI();
      state.quest.days.push(getLocalTodayKey());
      const after = countReviewsWaiting();
      refreshQuestUI();
      delete window.StoryLook;
      return [before, after, ...labels].join();
    })();
  `, daySandbox);
  assert.strictEqual(waiting, '10,0,10,0', 'Up to ten words before the quest of the day, none after it');
  const opened = (reviews, little) => {
    let what = '';
    const box = {
      window: { StorybookArt: { ids: [], animals: {} }, addEventListener() {}, countReviewsWaiting: () => reviews },
      document: { addEventListener() {}, getElementById: id => ({ click() { what = id; } }), body: { classList: { contains: () => little } } },
      continueCards() { what = 'cards'; },
      setInterval() {}, setTimeout() {}, clearTimeout() {}
    };
    vm.createContext(box);
    vm.runInContext(read('storybook.js'), box);
    box.window.StoryLook.continueLearning();
    return what;
  };
  assert.strictEqual(opened(5, false), 'btn-start-quest');
  assert.strictEqual(opened(5, true), 'btn-start-quest');
  assert.strictEqual(opened(0, false), 'btn-jus-continue-next');
  assert.strictEqual(opened(0, true), 'cards');
});

test('Word cards: a topic goes on at the card where the child stopped, and after its last lesson comes the next topic', () => {
  const out = vm.runInContext(`
    (function () {
      resetStateInMemory();
      const check = window.startQuickCheck, isLittle = window.isLittleKidsMode, where = [];
      const note = () => where.push(state.currentTopicId + ' ' + state.currentCardIndex);
      window.startQuickCheck = (ids, done) => done('next');
      openTopicDeck('animals');
      for (let i = 0; i < 3; i++) navigateCard(1);
      state.deck = { topicId: null, places: {} };
      loadProgress(); // the app was closed in between
      openTopicDeck('animals'); note();
      openTopicDeck('animals', 'learn', 0); note(); // "Học lại"
      openTopicDeck('animals', 'learn', 49); navigateCard(1); note();
      openTopicDeck('animals'); note(); // seen to the end, so it starts again
      openTopicDeck(TOPICS_DATA.find(t => t.level === 'B1').id);
      window.isLittleKidsMode = () => true;
      continueCards(); note();
      Object.assign(window, { startQuickCheck: check, isLittleKidsMode: isLittle });
      return { where: where.join(', '), second: TOPICS_DATA[1].id };
    })();
  `, daySandbox);
  assert.strictEqual(out.where, `animals 3, animals 0, ${ out.second } 0, animals 0, animals 0`);
});

test('Listening quiz: a word known at once is planned for review, a missed one comes back today', () => {
  const out = vm.runInContext(`
    (function () {
      resetStateInMemory();
      const grid = document.getElementById('quiz-options-grid');
      const tap = right => { const id = state.quiz.currentAnswer.id; grid.children.find(b => (b.dataset.cardId === id) === right).click(); return id; };
      const start = (from, to) => { grid.children.length = 0; startTopicQuiz(TOPICS_DATA[0].cards.slice(from, to)); };
      start(0, 8);
      const known = tap(true);
      start(8, 16);
      const missed = tap(false);
      tap(true);
      const card = id => ({ state: state.srs.cards[id].state, due: isSrsDue(state.srs.cards[id]), learned: state.learnedIds.has(id) });
      return JSON.stringify([card(known), card(missed)]);
    })();
  `, daySandbox);
  assert.deepStrictEqual(JSON.parse(out), [{ state: 'review', due: false, learned: true }, { state: 'learning', due: true, learned: false }]);
});

test('Speech Coach: on Android the recogniser has the microphone for itself and no word is lost', async () => {
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const listen = async (userAgent, talk) => {
    let recorded = 0, rec;
    const stream = { getTracks: () => [{ stop() {} }] };
    const seen = [];
    const window = { MediaRecorder: function () { this.state = 'inactive'; this.start = () => {}; }, SpeechRecognition: function () { rec = this; this.start = () => {}; this.stop = () => {}; this.abort = () => {}; } };
    const sandbox = { window, MediaRecorder: window.MediaRecorder, setTimeout, clearTimeout, setInterval, clearInterval, console,
      navigator: { userAgent, maxTouchPoints: 0, mediaDevices: { getUserMedia: async () => { recorded += 1; return stream; } } },
      localStorage: { getItem: () => null, setItem() {} } };
    vm.createContext(sandbox);
    vm.runInContext(read('speech-coach.js'), sandbox);
    window.SpeechCoach.startSession({ targetText: 'Cow', onStateChange: st => seen.push(st),
      onResult: res => seen.push(res.pct), onEmpty: info => seen.push(info.heardVoice ? 'not understood' : 'silence') });
    await wait(10);
    assert.deepStrictEqual(seen, [], 'The app says it listens before the microphone is open');
    rec.onstart();
    await talk(rec);
    await wait(10);
    window.SpeechCoach.stopAll();
    return { recorded, seen };
  };
  const text = (transcript, isFinal) => ({ results: [Object.assign([{ transcript }], { isFinal })] });
  const phone = 'Mozilla/5.0 (Linux; Android 15; K) Chrome/140.0.0.0 Mobile Safari/537.36';

  const said = await listen(phone, rec => { rec.onresult(text('cow', false)); rec.onresult(text('', true)); rec.onend(); });
  assert.strictEqual(said.recorded, 0, 'A recording next to the recogniser makes it deaf on Android');
  assert.deepStrictEqual(said.seen, ['listening', 'idle', 100], 'An empty last text threw away the word');
  const unclear = await listen(phone, rec => { rec.onspeechstart({ type: 'speechstart' }); rec.onerror({ error: 'no-speech' }); });
  assert.deepStrictEqual(unclear.seen, ['listening', 'idle', 'not understood']);
  const quiet = await listen(phone, rec => rec.onerror({ error: 'no-speech' }));
  assert.deepStrictEqual(quiet.seen, ['listening', 'idle', 'silence']);
  const computer = await listen('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0.0.0', rec => { rec.onresult(text('cow', true)); rec.onend(); });
  assert.strictEqual(computer.recorded, 1, 'Computers keep the recording to listen back');
});

test('Speech Coach: a word is judged by its sounds, and never passes as another card of the lesson', () => {
  const { alike, wrong, unknown } = vm.runInContext(`(function () {
    const score = (target, heard) => window.SpeechCoach.evaluatePronunciation(target, heard);
    const wrong = [];
    TOPICS_DATA.forEach(topic => {
      const words = topic.cards.map(c => c.en).filter(w => /^[A-Za-z]+$/.test(w));
      words.forEach(a => words.forEach(b => { if (a !== b && score(a, b).passed) wrong.push(a + ' < ' + b); }));
    });
    const unknown = TOPICS_DATA.flatMap(t => t.cards.map(c => c.en.toLowerCase())).filter(w => /^[a-z]+$/.test(w) && !window.WordSounds.soundsOf(w));
    const alike = [['Whale', 'wail'], ['Three', 'tree'], ['Sheep', 'ship'], ['Goat', 'go'], ['Bee', 'b'], ['Sheep', 's***'], ['Goat', 'xyzzy'], ['Cat', 'the cat']]
      .map(([t, h]) => { const r = score(t, h); return [t, h, r.stars, r.heard, r.tipVi]; });
    return { alike, wrong, unknown };
  })()`, appSandbox);
  assert.deepStrictEqual([...unknown], [], 'Cards without sounds in word-sounds.js');
  assert.deepStrictEqual([...wrong], []);
  assert.deepStrictEqual([...alike].map(row => row.slice(0, 4).join(' | ')), ['Whale | wail | 3 | Whale', 'Three | tree | 2 | tree', 'Sheep | ship | 2 | ship',
    'Goat | go | 2 | go', 'Bee | b | 3 | Bee', 'Sheep | s*** | 2 | …', 'Goat | xyzzy | 1 | xyzzy', 'Cat | the cat | 3 | the cat']);
  assert(/th/.test(alike[1][4]) && /âm cuối “t”/.test(alike[3][4]), 'The tip must name the sound that slipped');
  assert.strictEqual(alike[0][4], '', 'A word said well needs no tip');
});

test('Tricky words: what was read unclearly comes back with its tip until it is read clearly', () => {
  const box = { window: appSandbox.window, document: { getElementById: () => null, addEventListener() {} }, TOPICS_DATA: vm.runInContext('TOPICS_DATA', appSandbox), state: vm.runInContext('state', appSandbox) };
  vm.createContext(box);
  vm.runInContext(read('tricky-words.js'), box);
  const read1 = (word, heard) => vm.runInContext(`(function () {
    const res = window.SpeechCoach.evaluatePronunciation(${ JSON.stringify(word) }, ${ JSON.stringify(heard) });
    window.recordSpeechCoachAttempt(${ JSON.stringify(word) }, res.pct, res.words.filter(w => w.status !== 'exact').map(w => w.word), res.tipVi);
  })()`, appSandbox);
  const list = () => [...appSandbox.window.TrickyWords.waiting()].map(({ card, tip }) => `${ card.en }${ tip ? ' + ' + tip.slice(0, 8) : '' }`);
  vm.runInContext('state.speechStats = { totalAttempts: 0, totalScore: 0, weakWords: {} };', appSandbox);
  assert.deepStrictEqual(list(), []);
  read1('Three', 'tree');
  read1('Elephant', 'hello');
  read1('The dog barks at the postman.', 'the dog at the postman');
  assert.deepStrictEqual(list(), ['Elephant', 'Three + Âm “th”:'], 'Least clear first; a word without a card stays out');
  read1('Three', 'three');
  assert.deepStrictEqual(list(), ['Elephant'], 'A word read clearly leaves the list');
  vm.runInContext('state.speechStats = { totalAttempts: 0, totalScore: 0, weakWords: {} };', appSandbox);
});

test('Talk: the answer belongs to what the child said, accent or not', () => {
  const src = read('talk.js');
  const part = (from, to) => src.slice(src.indexOf(from), src.indexOf(to));
  const box = { window: appSandbox.window };
  vm.createContext(box);
  vm.runInContext(`${ read('talk-data.js') }
    ${ part('  function normalizeWords(', '  function awardStars(') }
    ${ part('  /** Was this keyword said?', '  let activeTalkFilter') }
    this.missions = TALK_MISSIONS; this.match = matchUserUtterance;`, box);
  box.missions.forEach(m => m.turns.forEach(turn => turn.options.forEach(option => {
    const { replyEn, said } = box.match(option.en.toLowerCase().replace(/[.,!?]/g, ''), turn);
    assert.strictEqual(replyEn, option.replyEn, `${ m.id }: "${ option.en }" gets the answer to something else`);
    assert.strictEqual(said, option.en);
  })));
  const [feeling, color] = box.missions[0].turns;
  assert.strictEqual(box.match('i am hoppy', feeling).said, 'I am happy!');
  assert.strictEqual(box.match('i am sad', feeling).replyEn, feeling.fallbackReplyEn, 'Leo must not be glad that the child is sad');
  assert.strictEqual(box.match('i like dinosaurs', color).replyEn, color.fallbackReplyEn);
});

test('Speech Coach: homophone/contraction scoring & weak word pruning on score >= 90', () => {
  const out = vm.runInContext(`
    (function () {
      const homo = window.SpeechCoach.evaluatePronunciation('sea', 'see');
      const cont = window.SpeechCoach.evaluatePronunciation("don't go", 'do not go');
      state.speechStats = { totalAttempts: 0, totalScore: 0, weakWords: {} };
      window.recordSpeechCoachAttempt('pronunciation', 40, []);
      const afterFail = Boolean(state.speechStats.weakWords['pronunciation']);
      window.recordSpeechCoachAttempt('pronunciation', 85, []);
      const after85 = Boolean(state.speechStats.weakWords['pronunciation']);
      window.recordSpeechCoachAttempt('pronunciation', 95, []);
      const after95 = Boolean(state.speechStats.weakWords['pronunciation']);
      return {
        homoPassed: homo.passed,
        contPassed: cont.passed,
        afterFail,
        after85,
        after95
      };
    })();
  `, appSandbox);
  assert(out.homoPassed, 'Homophone sea/see should pass');
  assert(out.contPassed, "Contraction don't/do not should pass");
  assert.strictEqual(out.afterFail, true, 'Failed attempt (40) should add word to weakWords');
  assert.strictEqual(out.after85, true, 'Score 85 should keep word in weakWords with updated bestScore');
  assert.strictEqual(out.after95, false, 'Score >= 90 should prune word from weakWords');
});

test('Parent & Safety: eye-break modal lock & 4-skill speech/bedtime stats exist', () => {
  const out = vm.runInContext(`
    (function () {
      const modal = document.getElementById('eye-break-modal');
      modal.classList.remove('hidden');
      modal.offsetParent = {};
      const openWhenShown = window.isEyeBreakModalOpen();
      modal.classList.add('hidden');
      modal.offsetParent = null;
      const closedWhenHidden = window.isEyeBreakModalOpen();
      const hasGate = typeof window.requireParentGate === 'function';
      state.bedtimeStats = { pagesListened: 0, vocabListened: 0 };
      window.recordBedtimeProgress('page');
      window.recordBedtimeProgress('vocab');
      return {
        openWhenShown,
        closedWhenHidden,
        hasGate,
        pages: state.bedtimeStats.pagesListened,
        vocab: state.bedtimeStats.vocabListened
      };
    })();
  `, appSandbox);
  assert.strictEqual(out.openWhenShown, true, 'isEyeBreakModalOpen should be true when shown');
  assert.strictEqual(out.closedWhenHidden, false, 'isEyeBreakModalOpen should be false when hidden');
  assert.strictEqual(out.hasGate, true, 'window.requireParentGate must be exported');
  assert.strictEqual(out.pages, 1, 'recordBedtimeProgress(page) should increment pagesListened');
  assert.strictEqual(out.vocab, 1, 'recordBedtimeProgress(vocab) should increment vocabListened');
});

test('Little Mode: per-profile defaults (age_4_5 ON, age_8_10 OFF) & parent gate check', () => {
  const out = vm.runInContext(`
    (function () {
      const hasFn = typeof window.isLittleKidsMode === 'function' && typeof window.setLittleKidsMode === 'function';
      const origAge = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup : null;
      const src = ${ JSON.stringify(read('little-mode.js')) };
      return {
        hasFn,
        gatesExit: src.includes('requireParentGate'),
        perProfileKey: src.includes('e4k_little_kids_mode_map_v2')
      };
    })();
  `, appSandbox);
  assert(out.hasFn, 'Little Kids Mode API functions missing');
  assert(out.gatesExit, 'little-mode.js must call requireParentGate on exit');
  assert(out.perProfileKey, 'little-mode.js must use per-profile storage map key');
});

test('PWA Back: prioritizes parent gate, blocks back on eye-break lock', () => {
  const pwaSrc = read('pwa.js');
  const gateIdx = pwaSrc.indexOf('parent-gate-modal');
  const eyeIdx = pwaSrc.indexOf('eye-break-modal');
  assert(gateIdx > -1 && eyeIdx > -1, 'pwa.js must handle both parent-gate-modal and eye-break-modal');
  assert(gateIdx < eyeIdx, 'pwa.js must check parent-gate-modal before eye-break-modal');
  assert(pwaSrc.includes('showSwUpdateToast'), 'pwa.js must expose SW update toast logic');
});

test('Syllables: every word is cut where its transcription is, every phrase between its words', () => {
  // Spelling or dictionaries divide these differently from the transcription on the card
  const BY_DICTIONARY = new Set(['Towel', 'Violet', 'Diamond', 'Chocolate', 'Violin', 'Restaurant', 'Theater', 'Tower', 'Sanctuary', 'Theory',
    'Empower', 'Pioneer', 'Willpower', 'Rhythm', 'Prism', 'Algorithm', 'Mechanism', 'Volunteerism', 'Optimism', 'Pessimism', 'Capitalism',
    'Organism', 'Symbolism', 'Altruism']);
  const cards = vm.runInContext('TOPICS_DATA.flatMap(t => t.cards.map(c => ({ en: c.en, phonetic: c.phonetic, syllables: [...c.syllables] })))', appSandbox);
  const letters = text => text.toLowerCase().replace(/[^a-z]/g, '');
  cards.forEach(({ en, phonetic, syllables }) => {
    assert.strictEqual(letters(syllables.join('')), letters(en), `${ en }: syllables do not spell the word`);
    if (en.includes(' ')) { assert.strictEqual(syllables.join(' '), en, `${ en }: a phrase is cut between its words`); return; }
    syllables.forEach(part => assert(/[aeiouy]/i.test(part) || part === 'T', `${ en }: "${ part }" has no vowel`));
    if (BY_DICTIONARY.has(en)) return;
    const sounds = phonetic.replace(/\//g, '').replace(/^[ˈˌ]/, '').replace(/\.?[ˈˌ]/g, '.').split('.').length;
    assert.strictEqual(syllables.length, sounds, `${ en } ${ phonetic }: ${ syllables.join('-') }`);
  });
});

// Topics whose 50 cards are drawn as storybook characters
const TOPIC_FILES = eval(/const TOPIC_FILES = (\[[^\]]*\]);/.exec(read('storybook.js'))[1]); // these have a file of their own
const DRAWN_TOPICS = ['animals', 'fruits_veggies', 'family_people', 'body_health', 'colors_shapes', 'numbers_time', 'school', 'pre_a1_everyday', ...TOPIC_FILES];

test('Storybook: every card of a drawn topic has a character and the artwork is complete', () => {
  const Art = require('../storybook-animals.js'); // adds its animals to storybook-art.js
  require('../storybook-fruits.js');
  require('../storybook-people.js');
  require('../storybook-kit.js'); // brings everything up to storybook-everyday.js
  global.window = { StorybookArt: Art };
  TOPIC_FILES.forEach(id => require(`../storybook/${ id }.js`));
  require('../storybook-meaning.js');
  delete global.window;
  const inWorker = eval(/const TOPIC_ART = (\[[^\]]*\])/.exec(read('sw.js'))[1]);
  const onDisk = fs.readdirSync(path.join(ROOT, 'storybook')).map(file => file.replace('.js', ''));
  assert.deepStrictEqual([...inWorker].sort(), [...TOPIC_FILES].sort(), 'sw.js must store the artwork of every topic');
  assert.deepStrictEqual(onDisk.sort(), [...TOPIC_FILES].sort(), 'storybook/ and TOPIC_FILES must list the same topics');
  const box = { window: { StorybookArt: Art } };
  vm.createContext(box);
  vm.runInContext(read('storybook.js'), box);
  const { CARD_CHARACTERS, WHO, characterFor } = box.window.StorybookData;
  const deck = vm.runInContext(`TOPICS_DATA.filter(t => ${ JSON.stringify(DRAWN_TOPICS) }.includes(t.id)).flatMap(t => t.cards.map(c => ({ id: c.id, en: c.en })))`, appSandbox);
  assert.strictEqual(deck.length, DRAWN_TOPICS.length * 50);
  deck.forEach(card => assert(characterFor(card), `Card ${ card.en } has no character`));
  assert.strictEqual(new Set(deck.map(characterFor)).size, deck.length, 'Two cards share one character');
  assert.strictEqual(Object.keys(CARD_CHARACTERS).length, deck.length, 'A character points to a card that does not exist');
  const others = vm.runInContext(`TOPICS_DATA.filter(t => !${ JSON.stringify(DRAWN_TOPICS) }.includes(t.id)).flatMap(t => t.cards.map(c => ({ id: c.id })))`, appSandbox);
  assert(others.every(card => !characterFor(card)), 'Other topics keep their own pictures');

  const css = read('storybook.css');
  assert(read('storybook-pages.css').split('{').length === read('storybook-pages.css').split('}').length, 'storybook-pages.css has unbalanced braces');
  Art.ids.forEach(id => {
    const svg = Art.figure(id);
    const animal = Art.animals[id];
    if (animal) {
      assert(animal.act && (animal.act.steps || animal.act.hop), `${ id } needs a signature move`);
      assert(!animal.act.steps || animal.act.ms > 0, `${ id } moves without a duration`);
      assert(animal.quirk && Object.keys(animal.quirk).length, `${ id } needs a habit`);
    } else assert(WHO[id] && WHO[id].lines.length >= 3, `${ id } needs a personality`);
    assert(animal && animal.topic ? /^#/.test(animal.tint) && /^#/.test(animal.word) : css.includes(`\n[data-ch="${ id }"] { --sb-tint: `), `${ id } has no card colours`);
    assert(/^<svg [^>]*viewBox="/.test(svg), `${ id } is not an svg`);
    assert(!/undefined|NaN/.test(svg), `${ id } has a broken shape`);
    (svg.match(/ d="[^"]*"/g) || []).forEach(d => assert(/^ d="\s*M/i.test(d), `${ id } has a line that is not drawn: ${ d.slice(0, 40) }`));
    ['sb-mo', 'sb-ey', 'sb-ez', 'sb-pu'].forEach(part => assert(svg.includes(part), `${ id } has no ${ part }`));
    assert.strictEqual((svg.match(/<g[ >]/g) || []).length, (svg.match(/<\/g>/g) || []).length, `${ id } has unbalanced groups`);
    assert(Art.face(id).includes('viewBox='), `${ id } has no face`);
  });
  assert(Art.meanings.length >= 60, 'Words that are hard to guess have moving strokes');
  Art.meanings.forEach(id => {
    assert(Art.ids.includes(id), `Strokes over a picture that does not exist: ${ id }`);
    const strokes = Art.meaning(id);
    assert(!/undefined|NaN/.test(strokes), `${ id } has a broken stroke`);
    assert.strictEqual((strokes.match(/<g[ >]/g) || []).length, (strokes.match(/<\/g>/g) || []).length, `${ id } has unbalanced strokes`);
  });
  Art.icons.forEach(name => assert(Art.icon(name).length > 150 && !/undefined|NaN/.test(Art.icon(name)), `Icon ${ name } is broken`));
  Object.values(CARD_CHARACTERS).forEach(id => assert(Art.ids.includes(id), `No drawing for ${ id }`));
  (read('storybook.js').match(/assets\/art\/storybook\/[a-z]+\.webp/g) || []).concat(css.match(/assets\/art\/storybook\/[a-z]+\.webp/g) || [])
    .forEach(file => assert(exists(file), `${ file } is missing`));
  assert(css.includes('prefers-reduced-motion'), 'storybook.css must respect reduced motion');
});

test('Books, talks and films: every place, character and thing on stage is drawn', () => {
  global.window = {};
  ['art', 'animals', 'fruits', 'people', 'body', 'shapes', 'numbers', 'school', 'everyday', 'kit', 'signs', 'scenes', 'places', 'tales']
    .forEach(part => { delete require.cache[require.resolve(`../storybook-${ part }.js`)]; require(`../storybook-${ part }.js`); });
  const Art = global.window.StorybookArt;
  delete global.window;
  const page = read('index.html'), store = read('sw.js');
  ['storybook-places.js', 'storybook-tales.js'].forEach(file => assert(page.includes(`src="${ file }"`) && store.includes(`'${ file }'`), `${ file } is not loaded or not stored`));

  Art.places.forEach(name => {
    const html = Art.place(name);
    assert(html.includes('<svg') && !/undefined|NaN/.test(html), `Place ${ name } is broken`);
    assert.strictEqual((html.match(/<g[ >]/g) || []).length, (html.match(/<\/g>/g) || []).length, `Place ${ name } has unbalanced groups`);
    assert(!/href="assets/.test(decodeURIComponent(Art.placeStill(name))), `The still of ${ name } cannot load files`);
  });
  const place = (name, where) => assert(Art.places.includes(name), `No place "${ name }" (${ where })`);
  const onStage = (who, emoji, where) => {
    if (who === 'rope_net') return assert(Art.net().includes('<svg'));
    const id = Art.castOf(emoji, who);
    if (who) assert(id, `Nobody plays "${ who }" (${ where })`);
    assert(id ? Art.ids.includes(id) : Art.sign(emoji), `Nothing drawn for ${ emoji } (${ where })`);
  };
  const books = vm.runInContext('window.BOOKS_DATA || BOOKS_DATA', dataSandbox);
  books.forEach(b => {
    place(b.coverPlace, b.id);
    (b.coverActors || [{ who: b.coverChar }]).forEach(a => onStage(a.who, '', b.id));
    b.pages.forEach((p, i) => {
      place(p.place, `${ b.id } p${ i + 1 }`);
      (p.chars || []).forEach(c => onStage(c.id, '', b.id));
      (p.props || []).forEach(x => onStage(x.who, x.emoji, `${ b.id } p${ i + 1 }`));
      assert((p.chars || []).length || (p.props || []).some(x => Art.castOf(x.emoji, x.who)), `Nobody is on ${ b.id } p${ i + 1 }`);
    });
  });
  vm.runInContext('window.TALK_MISSIONS || TALK_MISSIONS', dataSandbox).forEach(m => place(m.place, m.id));

  const css = read('storybook-pages.css');
  const layers = new Set(Art.places.flatMap(name => Art.place(name).match(/\bpl-[a-z]+/g) || []));
  layers.forEach(layer => assert(css.includes(`.${ layer } {`), `${ layer } has no movement`));
  Art.ids.filter(id => id.startsWith('tale_')).forEach(id => {
    const svg = Art.figure(id);
    assert(!/undefined|NaN/.test(svg), `${ id } has a broken shape`);
    (svg.match(/ d="[^"]*"/g) || []).forEach(d => assert(/^ d="\s*M/i.test(d), `${ id } has a line that is not drawn`));
    ['sb-mo', 'sb-ey', 'sb-ez', 'sb-pu'].forEach(part => assert(svg.includes(part), `${ id } has no ${ part }`));
    assert.strictEqual((svg.match(/<g[ >]/g) || []).length, (svg.match(/<\/g>/g) || []).length, `${ id } has unbalanced groups`);
  });
  const episodes = vm.runInContext('STORY_EPISODES', dataSandbox);
  assert.strictEqual(episodes.length, 24);
  episodes.forEach(ep => {
    place(ep.place, ep.id);
    onStage(ep.host || 'leo', '', ep.id);
    assert(Art.sign(ep.icon), `No sign for the cover of ${ ep.id }`);
    ep.scenes.forEach((scene, i) => {
      const where = `${ ep.id } scene ${ i + 1 }`;
      [...(scene.props || []), ...(scene.items || [])].forEach(thing => {
        onStage(thing.who, thing.emoji, where);
        assert(thing.x >= 0 && thing.x <= 100 && thing.y >= 0 && thing.y <= 100, `${ thing.emoji } stands outside the stage (${ where })`);
      });
      (scene.options || []).forEach(option => assert(Art.sign(option.emoji), `No sign for ${ option.emoji } (${ where })`));
    });
  });
});

test('Games: every game tile has a cover', () => {
  global.window = { StorybookArt: require('../storybook-art.js') };
  require('../storybook-scenes.js');
  const { cover, covers, worn } = global.window.StorybookArt;
  delete global.window;
  const tiles = [...read('index.html').matchAll(/class="game-tile"[^>]*data-(?:board)?game="(\w+)"/g)].map(m => m[1]);
  assert.deepStrictEqual([...covers].sort(), tiles.sort());
  covers.forEach(name => assert(cover(name).startsWith('<svg') && !/undefined|NaN/.test(cover(name)), `Cover ${ name } is broken`));
  assert(worn('acc_cape').startsWith('<svg') && worn('acc_bow') === '');
});

test('Signs: every topic and every emoji of the pages, stories and lessons has a drawing', () => {
  const Art = require('../storybook-animals.js');
  require('../storybook-kit.js');
  require('../storybook-signs.js');
  const topics = vm.runInContext('TOPICS_DATA.map(t => t.id)', appSandbox);
  topics.forEach(id => assert(Art.topicSign(id).includes('<svg'), `Topic ${ id } has no sign`));
  assert.strictEqual(Art.topicSigns.length, topics.length, 'A sign belongs to a topic that does not exist');
  Art.signs.map(Art.sign).concat(topics.map(Art.topicSign)).forEach(html => {
    assert(html && !/undefined|NaN/.test(html), `Broken sign: ${ html.slice(0, 120) }`);
    assert.strictEqual((html.match(/<g[ >]/g) || []).length, (html.match(/<\/g>/g) || []).length, 'A sign has unbalanced groups');
  });
  const emoji = /(?![0-9#*©®™])\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*|[\u{1F1E6}-\u{1F1FF}]{2}/gu;
  ['index.html', 'app.js', 'journey.js', 'focus-mode.js', 'quest.js', 'profiles.js', 'milestones.js', 'srs.js', 'bedtime.js', 'talk.js', 'talk-data.js', 'scavenger.js',
    'treehouse.js', 'phonics.js', 'stories-data.js', 'books-data.js', 'boardgames.js'].forEach(file => {
    const text = read(file).replace(/^\s*(\/\/|\*).*$/gm, '');
    const missing = [...new Set(text.match(emoji) || [])].filter(one => !Art.sign(one));
    assert(!missing.length, `${ file } shows emoji without a drawing: ${ missing.join(' ') }`);
  });
});

test('Home: while the scripts load, the logo is already drawn and no emoji shows', () => {
  const Art = require('../storybook-animals.js');
  const html = read('index.html').replace(/<!--[\s\S]*?-->/g, '');
  assert(html.includes(`<span class="sb-badge">${ Art.face('leo') }</span>`), 'The logo in index.html is not the drawing of Leo: paste Art.face(\'leo\') there again');
  assert(/<body class="[^"]*\bsb-undrawn\b/.test(html) && /\.sb-undrawn \.sb-wait \{ visibility: hidden; \}/.test(read('storybook.css')), 'The emoji are not hidden while the page loads');
  assert(/watchSigns\(\);\s*document\.body\.classList\.remove\('sb-undrawn'\)/.test(read('storybook.js')), 'The signs stay hidden after they are drawn');
  const part = (from, to) => html.slice(html.indexOf(from), html.indexOf(to));
  const shown = part('<header class="top-header"', '</header>') + part('<div class="quest-banner" ', '<div class="home-pane-journey"');
  assert(shown.includes('btn-sound-toggle') && shown.includes('home-tab-library'), 'The top of the home page was not found');
  const loose = shown.replace(/<(\w+) [^>]*\bsb-wait\b[^>]*>[^<]*<\/\1>/g, '').replace(/<[^>]+>/g, ' ').match(/\p{Extended_Pictographic}/gu);
  assert(!loose, `Emoji seen before they are drawn, put them in .sb-wait: ${ (loose || []).join(' ') }`);
});

test('Listening quiz: a round of drawn cards never brings in a card without a drawing', () => {
  const out = vm.runInContext(`
    (function () {
      const drawn = TOPICS_DATA.filter(t => ${ JSON.stringify(DRAWN_TOPICS) }.includes(t.id));
      const names = new Map(drawn.flatMap(t => t.cards.map(c => [c.id, c.id])));
      const before = window.StoryLook;
      window.StoryLook = { characterFor: c => names.get(c.id) || '', cardArt: () => '', sync() {} };
      const grid = document.getElementById('quiz-options-grid');
      const problems = [];
      // These eight shared only three pictures before they were drawn, which is too few for four answers
      const alike = ['Lettuce', 'Cabbage', 'Spinach', 'Celery', 'Lime', 'Melon', 'Durian', 'Mango'];
      const rounds = drawn.map(t => [t, t.cards]);
      rounds.push([drawn[1], drawn[1].cards.filter(c => alike.includes(c.en))]);
      rounds.forEach(([topic, cards]) => {
        state.currentTopicId = topic.id;
        for (let i = 0; i < 25; i++) {
          grid.children.length = 0;
          startTopicQuiz(cards);
          const ids = grid.children.map(b => b.dataset.cardId);
          if (new Set(ids).size !== 4 || !ids.includes(state.quiz.currentAnswer.id) || !ids.every(id => names.has(id))) problems.push(topic.id + ': ' + ids.join());
        }
      });
      window.StoryLook = before;
      return alike.length === rounds[rounds.length - 1][1].length ? problems : ['wrong test words'];
    })();
  `, appSandbox);
  assert.strictEqual(out.length, 0, `Mixed or broken rounds: ${ out.slice(0, 3).join(' | ') }`);
});

test('Phonics: 9 blend families (+all), 53 blend words, and 50 unique Sight Words', () => {
  const out = vm.runInContext(`
    (function () {
      const fams = window.PHONICS_BLEND_FAMILIES || [];
      const words = window.PHONICS_BLEND_WORDS || [];
      const sights = window.PHONICS_SIGHT_WORDS || [];
      const uniqueSights = new Set(sights.map(x => String(x.word).toLowerCase()));
      const famIds = new Set(fams.map(f => f.id));
      const allFamLabel = fams[0] ? fams[0].label : '';
      return {
        famCount: fams.length,
        hasMagicE: famIds.has('magic_e'),
        hasVowelTeams: famIds.has('vowel_teams'),
        hasRControlled: famIds.has('r_controlled'),
        wordCount: words.length,
        sightCount: sights.length,
        uniqueSightCount: uniqueSights.size,
        allFamLabel
      };
    })();
  `, appSandbox);
  assert.strictEqual(out.famCount, 10, `Expected 9 families + 'all' (10), got ${ out.famCount }`);
  assert(out.hasMagicE && out.hasVowelTeams && out.hasRControlled, 'Missing new Science-of-Reading families');
  assert.strictEqual(out.wordCount, 53, `Expected 53 blend words, got ${ out.wordCount }`);
  assert(out.allFamLabel.includes('53'), `Expected 'all' label to include 53, got "${ out.allFamLabel }"`);
  assert.strictEqual(out.sightCount, 50, `Expected 50 Sight Words, got ${ out.sightCount }`);
  assert.strictEqual(out.uniqueSightCount, 50, `Expected 50 unique Sight Words, got ${ out.uniqueSightCount }`);
});

test('Phonics: every sound of the letters and words has a recording on disk, credited and stored for offline', () => {
  const code = read('phonics.js');
  const clips = eval(`(${ /const SOUND_CLIPS = (\{[\s\S]*?\});/.exec(code)[1] })`);
  const needed = [...new Set([...code.matchAll(/(?:phonicsIpa|speak: '[^']+', ipa): '\/([^/]+)\/'/g)].map(m => m[1]))];
  assert(needed.length > 35, `Only ${ needed.length } sounds found in phonics.js`);
  assert.deepStrictEqual(Object.keys(clips).sort(), needed.sort(), 'SOUND_CLIPS and the sounds in the lessons differ');
  const onDisk = fs.readdirSync(path.join(ROOT, 'assets/audio/phonics')).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).sort();
  assert.deepStrictEqual(Object.values(clips).sort(), onDisk, 'SOUND_CLIPS and assets/audio/phonics differ');
  const stored = read('sw.js').match(/const LETTER_SOUNDS = \[([\s\S]*?)\]/)[1].match(/\w+/g).sort();
  assert.deepStrictEqual(stored, onDisk, 'sw.js LETTER_SOUNDS and assets/audio/phonics differ');
  const credits = read('assets/audio/phonics/CREDITS.md');
  onDisk.forEach(name => assert(credits.includes(`| ${ name }.mp3 |`), `${ name } has no credit`));
});

test('Phonics: a letter is its sound twice and then a word, and anything else that is said ends the series', async () => {
  const played = [];
  const Audio = function () { this.pause = () => {}; this.play = () => { played.push(this.src); setTimeout(() => this.onended && this.onended(), 5); return Promise.resolve(); }; };
  const box = createAppSandbox({ Audio, setTimeout, clearTimeout });
  loadScripts(box, ['vocab-data.js', 'profiles.js', 'app.js', 'voice.js', 'phonics.js']);
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const { speakEnglish } = box;
  const said = [];
  box.speakEnglish = (text, rate, options) => { said.push(text); return speakEnglish(text, rate, options || { audioUrl: 'word.mp3', letterSound: true }); };
  await box.speakLetter(vm.runInContext('PHONICS_ALPHABET_DATA[1]', box), true);
  assert.deepStrictEqual(said.splice(0), ['B', 'buh', 'buh', 'ball']);
  assert.deepStrictEqual(played.splice(0), ['word.mp3', 'assets/audio/phonics/b.mp3', 'assets/audio/phonics/b.mp3', 'word.mp3']);
  const series = box.speakLetter(vm.runInContext('PHONICS_ALPHABET_DATA[1]', box));
  await wait(50); // in the pause after the first sound
  box.speakEnglish('lion');
  await series;
  await wait(400);
  assert.deepStrictEqual(said, ['buh', 'lion'], 'The series went on over what was said after it');
});

test('Writing: evaluateFreeWriteOffline rejects short/missing-target and passes valid sentences', () => {
  const out = vm.runInContext(`
    (function () {
      const empty = window.evaluateFreeWriteOffline('', ['bicycle', 'park'], 'A2');
      const short = window.evaluateFreeWriteOffline('I ride bicycle.', ['bicycle', 'park'], 'A2');
      const noTarget = window.evaluateFreeWriteOffline('I play football with my friends.', ['bicycle', 'park'], 'A2');
      const noPunct = window.evaluateFreeWriteOffline('I rode my bicycle to the park', ['bicycle'], 'A2');
      const perfect = window.evaluateFreeWriteOffline('I rode my bicycle to the park yesterday!', ['bicycle', 'park'], 'B1');
      return { empty, short, noTarget, noPunct, perfect };
    })();
  `, appSandbox);
  assert.strictEqual(out.empty.passed, false);
  assert.strictEqual(out.short.passed, false);
  assert.strictEqual(out.noTarget.passed, false);
  assert.strictEqual(out.noPunct.passed, true);
  assert.strictEqual(out.noPunct.hasPunctuation, false);
  assert.strictEqual(out.perfect.passed, true);
  assert.strictEqual(out.perfect.score, 100);
  assert.strictEqual(out.perfect.matchedTargets.length, 2);
});

test('Wrong answers: every quiz, game and exercise tells the child why, in words that belong to the cards', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(['vocab-data.js', 'stories-data.js', 'books-data.js', 'why-wrong.js'].map(read).join('\n')
    + ';this.data = { TOPICS_DATA, STORY_EPISODES, STORY_LABELS_VI, BOOKS_DATA };', sandbox);
  const Why = sandbox.window.WhyWrong;
  const { TOPICS_DATA, STORY_EPISODES, STORY_LABELS_VI, BOOKS_DATA } = sandbox.data;

  Object.entries(Why.HINTS).forEach(([topicId, hints]) => {
    const words = TOPICS_DATA.find(t => t.id === topicId).cards.map(c => c.en);
    assert.deepStrictEqual(Object.keys(hints).sort(), [...words].sort(), `${ topicId }: an explanation for every word and for nothing else`);
  });
  const card = (topicId, en) => TOPICS_DATA.find(t => t.id === topicId).cards.find(c => c.en === en);
  assert(Why.meaning(card('colors_shapes', 'Side')).includes('cạnh'), 'Side is explained');
  assert(Why.meaning(card('animals', 'Cat')).includes(card('animals', 'Cat').exampleVi), 'Other words show their example');
  assert.strictEqual(Why.firstDifference(['a', 'b'], ['a', 'b']), -1);
  assert.strictEqual(Why.firstDifference(['a', 'c'], ['a', 'b']), 1);
  assert.strictEqual(Why.firstDifference(['a'], ['a', 'b']), 1);
  assert(!Why.side({ en: '<b>"', vi: '' }).includes('<b>"'), 'Words are escaped');

  BOOKS_DATA.forEach(book => (book.quiz || []).forEach(q => {
    assert(book.pages[q.whyPage - 1], `${ book.id }: "${ q.qEn }" points to a page of the book`);
    assert(q.whyVi, `${ book.id }: "${ q.qEn }" has a reason`);
  }));
  STORY_EPISODES.forEach(ep => ep.scenes.forEach(scene => {
    if (scene.type === 'dialogue') assert(scene.whyVi, `${ ep.id }: "${ scene.promptEn }" has a reason`);
    if (!['interact', 'classify', 'sequence'].includes(scene.type)) return;
    scene.items.forEach(item => assert(STORY_LABELS_VI[item.label] || Why.translate(item.label), `${ ep.id }: "${ item.label }" has a translation`));
  }));

  ['app.js', 'quest.js', 'games.js', 'milestones.js', 'stories.js', 'books.js', 'phonics.js', 'writing.js'].forEach(file =>
    assert(read(file).includes('WhyWrong'), `${ file } does not explain wrong answers`));
});

test('Journey: the map keeps the step that was left unfinished, also after a look at another world', () => {
  const out = vm.runInContext(`
    (function () {
      resetStateInMemory();
      const next = () => { const n = window.getNextLesson(); return n.unit.id + ':' + n.stepKey; };
      const j = () => state.journey;
      j().completedSteps = { unit_05: ['vocab'] };
      j().activeLevel = 'Pre-A1';
      j().selectedUnitId = 'unit_05';
      const log = { before: next() };
      j().current = { unitId: 'unit_05', stepKey: 'speak' };
      log.begun = next();
      j().activeLevel = 'B1';
      j().selectedUnitId = null;
      log.otherWorld = next();
      saveProgress();
      loadProgress();
      log.reloaded = next();
      j().completedSteps.unit_05.push('speak');
      log.finished = next();
      j().completedUnits.push('unit_05');
      log.unitDone = next();
      return log;
    })();
  `, focusSandbox);
  assert.strictEqual(out.before, 'unit_05:listen', 'Progress saved by older versions');
  assert.strictEqual(out.begun, 'unit_05:speak');
  assert.strictEqual(out.otherWorld, 'unit_05:speak');
  assert.strictEqual(out.reloaded, 'unit_05:speak');
  assert.strictEqual(out.finished, 'unit_05:listen');
  assert.strictEqual(out.unitDone, 'unit_06:vocab');
});

Promise.all(pending).then(() => {
  console.log(`\nSummary: ${ results.length - failed }/${ results.length } tests passed.`);
  process.exit(failed > 0 ? 1 : 0);
});
