/**
 * English4Kids - Expressive Mascot Actors (Leo, Mimi, Toby, Lulu)
 *
 * Each character is a small puppet: painted layers (tail / arm / body / blank head in
 * assets/art/rig) plus an SVG face whose eyes, brows and mouth are drawn live. That lets a
 * character blink, look around, lip-sync and change expression sentence by sentence.
 *
 * - voice.js reports speech progress through window.onMascotSpeech(type, detail).
 * - detectSpeechEmotion() reads each English sentence and picks a matching feeling.
 * - All movement runs from one shared requestAnimationFrame loop that sleeps while no
 *   actor is on screen, and respects "prefers-reduced-motion".
 */
(function () {
  const RIG_DIR = 'assets/art/rig/';
  const SIZE = 420; // every layer shares the same 420x420 canvas

  /* ------------------------------------------------------------------
     Character geometry (pixels on the 420x420 canvas)
     ------------------------------------------------------------------ */
  const RIGS = {
    leo: {
      name: 'Leo', tilt: -10, headPivot: [200, 214], armPivot: [266, 240], headCenter: [198, 122],
      eyes: [[168, 141.5], [244, 128]], eyeR: 15, brows: [[160, 114, -28], [242, 99, 10]],
      cheeks: [[156, 169], [264, 151]], mouth: [215, 174], mouthW: 31, noseGap: 10,
      brow: '#7A4420', line: '#5B2410', skin: '#E0A24C', bg: ['#FFFBEB', '#FDE68A']
    },
    mimi: {
      name: 'Mimi', tilt: -10, headPivot: [205, 206], armPivot: [268, 236], headCenter: [205, 116],
      eyes: [[167, 134], [245, 120]], eyeR: 15.5, brows: [[155, 91, -28], [242, 77, 12]],
      cheeks: [[147, 174], [275, 150]], mouth: [216, 166], mouthW: 30, noseGap: 11,
      brow: '#4A4547', line: '#4B2A22', skin: '#4A4546', bg: ['#F0FDF4', '#BBF7D0']
    },
    toby: {
      name: 'Toby', tilt: -9, headPivot: [236, 210], armPivot: [292, 240], tailPivot: [170, 334], headCenter: [226, 124],
      eyes: [[200, 142.5], [275, 130]], eyeR: 15, brows: [[193, 113, -26], [272, 99, 8]],
      cheeks: [[186, 170], [296, 151]], mouth: [247, 172], mouthW: 31, noseGap: 8,
      brow: '#6E3218', line: '#4F2014', skin: '#C46530', bg: ['#FFF7ED', '#FED7AA']
    },
    lulu: {
      name: 'Lulu', tilt: -9, headPivot: [205, 222], armPivot: [264, 244], headCenter: [200, 128],
      eyes: [[171, 167], [247, 157]], eyeR: 15.5, brows: [[163, 136, -26], [246, 126, 12]],
      cheeks: [[160, 193], [264, 178]], mouth: [217, 190], mouthW: 24, noseGap: 8, lashes: true,
      brow: '#BC9A74', line: '#5B2E1C', skin: '#EFDDC0', bg: ['#FDF2F8', '#FBCFE8']
    }
  };

  /* ------------------------------------------------------------------
     Expressions. Every number is a target the face eases towards.
       by/bl/br  brow lift (both / left / right, negative = up)   bt  worried brow tilt
       es/ps     eye & pupil size     lx/ly  gaze      lid/low  upper / lower eyelid
       joy       closed happy eyes    sm/op/wd  mouth smile / open / width   bh  blush
       hr/hy     head tilt & drop     ar/aw/af  arm rest angle, wave size & speed
       bob/bf    body bounce size & speed        sw  side-to-side sway
       hold      shortest time (ms) the feeling stays before the next one
     ------------------------------------------------------------------ */
  const NEUTRAL = {
    by: 0, bl: 0, br: 0, bt: 0, es: 1, ps: 1, lx: 0, ly: 0, lid: 0, low: 0, joy: 0,
    sm: 1, op: 0, wd: 1, bh: 0, hr: 0, hy: 0, ar: 2, aw: 0, af: 0.6, bob: 0.008, bf: 0.45, sw: 0
  };
  const EMOTIONS = {
    happy:     { by: -1, low: 0.1, aw: 3 },
    greet:     { by: -3, op: 0.1, aw: 12, af: 2.1, ar: 6, bob: 0.014, bf: 1.05, hr: -3, hop: 0.6 },
    excited:   { by: -5, es: 1.09, ps: 1.1, op: 0.28, aw: 9, af: 2.6, ar: 5, bob: 0.028, bf: 1.9, bh: 0.45, hop: 0.7 },
    celebrate: { joy: 1, by: -6, sm: 1.1, op: 0.5, wd: 1.05, aw: 14, af: 3.2, ar: 10, bob: 0.034, bf: 2, bh: 0.7, hop: 1.2, hold: 1000, fx: 'stars' },
    superstar: { eye: 'star', by: -6, es: 1.12, sm: 1.1, op: 0.42, aw: 12, af: 3, ar: 8, bob: 0.03, bf: 2, bh: 0.5, hop: 1, fx: 'stars' },
    surprised: { by: -9, es: 1.2, ps: 0.76, sm: 0.15, op: 0.5, wd: 0.5, hr: 3, hy: -3, ar: 12, hop: 0.8, hold: 900, fx: 'bang' },
    curious:   { by: -2, bl: -5, br: 2, es: 1.06, lx: 0.45, ly: -0.15, sm: 0.75, wd: 0.88, hr: 7, ar: 4, fx: 'quest' },
    thinking:  { lx: 0.65, ly: -0.8, bl: 2, br: -6, lid: 0.16, sm: 0.2, wd: 0.6, hr: -6, ar: 0, fx: 'dots' },
    explain:   { by: -2, br: -3, sm: 0.8, hr: 3, ar: 8, aw: 5, af: 0.8 },
    listening: { by: -4, es: 1.07, sm: 0.85, hr: 8, ar: -3 },
    encourage: { bt: 10, by: -2, es: 1.03, ps: 1.08, sm: 0.65, wd: 0.82, hr: -5, bh: 0.35, shake: 1, hold: 1300, fx: 'heart' },
    sad:       { bt: 17, by: -1, lid: 0.3, ly: 0.5, ps: 1.12, sm: -0.8, wd: 0.7, hr: -8, hy: 5, ar: 20, bob: 0.005, bf: 0.3, fx: 'tear' },
    worried:   { bt: 15, by: -4, es: 1.1, ps: 0.82, sm: -0.5, op: 0.12, wd: 0.7, hr: 3, tremble: 0.8, hold: 1300, fx: 'sweat' },
    love:      { eye: 'heart', by: -4, sm: 1.1, op: 0.2, bh: 0.9, sw: 3, hr: -5, bob: 0.014, bf: 0.9, aw: 6, fx: 'hearts' },
    music:     { joy: 1, sm: 1, op: 0.2, sw: 5, bob: 0.024, bf: 1.6, aw: 12, af: 1.6, ar: 6, bh: 0.4, fx: 'notes' },
    angry:     { bt: -30, by: 10, lid: 0.3, low: 0.12, es: 1.06, ps: 0.8, sm: -1, wd: 0.78, hr: 4, hy: 3, ar: 18, tremble: 0.5, bh: 0.9, hold: 900 },
    sleepy:    { lid: 0.62, by: 3, sm: 0.3, op: 0.08, wd: 0.6, hr: 9, hy: 4, ar: 16, bob: 0.012, bf: 0.25, fx: 'zzz' },
    cold:      { bt: 10, lid: 0.22, low: 0.28, sm: -0.2, wd: 0.95, bh: 0.7, ar: -3, tremble: 1.4, fx: 'snow' }
  };
  // Scene moods used in stories-data.js -> expression shown while the character is not talking
  const MOOD_TO_EMOTION = { wave: 'greet', ask: 'curious', celebrate: 'celebrate' };

  /* ------------------------------------------------------------------
     Sentence -> feeling (first matching rule wins)
     ------------------------------------------------------------------ */
  const EMOTION_RULES = [
    ['encourage', /\b(try again|try another|not yet|almost|hmm+|oops|does not belong|nice try|keep trying|no worries|don'?t worry|do not worry|it'?s okay|it is okay)\b/i],
    ['cold', /\b(brr+|freezing|shiver(ing)?|feels cold)\b/i],
    ['sleepy', /\b(sleepy|good ?night|bedtime|yawn(ing)?|sweet dreams|tired)\b/i],
    ['sad', /\b(sad|cry(ing)?|tears?|lonely|sorry|hurts?|sick|sore|miss you|unhappy)\b/i],
    ['worried', /\b(oh no|careful|danger(ous)?|afraid|scared|storm|vanished|angry|watch out|emergency|fails?|failed|plastic bottle)\b/i],
    ['curious', /\?["'”’)]*\s*$/],
    ['superstar', /\b(superstar|super star|champion|counting star|five stars|star chef|guardian|hero(ic)?|global leader|little artist|blast off)\b/i],
    ['love', /\b(yum(my)?|delicious|love(s|ly)?|hugs?|kind(est|ness)?|shar(e|ing)|thank(s| you)|friendships?|proud of you|so sweet|warm cupcakes|cute)\b/i],
    ['music', /\b(sing(ing)?|songs?|music(al)?|danc(e|ing)|concert|drums?|rhythm|toot|trumpet|boom)\b/i],
    ['celebrate', /\b(yay|hooray|hurray|bravo|(great|good|nice) (job|work)|well done|excellent|perfect|amazing|awesome|fantastic|wonderful|magnificent|outstanding|congratulations|correct|exactly|precisely|brilliant|spot on|incredible|terrific|marvelous|mission complete)\b/i],
    ['surprised', /\b(wow|whoa|whoosh|look|guess what|surprise|ding|splash|what an?|can you believe|unbelievable)\b/i],
    ['thinking', /\b(because|therefore|however|let me think|maybe|perhaps|hypothes[ie]s|investigate|analy[sz]e|evidence|logic(al)?)\b/i],
    ['excited', /!["'”’)]*\s*$/]
  ];

  function detectSpeechEmotion(sentence, fallback = 'explain') {
    const text = String(sentence || '').trim();
    if (!text) return fallback;
    const hit = EMOTION_RULES.find(([, rule]) => rule.test(text));
    return hit ? hit[0] : fallback;
  }

  /* ------------------------------------------------------------------
     Text -> mouth shapes. Each letter gets a length, an opening and a width.
     ------------------------------------------------------------------ */
  const VISEMES = {
    a: [1.5, 0.95, 1], e: [1.2, 0.55, 1.08], i: [1.1, 0.48, 1.12], o: [1.5, 0.8, 0.6], u: [1.3, 0.5, 0.5],
    y: [0.9, 0.4, 1.08], w: [0.9, 0.32, 0.45], r: [0.8, 0.32, 0.72], l: [0.8, 0.42, 0.95],
    m: [1, 0, 0.92], b: [0.8, 0, 0.92], p: [0.8, 0, 0.9], f: [0.8, 0.14, 0.95], v: [0.8, 0.14, 0.95]
  };
  const CONSONANT = [0.7, 0.24, 0.95];

  function buildSpeechTimeline(text) {
    const src = String(text || '');
    const starts = new Array(src.length + 1);
    const shapes = new Array(src.length);
    let total = 0;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i].toLowerCase();
      let shape;
      if (/[a-z]/.test(ch)) shape = VISEMES[ch] || CONSONANT;
      else if (/[0-9]/.test(ch)) shape = [3, 0.6, 0.9];
      else if (/[.!?]/.test(ch)) shape = [5, 0, 1];
      else if (/[,;:]/.test(ch)) shape = [3, 0, 1];
      else shape = [0.5, 0.12, 1];
      starts[i] = total;
      shapes[i] = shape;
      total += shape[0];
    }
    starts[src.length] = total;

    const sentences = [];
    const re = /[^.!?]+[.!?]*["'”’)]*\s*/g;
    let m;
    while ((m = re.exec(src))) {
      if (/[a-z0-9]/i.test(m[0])) sentences.push({ from: m.index, text: m[0].trim(), emotion: detectSpeechEmotion(m[0]) });
    }
    const words = [];
    const wordRe = /[A-Za-z][A-Za-z'’-]*/g;
    while ((m = wordRe.exec(src))) words.push({ from: m.index, to: m.index + m[0].length, text: m[0] });
    return { src, starts, shapes, total, sentences, words };
  }

  window.MascotEmotion = { detect: detectSpeechEmotion, timeline: buildSpeechTimeline, names: Object.keys(EMOTIONS) };

  if (typeof document === 'undefined' || typeof document.createElementNS !== 'function') return;

  const reduceMotionQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isCalm = () => !!(reduceMotionQuery && reduceMotionQuery.matches);

  /* ------------------------------------------------------------------
     Current speech, shared by every visible actor
     ------------------------------------------------------------------ */
  const speech = { id: 0, active: false, line: null, pos: 0, units: 12, last: 0, audio: null, wordIdx: -1, sentenceIdx: -1 };
  const wordListeners = new Set();

  function beginSpeech(text, now, rate) {
    speech.line = buildSpeechTimeline(text);
    speech.active = speech.line.total > 0;
    speech.pos = 0;
    speech.units = 13.5 * Math.max(0.5, Math.min(1.5, rate || 1)); // timeline units per second
    speech.last = now;
    speech.audio = null;
    speech.wordIdx = -1;
    speech.sentenceIdx = -1;
  }

  window.onMascotSpeech = function (type, detail = {}) {
    const now = performance.now();
    if (type === 'request') {
      speech.id = detail.id;
      speech.active = false;
      speech.audio = null;
      // React right away, even while the voice is loading or on a device that has no voice
      const first = buildSpeechTimeline(detail.text).sentences[0];
      if (first) actors.forEach(a => { if (a.visible && now > a.lockUntil) a.applyEmotion(a.part || first.emotion, now); });
    } else if (detail.id !== speech.id) {
      return; // late event from a sentence that was already replaced
    } else if (type === 'start') {
      beginSpeech(detail.text, now, detail.rate);
    } else if (type === 'audio') {
      beginSpeech(detail.text, now, detail.el ? detail.el.playbackRate : 1);
      speech.audio = detail.el || null;
    } else if (type === 'boundary' && speech.active && speech.line) {
      const target = speech.line.starts[Math.min(detail.charIndex || 0, speech.line.src.length)];
      if (typeof target === 'number') speech.pos = target;
    } else if (type === 'end') {
      speech.active = false;
      speech.audio = null;
      actors.forEach(a => a.settle());
    }
    wake();
  };

  function advanceSpeech(now) {
    if (!speech.active) return null;
    const line = speech.line;
    const dt = Math.min(0.1, (now - speech.last) / 1000);
    speech.last = now;
    const el = speech.audio;
    if (el && isFinite(el.duration) && el.duration > 0) {
      speech.pos = (el.currentTime / el.duration) * line.total;
    } else {
      speech.pos = Math.min(line.total, speech.pos + dt * speech.units);
    }
    // binary search: which letter is being said now?
    let lo = 0;
    let hi = line.shapes.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (line.starts[mid] <= speech.pos) lo = mid; else hi = mid - 1;
    }
    const finished = speech.pos >= line.total;
    const shape = finished ? [1, 0, 1] : line.shapes[lo];

    let sentenceIdx = speech.sentenceIdx;
    while (sentenceIdx + 1 < line.sentences.length && line.sentences[sentenceIdx + 1].from <= lo) sentenceIdx += 1;
    const newSentence = sentenceIdx !== speech.sentenceIdx ? line.sentences[sentenceIdx] : null;
    speech.sentenceIdx = sentenceIdx;

    let wordIdx = speech.wordIdx;
    while (wordIdx + 1 < line.words.length && line.words[wordIdx + 1].from <= lo) wordIdx += 1;
    const newWord = wordIdx !== speech.wordIdx ? line.words[wordIdx] : null;
    speech.wordIdx = wordIdx;
    if (newWord) {
      const units = line.starts[newWord.to] - line.starts[newWord.from];
      const perSecond = el && el.duration > 0 && isFinite(el.duration) ? line.total / (el.duration / (el.playbackRate || 1)) : speech.units;
      const info = { index: wordIdx, line: line.src, ms: (units / perSecond) * 1000 };
      wordListeners.forEach(fn => { try { fn(newWord.text, info); } catch (e) { /* ignore */ } });
    }

    return { open: shape[1], wide: shape[2], newSentence, newWord };
  }

  /* ------------------------------------------------------------------
     Little symbols that pop around the head (hearts, stars, "?", ...)
     ------------------------------------------------------------------ */
  const img = (src, cls) => `<img class="${ cls }" src="assets/art/${ src }.webp" alt="" draggable="false" />`;
  const FX_HTML = {
    stars: [img('hub_star', 'mfx mfx-pop p1'), img('hub_sparkles', 'mfx mfx-pop p2'), img('hub_star', 'mfx mfx-pop p3')].join(''),
    hearts: [img('word_heart', 'mfx mfx-rise p1'), img('word_heart', 'mfx mfx-rise p2'), img('word_heart', 'mfx mfx-rise p3')].join(''),
    heart: img('word_heart', 'mfx mfx-rise p1'),
    notes: '<span class="mfx mfx-rise mfx-note p1">♪</span><span class="mfx mfx-rise mfx-note p2">♫</span><span class="mfx mfx-rise mfx-note p3">♪</span>',
    quest: '<span class="mfx mfx-bubble">?</span>',
    bang: '<span class="mfx mfx-bubble is-bang">!</span>',
    dots: '<span class="mfx mfx-dots"><i></i><i></i><i></i></span>',
    zzz: '<span class="mfx mfx-rise mfx-z p1">z</span><span class="mfx mfx-rise mfx-z p2">Z</span><span class="mfx mfx-rise mfx-z p3">z</span>',
    snow: '<span class="mfx mfx-rise mfx-snow p1">❄</span><span class="mfx mfx-rise mfx-snow p2">❄</span>'
    // 'tear' and 'sweat' are drawn on the face itself so they move with the head
  };

  /* ------------------------------------------------------------------
     One actor
     ------------------------------------------------------------------ */
  let uid = 0;
  const actors = new Set();
  const STAR = 'M0 -11 L3.2 -3.8 L11 -3.2 L5 2 L6.9 9.6 L0 5.4 L-6.9 9.6 L-5 2 L-11 -3.2 L-3.2 -3.8 Z';
  const HEART = 'M0 10 C-14 0 -10.5 -10.5 -4.6 -9.6 C-1.8 -9.2 0 -6.4 0 -4.6 C0 -6.4 1.8 -9.2 4.6 -9.6 C10.5 -10.5 14 0 0 10 Z';

  function faceSvg(rig, id) {
    const r = rig.eyeR;
    const eye = (i) => {
      const [x, y] = rig.eyes[i];
      const side = i === 0 ? -1 : 1;
      const lashes = rig.lashes
        ? `<path d="M${ side * (r - 3) } -9 L${ side * (r + 5) } -13 M${ side * (r - 0.5) } -4 L${ side * (r + 7) } -6" stroke="#2A130C" stroke-width="3" stroke-linecap="round"/>` : '';
      return `
        <g transform="translate(${ x } ${ y }) rotate(${ rig.tilt })">
          <g data-p="open${ i }">
            <ellipse rx="${ r + 0.8 }" ry="${ r + 1 }" fill="#2A130C"/>
            <ellipse cx="0.3" cy="1.1" rx="${ r - 1.5 }" ry="${ r - 1.6 }" fill="#FFFDFA"/>
            <g clip-path="url(#${ id }eye)">
              <g data-p="pupil${ i }">
                <circle r="${ r * 0.76 }" fill="url(#${ id }iris)"/>
                <circle cy="-1" r="${ r * 0.46 }" fill="#1B0A05"/>
                <circle cx="4" cy="-5" r="3.2" fill="#FFF"/><circle cx="-4" cy="4.6" r="1.6" fill="#FFF" opacity="0.8"/>
              </g>
              <path data-p="star${ i }" d="${ STAR }" fill="#FACC15" stroke="#D97706" stroke-width="1.6" stroke-linejoin="round" display="none"/>
              <path data-p="heart${ i }" d="${ HEART }" fill="#F43F5E" stroke="#BE123C" stroke-width="1.4" display="none"/>
              <g data-p="lid${ i }"><rect x="-26" y="-60" width="52" height="60" fill="${ rig.skin }"/><path d="M-26 0 H26" stroke="#2A130C" stroke-width="3.4"/></g>
              <ellipse data-p="low${ i }" cy="40" rx="24" ry="20" fill="${ rig.skin }"/>
            </g>
            ${ lashes }
          </g>
          <path data-p="joy${ i }" d="M${ -r + 1 } 5 Q0 ${ -r - 3 } ${ r - 1 } 5" fill="none" stroke="${ rig.skin === '#4A4546' ? '#FFF7EC' : '#2A130C' }" stroke-width="4.6" stroke-linecap="round" opacity="0"/>
        </g>`;
    };
    const cheek = ([x, y]) => `<ellipse cx="${ x }" cy="${ y }" rx="17" ry="12" fill="#FB5A6E" filter="url(#${ id }soft)"/>`;
    const drop = (name, x, y) => `
        <g data-p="${ name }" display="none" transform="translate(${ x } ${ y })"><path class="ma-drop" d="M0 0 C4 7 7 10 7 14 A7 7 0 0 1 -7 14 C-7 10 -4 7 0 0 Z" fill="#7DD3FC" stroke="#0E74B2" stroke-width="1.4"/></g>`;
    return `
      <svg class="ma-face" viewBox="0 0 ${ SIZE } ${ SIZE }" aria-hidden="true">
        <defs>
          <radialGradient id="${ id }iris" cx="50%" cy="82%" r="80%"><stop offset="0%" stop-color="#9A5424"/><stop offset="45%" stop-color="#5A2A12"/><stop offset="100%" stop-color="#2B1109"/></radialGradient>
          <clipPath id="${ id }eye"><ellipse rx="${ r }" ry="${ r + 0.2 }"/></clipPath>
          <clipPath id="${ id }mouth"><path data-p="mouthClip"/></clipPath>
          <filter id="${ id }soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.4"/></filter>
        </defs>
        <g data-p="blush" opacity="0">${ rig.cheeks.map(cheek).join('') }</g>
        ${ eye(0) }${ eye(1) }
        <g data-p="brow0"><path d="M-8 2 Q-1 -4 8 -0.5" fill="none" stroke="${ rig.brow }" stroke-width="6.4" stroke-linecap="round"/></g>
        <g data-p="brow1"><path d="M-8 -0.5 Q1 -4 8 2" fill="none" stroke="${ rig.brow }" stroke-width="6.4" stroke-linecap="round"/></g>
        <g transform="translate(${ rig.mouth[0] } ${ rig.mouth[1] }) rotate(${ rig.tilt })">
          <path data-p="cavity" fill="#6B1220" stroke="${ rig.line }" stroke-width="2.6" stroke-linejoin="round" opacity="0"/>
          <g clip-path="url(#${ id }mouth)"><ellipse data-p="tongue" fill="#F4737F" opacity="0"/></g>
          <path data-p="lip" fill="none" stroke="${ rig.line }" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        ${ drop('tear', rig.eyes[0][0] - 4, rig.eyes[0][1] + r + 1) }
        ${ drop('sweat', rig.eyes[1][0] + 15, rig.eyes[1][1] - 44) }
      </svg>`;
  }

  const pct = ([x, y]) => `${ (x / SIZE * 100).toFixed(2) }% ${ (y / SIZE * 100).toFixed(2) }%`;
  const layer = (hostId, part) => `<img class="ma-layer" src="${ RIG_DIR }${ hostId }_${ part }.webp" alt="" draggable="false" />`;

  class MascotActor {
    constructor(root, hostId, { bust = false } = {}) {
      this.root = root;
      this.bust = bust;
      this.cur = { ...NEUTRAL, joy: 0 };
      this.goal = { ...NEUTRAL };
      this.base = 'happy';
      this.emotion = '';
      this.emotionAt = 0;
      this.pending = null;
      this.restAt = 0;
      this.lockUntil = 0; // see react()
      this.part = '';     // a feeling to act out whatever the sentence is, e.g. on the card "Sleepy"
      this.mouthOpen = 0;
      this.mouthWide = 1;
      this.beat = 0;
      this.beatDir = 1;
      this.armTalk = 0;
      this.hop = null;
      this.shakeAt = -1e9;
      this.gaze = null;
      this.saccade = [0, 0];
      this.nextSaccade = 0;
      this.nextBlink = performance.now() + 1200;
      this.blinkAt = -1e9;
      this.visible = true;
      this.bodyPhase = Math.random() * 4; // counted in cycles, so changing speed never jumps
      this.armPhase = Math.random() * 4;
      this.eyeX = 0;
      this.eyeY = 0;
      this.armCur = 0;
      this.setHost(hostId);
      actors.add(this);
      if (observer) observer.observe(root);
      wake();
    }

    setHost(hostId) {
      const id = RIGS[hostId] ? hostId : 'leo';
      if (id === this.hostId) return;
      this.hostId = id;
      this.rig = RIGS[id];
      const rig = this.rig;
      const uidStr = `ma${ ++uid }`;
      let figStyle = '';
      if (this.bust) {
        const zoom = 1.62;
        const [cx, cy] = rig.headCenter;
        figStyle = `width:${ zoom * 100 }%;height:${ zoom * 100 }%;left:${ 50 - (cx / SIZE) * zoom * 100 }%;top:${ 53 - (cy / SIZE) * zoom * 100 }%;`;
      }
      this.root.classList.add('mascot-actor');
      this.root.classList.toggle('is-bust', this.bust);
      this.root.dataset.host = id;
      this.root.innerHTML = `
        <div class="ma-crop"${ this.bust ? ` style="background:radial-gradient(circle at 40% 30%, ${ rig.bg[0] }, ${ rig.bg[1] })"` : '' }>
          ${ this.bust ? '' : '<span class="ma-shadow"></span>' }
          <div class="ma-fig" style="${ figStyle }">
            ${ rig.tailPivot ? `<div class="ma-part" data-p="tail" style="transform-origin:${ pct(rig.tailPivot) }">${ layer(id, 'tail') }</div>` : '' }
            <div class="ma-part" data-p="arm" style="transform-origin:${ pct(rig.armPivot) }">${ layer(id, 'arm') }</div>
            <div class="ma-part">${ layer(id, 'body') }</div>
            <div class="ma-part" data-p="head" style="transform-origin:${ pct(rig.headPivot) }">${ layer(id, 'head') }${ faceSvg(rig, uidStr) }</div>
          </div>
        </div>
        <div class="ma-fx" aria-hidden="true"></div>`;
      this.el = { fig: this.root.querySelector('.ma-fig'), shadow: this.root.querySelector('.ma-shadow'), fx: this.root.querySelector('.ma-fx') };
      this.root.querySelectorAll('[data-p]').forEach(n => { this.el[n.dataset.p] = n; });
      this.drawnFx = '';
      this.applyEmotion(this.emotion || this.base, performance.now(), true);
    }

    /** Expression to rest on whenever nobody is talking. */
    setBase(name) {
      this.base = EMOTIONS[name] ? name : (MOOD_TO_EMOTION[name] || 'happy');
      if (!speech.active) this.applyEmotion(this.base, performance.now());
      wake();
    }

    /** Speech is over: keep the last feeling for a moment, then relax to the resting one. */
    settle() {
      this.pending = null;
      this.armTalk = 0;
      this.restAt = Math.max(performance.now() + 350, this.emotionAt + 1300, this.lockUntil);
    }

    /** Show a feeling at once and keep it for `ms`, whatever is being said. */
    react(name, ms = 1800) {
      const now = performance.now();
      this.applyEmotion(name, now, true);
      this.pending = null;
      this.lockUntil = now + ms;
      this.restAt = this.lockUntil;
      wake();
    }

    lookAt(clientX, clientY, ms = 1400) {
      this.gaze = { x: clientX, y: clientY, until: performance.now() + ms };
      wake();
    }

    applyEmotion(name, now, force = false) {
      const key = EMOTIONS[name] ? name : 'happy';
      if (key === this.emotion && !force) return;
      const e = EMOTIONS[key];
      this.restAt = 0;
      this.emotion = key;
      this.emotionAt = now;
      this.goal = { ...NEUTRAL, ...e };
      this.root.dataset.emotion = key;
      if (e.hop && !isCalm()) this.hop = { at: now, height: e.hop, times: key === 'celebrate' ? 3 : 1 };
      if (e.shake) this.shakeAt = now;
      const fx = e.fx || '';
      if (this.drawnFx !== fx) {
        this.drawnFx = fx;
        this.el.fx.innerHTML = FX_HTML[fx] || '';
        ['tear', 'sweat'].forEach(name => this.el[name].setAttribute('display', fx === name ? 'inline' : 'none'));
      }
      const shape = e.eye || '';
      [0, 1].forEach(i => {
        this.el[`star${ i }`].setAttribute('display', shape === 'star' ? 'inline' : 'none');
        this.el[`heart${ i }`].setAttribute('display', shape === 'heart' ? 'inline' : 'none');
        this.el[`pupil${ i }`].setAttribute('display', shape ? 'none' : 'inline');
      });
    }

    frame(now, dt, said) {
      const calm = isCalm();
      const c = this.cur;

      if (said) {
        if (said.newSentence) this.pending = this.part || said.newSentence.emotion;
        if (said.newWord) {
          this.beat = Math.min(1, 0.45 + said.newWord.text.length * 0.07);
          this.beatDir = -this.beatDir;
          if (said.newWord.text.length > 3) this.armTalk = Math.random() * 14 - 2;
        }
      }
      // Hold each feeling long enough to be read, even for one-word sentences like "Yay!"
      if (this.pending && now > this.lockUntil && now - this.emotionAt > (this.goal.hold || 620)) {
        this.applyEmotion(this.pending, now);
        this.pending = null;
      }

      if (this.restAt && now > this.restAt) {
        this.restAt = 0;
        if (!speech.active) this.applyEmotion(this.base, now);
      }

      const g = this.goal;
      const ease = 1 - Math.exp(-dt * 11);
      for (const k in NEUTRAL) c[k] += (g[k] - c[k]) * ease;
      this.beat *= Math.exp(-dt * 7);
      this.bodyPhase += dt * c.bf;
      this.armPhase += dt * c.af;

      // Mouth: lip-sync wins while talking, otherwise the resting shape of the expression
      const talkOpen = said ? said.open * (0.72 + Math.min(0.28, c.op * 0.5)) : c.op;
      const talkWide = said ? said.wide : 1;
      const mouthEase = 1 - Math.exp(-dt * 26);
      this.mouthOpen += (talkOpen - this.mouthOpen) * mouthEase;
      this.mouthWide += (talkWide - this.mouthWide) * mouthEase;

      // Blink & tiny natural eye movements
      if (now > this.nextBlink) {
        this.blinkAt = now;
        this.nextBlink = now + (Math.random() < 0.2 ? 260 : 2200 + Math.random() * 2800);
      }
      const blinkT = (now - this.blinkAt) / 150;
      const blink = blinkT >= 0 && blinkT <= 1 ? Math.sin(blinkT * Math.PI) : 0;
      if (now > this.nextSaccade) {
        this.saccade = [(Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.25];
        this.nextSaccade = now + 900 + Math.random() * 1700;
      }
      let lookX = c.lx + this.saccade[0];
      let lookY = c.ly + this.saccade[1];
      if (this.gaze) {
        if (now > this.gaze.until) this.gaze = null;
        else {
          const box = this.root.getBoundingClientRect();
          const dx = this.gaze.x - (box.left + box.width * 0.5);
          const dy = this.gaze.y - (box.top + box.height * 0.35);
          const len = Math.hypot(dx, dy) || 1;
          const pull = Math.min(1, len / 90);
          lookX = (dx / len) * pull;
          lookY = (dy / len) * pull;
        }
      }
      this.eyeX += (lookX - this.eyeX) * (1 - Math.exp(-dt * 16));
      this.eyeY += (lookY - this.eyeY) * (1 - Math.exp(-dt * 16));

      this.drawFace(c, blink);
      this.drawBody(c, g, now, calm);
    }

    drawFace(c, blink) {
      const el = this.el;
      const rig = this.rig;
      const joy = Math.max(0, Math.min(1, c.joy));
      const openY = Math.max(0.04, (1 - blink * 0.94) * (1 - joy)) * c.es;
      [0, 1].forEach(i => {
        el[`open${ i }`].setAttribute('transform', `scale(${ c.es.toFixed(3) } ${ openY.toFixed(3) })`);
        el[`open${ i }`].setAttribute('opacity', joy > 0.7 ? '0' : '1');
        el[`joy${ i }`].setAttribute('opacity', joy > 0.7 ? '1' : '0');
        el[`pupil${ i }`].setAttribute('transform', `translate(${ (this.eyeX * 4.2).toFixed(2) } ${ (this.eyeY * 3.8 + 0.8).toFixed(2) }) scale(${ c.ps.toFixed(3) })`);
        const slant = (i === 0 ? -1 : 1) * c.bt * 0.7;
        el[`lid${ i }`].setAttribute('transform', `translate(0 ${ (-rig.eyeR - 3 + c.lid * rig.eyeR * 2).toFixed(2) }) rotate(${ slant.toFixed(1) })`);
        el[`low${ i }`].setAttribute('cy', (rig.eyeR + 21 - c.low * 22).toFixed(1));
        const [bx, by, br] = rig.brows[i];
        const lift = c.by + (i === 0 ? c.bl : c.br);
        const tilt = br + (i === 0 ? -1 : 1) * c.bt;
        el[`brow${ i }`].setAttribute('transform', `translate(${ bx } ${ (by + lift).toFixed(2) }) rotate(${ tilt.toFixed(1) })`);
      });
      el.blush.setAttribute('opacity', (c.bh * 0.6).toFixed(2));

      // Mouth: two soft arcs under the nose; the jaw drops below them when open
      const open = Math.max(0, this.mouthOpen);
      const width = rig.mouthW * Math.max(0.36, c.wd * this.mouthWide);
      const round = Math.max(0, Math.min(1, (c.wd * this.mouthWide - 0.42) / 0.5));
      const smile = c.sm * (0.35 + 0.65 * round);
      const lift = smile > 0 ? smile * 9 : smile * 7;
      const dip = smile > 0 ? smile * 13 : smile * 9;
      const w = width.toFixed(1);
      const cy = (-lift).toFixed(1);
      const arcs = `M-${ w } ${ cy } Q-${ (width * 0.45).toFixed(1) } ${ dip.toFixed(1) } 0 0 Q${ (width * 0.45).toFixed(1) } ${ dip.toFixed(1) } ${ w } ${ cy }`;
      const bottom = Math.max(0, dip * 0.4) + open * 25;
      const jaw = (bottom + lift * 0.25) / 0.75;
      const jawW = (width * (0.62 + 0.3 * round)).toFixed(1);
      const cavity = `${ arcs } C${ jawW } ${ jaw.toFixed(1) } -${ jawW } ${ jaw.toFixed(1) } -${ w } ${ cy } Z`;
      const shown = Math.min(1, Math.max(0, open - 0.04) * 14).toFixed(2);
      el.lip.setAttribute('d', `M0 -${ rig.noseGap } L0 0 ${ arcs }`);
      el.cavity.setAttribute('d', cavity);
      el.cavity.setAttribute('opacity', shown);
      el.mouthClip.setAttribute('d', cavity);
      el.tongue.setAttribute('cy', (bottom - 1).toFixed(1));
      el.tongue.setAttribute('rx', (width * 0.52).toFixed(1));
      el.tongue.setAttribute('ry', (3 + open * 8).toFixed(1));
      el.tongue.setAttribute('opacity', shown);
    }

    drawBody(c, g, now, calm) {
      const el = this.el;
      if (calm) {
        el.head.style.transform = `rotate(${ (c.hr * 0.5).toFixed(2) }deg)`;
        return;
      }
      const half = Math.sin(this.bodyPhase * Math.PI);
      const wave = Math.sin(this.bodyPhase * Math.PI * 2);
      let y = -Math.abs(half) * c.bob * 100;
      let squash = wave * c.bob * 0.55;
      if (this.hop) {
        const p = (now - this.hop.at) / 430;
        if (p >= this.hop.times) this.hop = null;
        else {
          const arc = Math.sin((p % 1) * Math.PI);
          const fade = 1 - Math.floor(p) * 0.28;
          y -= arc * 9 * this.hop.height * fade;
          squash += (arc > 0.35 ? 0.045 : -0.07) * this.hop.height * fade;
        }
      }
      if (this.bust) y *= 0.45;
      const shiver = g.tremble ? Math.sin(now / 21) * 0.5 * g.tremble : 0;
      const sway = half * c.sw;
      el.fig.style.transform = `translate(${ shiver.toFixed(2) }%, ${ y.toFixed(2) }%) rotate(${ (sway * 0.5).toFixed(2) }deg) scale(${ (1 - squash * 0.7).toFixed(4) }, ${ (1 + squash).toFixed(4) })`;
      if (el.shadow) el.shadow.style.transform = `translateX(-50%) scale(${ Math.max(0.55, 1 + y / 22).toFixed(3) })`;

      const shakeT = (now - this.shakeAt) / 1000;
      const shake = shakeT < 1 ? Math.sin(shakeT * Math.PI * 5) * 6 * (1 - shakeT) : 0;
      const headRot = Math.max(-11, Math.min(11, c.hr + shake + sway * 0.8 + this.beat * this.beatDir * 3 + Math.sin(now / 900) * 0.9));
      const headY = c.hy * 0.25 + this.beat * 0.9 - wave * 0.25;
      el.head.style.transform = `translateY(${ headY.toFixed(2) }%) rotate(${ headRot.toFixed(2) }deg)`;

      this.armCur += (this.armTalk - this.armCur) * 0.12;
      const armRot = Math.max(-6, Math.min(32, c.ar + Math.sin(this.armPhase * Math.PI * 2) * c.aw + this.armCur));
      el.arm.style.transform = `rotate(${ armRot.toFixed(2) }deg)`;
      if (el.tail) el.tail.style.transform = `rotate(${ (Math.sin(this.armPhase * Math.PI) * (3 + c.bob * 180)).toFixed(2) }deg)`;
    }

    destroy() { forget(this); }
  }

  /* ------------------------------------------------------------------
     Shared animation loop (sleeps when no actor is on screen)
     ------------------------------------------------------------------ */
  const observer = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(entries => {
      entries.forEach(en => {
        const actor = en.target.__mascotActor;
        if (actor) actor.visible = en.isIntersecting;
      });
      wake();
    })
    : null;

  let rafId = 0;
  let lastFrame = 0;

  function forget(actor) {
    actors.delete(actor);
    if (observer) observer.unobserve(actor.root);
  }

  function tick(now) {
    rafId = 0;
    const dt = Math.min(0.06, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    const said = advanceSpeech(now);
    let anyVisible = false;
    actors.forEach(actor => {
      if (!actor.root.isConnected) { forget(actor); return; }
      if (!actor.visible) return;
      anyVisible = true;
      actor.frame(now, dt, said);
    });
    if (anyVisible) rafId = requestAnimationFrame(tick);
  }

  function wake() {
    if (rafId || actors.size === 0) return;
    lastFrame = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------
     Public API
     ------------------------------------------------------------------ */
  /** Put (or reuse) an actor inside `root`. Returns the actor, or null if `root` is missing. */
  window.mountMascotActor = function (root, hostId = 'leo', { bust = false, mood = '' } = {}) {
    if (!root) return null;
    let actor = root.__mascotActor;
    if (actor && actors.has(actor)) {
      actor.setHost(hostId);
    } else {
      actor = new MascotActor(root, hostId, { bust });
      root.__mascotActor = actor;
    }
    if (mood) actor.setBase(mood);
    return actor;
  };

  /**
   * Let a character drawn elsewhere (storybook.js) share this loop and its speech timing.
   * It needs: root, visible, lockUntil, part, applyEmotion(), settle() and frame(now, dt, said).
   */
  window.addMascotActor = function (actor) {
    actor.root.__mascotActor = actor;
    actors.add(actor);
    if (observer) observer.observe(actor.root);
    wake();
  };

  /** Call `fn(word, { index, line, ms })` as each English word is spoken; `ms` is how long it lasts. */
  window.onMascotWord = function (fn) {
    wordListeners.add(fn);
    return () => wordListeners.delete(fn);
  };
})();
