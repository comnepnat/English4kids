/**
 * English4Kids — Unified Pronunciation Coach v2 (speech-coach.js)
 * ----------------------------------------------------------------
 * Single shared engine for kid-friendly English speaking & scoring across:
 *   - Flashcards (word & sentence), Montessori Period 3 Recall
 *   - Storybooks (read-back karaoke scoring)
 *   - Scavenger Hunt (offline & Gemini Vision camera)
 *   - Phonics (letter spotlight & CVC blending)
 *   - Leo's Daily Quest & CEFR Milestone Exams
 *
 * Key upgrades:
 *   1. Real-time interim transcription + safe manual Finish (never drops mobile interim results)
 *   2. Best-candidate selection fix (keeps highest-confidence ASR alternative on ties)
 *   3. Homophone-aware, contraction-expanded, plural/past-forgiving kid scorer (0-100%, 1-3 stars)
 *   4. Word-by-word color feedback chips (tap any word to hear it slowly)
 *   5. Live 5-bar VU meter + MediaRecorder self-playback ("Nghe giọng bé") on computers. On Android the
 *      recogniser hears only silence while the page itself records, so there it has the microphone for itself;
 *      any other device that shows the same conflict is remembered (SINGLE_MIC_KEY)
 *   6. Optional Gemini Audio phoneme coaching when API key is configured
 */
(function () {
  'use strict';

  const VOICE_PREFS_KEY = 'english4kids_voice_prefs_v1';
  const TALK_PREFS_KEY = 'e4k_talk_prefs_v1';
  const DEFAULT_GEMINI_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash',
    'gemini-3.8-flash',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash'
  ];

  const NUM_WORD_ALIASES = {
    '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five',
    '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten',
    '11': 'eleven', '12': 'twelve', '13': 'thirteen', '14': 'fourteen', '15': 'fifteen',
    '16': 'sixteen', '17': 'seventeen', '18': 'eighteen', '19': 'nineteen', '20': 'twenty',
    '30': 'thirty', '40': 'forty', '50': 'fifty', '60': 'sixty', '70': 'seventy',
    '80': 'eighty', '90': 'ninety', '100': 'one hundred',
    '1st': 'first', '2nd': 'second', '3rd': 'third'
  };

  const HOMOPHONE_GROUPS = [
    ['two', 'to', 'too'],
    ['for', 'four', 'fore'],
    ['one', 'won'],
    ['eight', 'ate'],
    ['sea', 'see'],
    ['sun', 'son'],
    ['red', 'read'],
    ['blue', 'blew'],
    ['flower', 'flour'],
    ['bear', 'bare'],
    ['know', 'no'],
    ['write', 'right'],
    ['night', 'knight'],
    ['eye', 'i'],
    ['bee', 'be'],
    ['ant', 'aunt'],
    ['pear', 'pair'],
    ['tail', 'tale'],
    ['hair', 'hare'],
    ['deer', 'dear'],
    ['meat', 'meet'],
    ['week', 'weak'],
    ['hour', 'our'],
    ['buy', 'by', 'bye'],
    ['wear', 'where'],
    ['hear', 'here'],
    ['there', 'their'],
    ['new', 'knew'],
    ['peace', 'piece'],
    ['sail', 'sale'],
    ['wood', 'would'],
    ['mail', 'male'],
    ['plain', 'plane'],
    ['rain', 'reign'],
    ['road', 'rode'],
    ['toe', 'tow'],
    ['whole', 'hole'],
    ['hi', 'high'],
    ['flu', 'flew']
  ];

  const HOMOPHONE_MAP = Object.create(null);
  HOMOPHONE_GROUPS.forEach((group, idx) => {
    group.forEach(w => {
      if (!HOMOPHONE_MAP[w]) HOMOPHONE_MAP[w] = [];
      HOMOPHONE_MAP[w].push(idx);
    });
  });

  // Track recent object URLs so we revoke old blobs cleanly without cutting off active playback
  const recentObjectUrls = [];
  const MAX_OBJECT_URLS = 4;

  // Android gives the microphone to one listener at a time and sends silence to the other, without any error:
  // recording next to the recogniser made it answer "no-speech" however loud the child was.
  const SINGLE_MIC_KEY = 'e4k_single_mic_v1';
  let concurrentStreamUnsupported = isAndroid() || safeStorageGet(SINGLE_MIC_KEY) === '1';
  let listeningBox = null; // { container, payload, handlers } of the box that says what the microphone is doing
  let sessionSeq = 0;
  let activeSession = null;
  let activePlaybackAudio = null;

  /* ==========================================================================
     1. HELPERS & CAPABILITY DETECTION
     ========================================================================== */
  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function safeStorageGet(key) {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return null;
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function isAndroid() {
    if (typeof navigator === 'undefined') return false;
    const ua = String(navigator.userAgent || '');
    // Android tablets often ask for desktop pages and then call themselves Linux
    return /Android/i.test(ua) || (/Linux/i.test(ua) && !/CrOS/.test(ua) && navigator.maxTouchPoints > 1);
  }

  /** From now on the recogniser gets the microphone for itself on this device. */
  function useSingleMic() {
    concurrentStreamUnsupported = true;
    try { localStorage.setItem(SINGLE_MIC_KEY, '1'); } catch { /* ignore */ }
  }

  function getRecognitionLang() {
    try {
      const raw = safeStorageGet(VOICE_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && String(parsed.accent || '').toLowerCase() === 'en-gb') {
          return 'en-GB';
        }
      }
    } catch { /* ignore */ }
    return 'en-US';
  }

  function getRecognitionCtor() {
    if (typeof window === 'undefined') return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function isRecognitionSupported() {
    return Boolean(getRecognitionCtor());
  }

  function isRecordingSupported() {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
    return Boolean(
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function' &&
      typeof window.MediaRecorder === 'function'
    );
  }

  function getGeminiConfig() {
    try {
      if (typeof window !== 'undefined' && typeof window.getTalkGeminiConfig === 'function') {
        const cfg = window.getTalkGeminiConfig();
        if (cfg && typeof cfg === 'object') {
          return {
            apiKey: String(cfg.apiKey || '').trim(),
            model: cfg.model || DEFAULT_GEMINI_MODELS[0],
            discoveredModels: Array.isArray(cfg.discoveredModels) ? cfg.discoveredModels : [],
            fallbackModels: Array.isArray(cfg.fallbackModels) ? cfg.fallbackModels : DEFAULT_GEMINI_MODELS
          };
        }
      }
    } catch { /* ignore */ }
    try {
      const raw = safeStorageGet(TALK_PREFS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        apiKey: String(parsed.geminiKey || '').trim(),
        model: parsed.geminiModel || DEFAULT_GEMINI_MODELS[0],
        discoveredModels: [],
        fallbackModels: DEFAULT_GEMINI_MODELS
      };
    } catch {
      return {
        apiKey: '',
        model: DEFAULT_GEMINI_MODELS[0],
        discoveredModels: [],
        fallbackModels: DEFAULT_GEMINI_MODELS
      };
    }
  }

  function trackObjectUrl(url) {
    if (!url) return;
    recentObjectUrls.push(url);
    while (recentObjectUrls.length > MAX_OBJECT_URLS) {
      const old = recentObjectUrls.shift();
      try {
        if (old && typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(old);
      } catch { /* ignore */ }
    }
  }

  function stopPlaybackAudio() {
    if (activePlaybackAudio) {
      try {
        activePlaybackAudio.pause();
        activePlaybackAudio.currentTime = 0;
      } catch { /* ignore */ }
      activePlaybackAudio = null;
    }
  }

  /* ==========================================================================
     2. NORMALIZATION & HOMOPHONE-AWARE PRONUNCIATION SCORING
     ========================================================================== */
  function expandContractions(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[’`]/g, "'")
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\bdon't\b/g, 'do not')
      .replace(/\bdoesn't\b/g, 'does not')
      .replace(/\bdidn't\b/g, 'did not')
      .replace(/\bcan't\b/g, 'cannot')
      .replace(/\bwon't\b/g, 'will not')
      .replace(/\bisn't\b/g, 'is not')
      .replace(/\baren't\b/g, 'are not')
      .replace(/\bwasn't\b/g, 'was not')
      .replace(/\bweren't\b/g, 'were not')
      .replace(/\bit's\b/g, 'it is')
      .replace(/\bhe's\b/g, 'he is')
      .replace(/\bshe's\b/g, 'she is')
      .replace(/\bthat's\b/g, 'that is')
      .replace(/\bwhat's\b/g, 'what is')
      .replace(/\blet's\b/g, 'let us')
      .replace(/\bwe're\b/g, 'we are')
      .replace(/\bthey're\b/g, 'they are')
      .replace(/\byou're\b/g, 'you are')
      .replace(/\bi'll\b/g, 'i will')
      .replace(/\bi've\b/g, 'i have')
      .replace(/[']s\b/g, ' is')
      .replace(/n't\b/g, ' not')
      .replace(/[']re\b/g, ' are')
      .replace(/[']m\b/g, ' am')
      .replace(/[']ll\b/g, ' will')
      .replace(/[']ve\b/g, ' have');
  }

  function normalizeForCompare(str) {
    let s = expandContractions(str)
      .replace(/[-/–—]/g, ' ')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!s) return '';
    s = s.split(' ').map(tok => NUM_WORD_ALIASES[tok] || tok).join(' ');
    return s.replace(/\s+/g, ' ').trim();
  }

  function extractDisplayTokens(str) {
    const out = [];
    const re = /[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g;
    let m;
    const text = String(str || '');
    while ((m = re.exec(text)) !== null) {
      out.push(m[0]);
    }
    return out;
  }

  function editDistance(a, b) {
    const m = a.length;
    const n = b.length;
    if (!m) return n;
    if (!n) return m;
    const prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i += 1) {
      let corner = prev[0];
      prev[0] = i;
      for (let j = 1; j <= n; j += 1) {
        const temp = prev[j];
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, corner + cost);
        corner = temp;
      }
    }
    return prev[n];
  }

  function areHomophones(a, b) {
    if (!a || !b) return false;
    const ga = HOMOPHONE_MAP[a];
    const gb = HOMOPHONE_MAP[b];
    if (!ga || !gb) return false;
    for (let i = 0; i < ga.length; i += 1) {
      if (gb.includes(ga[i])) return true;
    }
    return false;
  }

  function matchSingleToken(tw, hw, isMultiWord) {
    if (!tw || !hw) return { sim: 0, status: 'miss' };
    if (tw === hw || areHomophones(tw, hw)) {
      return { sim: 1.0, status: 'exact' };
    }
    // Kid plural / 3rd-person / past-tense forgiveness for words >= 4 letters
    if (tw.length >= 4 && hw.length >= 3) {
      if (
        `${ tw }s` === hw || `${ hw }s` === tw ||
        `${ tw }es` === hw || `${ hw }es` === tw ||
        `${ tw }ed` === hw || `${ hw }ed` === tw ||
        `${ tw }d` === hw || `${ hw }d` === tw
      ) {
        return { sim: 0.92, status: 'exact' };
      }
    }
    const maxLen = Math.max(tw.length, hw.length);
    const dist = editDistance(tw, hw);
    const sim = maxLen > 0 ? 1 - dist / maxLen : 0;
    const exactThreshold = isMultiWord ? 0.78 : 0.80;
    if (sim >= exactThreshold || (tw.length >= 4 && hw.length >= 4 && dist <= 1)) {
      return { sim: Math.max(sim, 0.84), status: 'exact' };
    }
    if (sim >= 0.55 && (!isMultiWord || maxLen >= 4)) {
      return { sim, status: 'close' };
    }
    if (isMultiWord && tw.length >= 3 && hw.length >= 2 && typeof window !== 'undefined' && window.WordSounds) {
      const sound = window.WordSounds.compare(tw, hw);
      if (sound && sound.sim >= 1) return { sim: 1, status: 'exact' };
      if (sound && sound.sim >= 0.68) return { sim: sound.sim, status: 'close' };
    }
    return { sim, status: 'miss' };
  }

  let lessonsOfWord = null;
  /** Another card of the same lesson is another word however alike it sounds: the child has that picture too. */
  function isSiblingCard(target, heard) {
    if (typeof TOPICS_DATA === 'undefined') return false;
    if (!lessonsOfWord) {
      lessonsOfWord = new Map();
      TOPICS_DATA.forEach(topic => topic.cards.forEach(card => {
        const word = normalizeForCompare(card.en);
        lessonsOfWord.set(word, (lessonsOfWord.get(word) || []).concat(topic.id));
      }));
    }
    const lessons = lessonsOfWord.get(heard);
    return Boolean(lessons && (lessonsOfWord.get(target) || []).some(id => lessons.includes(id)));
  }

  /**
   * One word, judged by its sounds (word-sounds.js). null = not all the words are known, then the spelling decides.
   * Alike is worth two stars at most; three are for the word itself.
   */
  function scoreBySound(target, spoken, heardRaw) {
    const Sounds = typeof window !== 'undefined' ? window.WordSounds : null;
    if (!Sounds || !Sounds.soundsOf(target)) return null;
    // The recogniser hides words it finds rude ("s***"), which a child's "sheet" may well turn into
    const hidden = /(?:^|\s)([a-z])(\*{2,})/i.exec(heardRaw);
    if (hidden && hidden[1].toLowerCase() === target[0] && Math.abs(hidden[0].trim().length - target.length) <= 1) {
      return { sim: 0.7, slip: null };
    }
    if (spoken.some(word => !Sounds.soundsOf(word))) return null;
    let best = { sim: 0, slip: null };
    const offer = found => { if (found && found.sim > best.sim) best = found; };
    spoken.forEach(word => {
      if (target.length >= 4 && (`${ word }s` === target || `${ target }s` === word)) { offer({ sim: 0.92, slip: null }); return; }
      const found = Sounds.compare(target, word);
      if (found.sim >= 1) offer(found);
      else offer({ sim: Math.min(found.sim, isSiblingCard(target, word) ? 0.5 : 0.79), slip: isSiblingCard(target, word) ? null : found.slip });
    });
    if (spoken.length > 1 && spoken.length < 5) {
      const joined = Sounds.compareJoined(target, spoken);
      offer(joined && { sim: Math.min(joined.sim, 0.79), slip: joined.slip });
    }
    return best;
  }

  function buildWordEval(displayToken, normTargetWords, spokenPool, spokenJoined, isMultiWord) {
    // Support contractions expanded to multiple normalized tokens (e.g. "it's" -> ["it", "is"])
    if (!normTargetWords.length) {
      return { word: displayToken, norm: '', sim: 1, status: 'exact' };
    }
    let totalSim = 0;
    let exactCount = 0;
    let closeCount = 0;
    const flatDisp = normTargetWords.join('');

    for (let k = 0; k < normTargetWords.length; k += 1) {
      const tw = normTargetWords[k];
      let best = { sim: 0, status: 'miss' };
      for (let i = 0; i < spokenPool.length; i += 1) {
        const res = matchSingleToken(tw, spokenPool[i], isMultiWord);
        if (res.sim > best.sim) best = res;
        if (best.sim === 1.0) break;
      }
      if (best.status === 'miss' && flatDisp.length >= 4 && spokenJoined.includes(flatDisp)) {
        best = { sim: 1.0, status: 'exact' };
      }
      totalSim += best.sim;
      if (best.status === 'exact') exactCount += 1;
      else if (best.status === 'close') closeCount += 1;
    }

    const avgSim = totalSim / normTargetWords.length;
    const status = exactCount === normTargetWords.length
      ? 'exact'
      : (exactCount + closeCount > 0 && avgSim >= 0.55) ? 'close' : 'miss';

    return {
      word: displayToken,
      norm: normTargetWords.join(' '),
      sim: avgSim,
      status
    };
  }

  function scoreOneCandidate(targetRaw, displayTokens, targetNorm, candidateText) {
    const heardClean = String(candidateText || '').trim();
    const heardNorm = normalizeForCompare(heardClean);
    if (!targetNorm || !heardNorm) {
      return {
        score: 0,
        heard: heardClean,
        words: displayTokens.map(w => ({ word: w, norm: normalizeForCompare(w), sim: 0, status: 'miss' })),
        hits: 0,
        total: displayTokens.length
      };
    }

    const rawSpokenWords = expandContractions(heardClean)
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .map(s => s.replace(/^'+|'+$/g, ''))
      .filter(Boolean);
    const normSpokenWords = heardNorm.split(' ').filter(Boolean);
    const spokenPool = [...new Set([...normSpokenWords, ...rawSpokenWords])];
    const spokenJoined = normSpokenWords.join('');
    const targetJoined = targetNorm.replace(/\s+/g, '');
    const isMultiWord = displayTokens.length > 1 || targetNorm.includes(' ');

    // Exact whole-phrase or compound match (e.g. "ice cream" === "icecream")
    const isExactWhole = (
      heardNorm === targetNorm ||
      (targetJoined.length >= 4 && spokenJoined === targetJoined) ||
      (!isMultiWord && areHomophones(targetNorm, heardNorm))
    );

    if (isExactWhole) {
      return {
        score: 1.0,
        heard: heardClean,
        words: displayTokens.map(w => ({ word: w, norm: normalizeForCompare(w), sim: 1.0, status: 'exact' })),
        hits: displayTokens.length,
        total: displayTokens.length
      };
    }

    // Whole phrase contained inside a slightly longer utterance (single/short targets)
    const paddedTarget = ` ${ targetNorm } `;
    const paddedHeard = ` ${ heardNorm } `;
    if (paddedHeard.includes(paddedTarget)) {
      return {
        score: 1.0,
        heard: heardClean,
        words: displayTokens.map(w => ({ word: w, norm: normalizeForCompare(w), sim: 1.0, status: 'exact' })),
        hits: displayTokens.length,
        total: displayTokens.length
      };
    }

    const sound = isMultiWord ? null : scoreBySound(targetNorm, normSpokenWords, heardClean);
    if (sound) {
      const status = sound.sim >= 0.9 ? 'exact' : sound.sim >= 0.55 ? 'close' : 'miss';
      return {
        score: sound.sim,
        // "wail" for "Whale" was said well: showing the other spelling would only puzzle
        heard: sound.sim >= 1 ? displayTokens[0] : heardClean.replace(/\S*\*\S*/g, '…'),
        words: [{ word: displayTokens[0], norm: targetNorm, sim: sound.sim, status }],
        hits: status === 'exact' ? 1 : 0,
        total: 1,
        tipVi: sound.sim >= 0.45 && sound.sim < 0.9 ? window.WordSounds.tipFor(sound.slip) : ''
      };
    }

    const words = displayTokens.map(disp => {
      const nWords = normalizeForCompare(disp).split(' ').filter(Boolean);
      return buildWordEval(disp, nWords, spokenPool, spokenJoined, isMultiWord);
    });

    if (!isMultiWord && words.length === 1) {
      const w0 = words[0];
      // Also compare joined compound (e.g. "cupcake" vs "cup cake")
      let bestSim = w0.sim;
      if (targetJoined.length >= 4 && spokenJoined.length >= 3) {
        const compDist = editDistance(targetJoined, spokenJoined);
        const compSim = 1 - compDist / Math.max(targetJoined.length, spokenJoined.length);
        if (compSim > bestSim) {
          bestSim = compSim;
          w0.sim = compSim;
          w0.status = compSim >= 0.80 ? 'exact' : compSim >= 0.55 ? 'close' : 'miss';
        }
      }
      return {
        score: Math.max(0, Math.min(1, bestSim)),
        heard: heardClean,
        words,
        hits: w0.status === 'exact' ? 1 : 0,
        total: 1
      };
    }

    let credit = 0;
    let hits = 0;
    words.forEach(w => {
      if (w.status === 'exact') {
        credit += 1;
        hits += 1;
      } else if (w.status === 'close') {
        credit += 0.55;
      }
    });
    const score = words.length > 0 ? credit / words.length : 0;
    return {
      score: Math.max(0, Math.min(1, score)),
      heard: heardClean,
      words,
      hits,
      total: words.length
    };
  }

  function evaluatePronunciation(targetRaw, transcriptOrAlts, opts = {}) {
    const passThreshold = typeof opts.passThreshold === 'number' ? opts.passThreshold : 55;
    const displayTokens = extractDisplayTokens(targetRaw);
    const targetNorm = normalizeForCompare(targetRaw);

    const rawList = Array.isArray(transcriptOrAlts) ? transcriptOrAlts : [transcriptOrAlts];
    const candidates = [];
    const seen = new Set();
    rawList.forEach(item => {
      const txt = String(item == null ? '' : item).trim();
      if (!txt) return;
      const key = txt.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      candidates.push(txt);
    });

    if (!candidates.length) {
      return {
        score: 0,
        pct: 0,
        stars: 0,
        passed: false,
        tier: 'try',
        heard: '',
        words: displayTokens.map(w => ({ word: w, norm: normalizeForCompare(w), sim: 0, status: 'miss' })),
        hits: 0,
        total: displayTokens.length,
        praiseVi: 'Chưa nghe thấy tiếng của bé — bé bấm Micro và đọc to hơn chút nhé!'
      };
    }

    // FIX: Strictly use `>` (not `>=`) so ties preserve candidates[0] (highest ASR confidence)
    let best = null;
    for (let i = 0; i < candidates.length; i += 1) {
      const res = scoreOneCandidate(targetRaw, displayTokens, targetNorm, candidates[i]);
      if (!best || res.score > best.score) {
        best = res;
      }
      if (best.score >= 1.0) break;
    }

    const pct = Math.round(best.score * 100);
    const stars = pct >= 80 ? 3 : pct >= 55 ? 2 : 1;
    const passed = pct >= passThreshold;
    const tier = stars === 3 ? 'great' : stars === 2 ? 'good' : 'try';

    let praiseVi = 'Cố lên bé ơi! Chạm vào từ màu đỏ để nghe lại rồi đọc thử nhé!';
    if (stars === 3) {
      praiseVi = pct >= 95
        ? 'Xuất sắc! Bé phát âm cực chuẩn như người bản xứ!'
        : 'Tuyệt vời! Bé đọc rất rõ ràng và tự nhiên!';
    } else if (stars === 2) {
      praiseVi = 'Giỏi lắm! Bé gần chuẩn rồi — chạm vào từ vàng/đỏ để nghe rõ hơn nhé!';
    }

    return {
      score: best.score,
      pct,
      stars,
      passed,
      tier,
      heard: best.heard,
      words: best.words,
      hits: best.hits,
      total: best.total,
      tipVi: best.tipVi || '',
      praiseVi
    };
  }

  /* ==========================================================================
     3. UNIFIED MIC SESSION (LIVE VU METER + MEDIARECORDER + SAFE STOP)
     ========================================================================== */
  function isActive(id) {
    if (!activeSession) return false;
    return id ? activeSession.id === id : true;
  }

  function cleanupMediaPipeline(sess) {
    if (!sess) return;
    if (sess.meterRafId) {
      try { cancelAnimationFrame(sess.meterRafId); } catch { /* ignore */ }
      sess.meterRafId = null;
    }
    if (sess.audioCtx) {
      try { sess.audioCtx.close(); } catch { /* ignore */ }
      sess.audioCtx = null;
    }
    sess.analyser = null;
    if (sess.stream) {
      try {
        sess.stream.getTracks().forEach(t => {
          try { t.stop(); } catch { /* ignore */ }
        });
      } catch { /* ignore */ }
      sess.stream = null;
    }
  }

  function stopMediaRecorderAndCollect(sess) {
    return new Promise(resolve => {
      if (!sess || !sess.recorder || sess.recorder.state === 'inactive') {
        cleanupMediaPipeline(sess);
        resolve(sess && sess.collectedMedia ? sess.collectedMedia : null);
        return;
      }

      let done = false;
      const finish = (media) => {
        if (done) return;
        done = true;
        cleanupMediaPipeline(sess);
        sess.collectedMedia = media;
        resolve(media);
      };

      const guard = setTimeout(() => {
        if (sess.audioChunks && sess.audioChunks.length) {
          try {
            const mime = sess.recorderMime || 'audio/webm';
            const blob = new Blob(sess.audioChunks, { type: mime });
            const url = URL.createObjectURL(blob);
            trackObjectUrl(url);
            finish({ audioBlob: blob, audioUrl: url, mimeType: mime });
            return;
          } catch { /* ignore */ }
        }
        finish(null);
      }, 360);

      try {
        sess.recorder.onstop = () => {
          clearTimeout(guard);
          if (sess.audioChunks && sess.audioChunks.length) {
            try {
              const mime = sess.recorderMime || sess.recorder.mimeType || 'audio/webm';
              const blob = new Blob(sess.audioChunks, { type: mime });
              if (blob.size > 0) {
                const url = URL.createObjectURL(blob);
                trackObjectUrl(url);
                finish({ audioBlob: blob, audioUrl: url, mimeType: mime });
                return;
              }
            } catch { /* ignore */ }
          }
          finish(null);
        };
        sess.recorder.stop();
      } catch {
        clearTimeout(guard);
        finish(null);
      }
    });
  }

  function clearSessionTimers(sess) {
    if (!sess) return;
    if (sess.maxTimer) { clearTimeout(sess.maxTimer); sess.maxTimer = null; }
    if (sess.finishFallbackTimer) { clearTimeout(sess.finishFallbackTimer); sess.finishFallbackTimer = null; }
    if (sess.noSpeechTimer) { clearTimeout(sess.noSpeechTimer); sess.noSpeechTimer = null; }
    if (sess.readyTimer) { clearTimeout(sess.readyTimer); sess.readyTimer = null; }
    if (sess.pulseTimer) { clearInterval(sess.pulseTimer); sess.pulseTimer = null; }
  }

  /** The microphone is open: only now the page may say "I am listening", or the first word is lost. */
  function markReady(sess) {
    if (sess.ready || sess.discarded || sess.finalized) return;
    sess.ready = true;
    clearTimeout(sess.readyTimer);
    clearTimeout(sess.maxTimer);
    sess.maxTimer = setTimeout(() => finishActive(), sess.maxMs);
    if (typeof sess.opts.onStateChange === 'function') sess.opts.onStateChange('listening');
    refreshListeningBox();
    if (!sess.analyser && typeof sess.opts.onLevel === 'function') {
      // No recording, so no volume: the bars follow what the recogniser says it hears
      sess.pulseTimer = setInterval(() => {
        sess.opts.onLevel(sess.hearsSound ? 0.45 + Math.random() * 0.55 : 0.06 + Math.random() * 0.08);
      }, 110);
    }
  }

  function refreshListeningBox() {
    const box = listeningBox;
    if (box && box.container.isConnected && box.container.classList.contains('is-listening')) {
      renderFeedback(box.container, box.payload, box.handlers);
    }
  }

  function stopAll() {
    stopPlaybackAudio();
    const sess = activeSession;
    if (!sess) return;
    activeSession = null;
    sess.discarded = true;
    clearSessionTimers(sess);
    if (sess.rec) {
      try {
        sess.rec.onresult = null;
        sess.rec.onerror = null;
        sess.rec.onend = null;
        sess.rec.abort();
      } catch { /* ignore */ }
      sess.rec = null;
    }
    if (sess.recorder && sess.recorder.state !== 'inactive') {
      try { sess.recorder.onstop = null; sess.recorder.stop(); } catch { /* ignore */ }
    }
    cleanupMediaPipeline(sess);
    try {
      if (typeof sess.opts.onStateChange === 'function') sess.opts.onStateChange('idle');
    } catch { /* ignore */ }
  }

  async function finalizeSession(sess, reason = 'end') {
    if (!sess || sess.discarded || sess.finalized) return;
    sess.finalized = true;
    clearSessionTimers(sess);

    if (sess.rec) {
      try {
        sess.rec.onresult = null;
        sess.rec.onerror = null;
        sess.rec.onend = null;
      } catch { /* ignore */ }
      sess.rec = null;
    }

    const media = await stopMediaRecorderAndCollect(sess);
    if (sess.discarded) return;

    if (activeSession && activeSession.seq === sess.seq) {
      activeSession = null;
    }

    try {
      if (typeof sess.opts.onStateChange === 'function') sess.opts.onStateChange('idle');
    } catch { /* ignore */ }

    if (sess.recordOnly) {
      if (typeof sess.opts.onEmpty === 'function') {
        sess.opts.onEmpty({
          fallbackRecordOnly: true,
          reason,
          audioUrl: media ? media.audioUrl : '',
          audioBlob: media ? media.audioBlob : null,
          mimeType: media ? media.mimeType : ''
        });
      }
      return;
    }

    // Build candidate list: final transcripts + latest interim fallback (critical for mobile!)
    const candidates = [];
    const seen = new Set();
    const pushCand = (txt) => {
      const clean = String(txt || '').trim();
      if (!clean) return;
      const k = clean.toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      candidates.push(clean);
    };

    if (sess.finalTranscript.trim()) {
      pushCand(sess.finalTranscript.trim());
    }
    if (Array.isArray(sess.finalAlternatives)) {
      sess.finalAlternatives.forEach(alt => pushCand(alt));
    }
    if (sess.lastInterim.trim()) {
      // If both final and interim exist, also keep combined phrase
      if (sess.finalTranscript.trim() && !sess.finalTranscript.toLowerCase().includes(sess.lastInterim.toLowerCase())) {
        pushCand(`${ sess.finalTranscript.trim() } ${ sess.lastInterim.trim() }`);
      }
      pushCand(sess.lastInterim.trim());
    }

    if (!candidates.length) {
      // The page recorded a voice and the recogniser heard none: next time it gets the microphone for itself
      if (sess.loudFrames >= 6 && reason !== 'manual_timeout') useSingleMic(); // a timeout is just a slow network
      if (typeof sess.opts.onEmpty === 'function') {
        sess.opts.onEmpty({
          fallbackRecordOnly: false,
          reason,
          heardVoice: sess.heardVoice || sess.loudFrames >= 6,
          audioUrl: media ? media.audioUrl : '',
          audioBlob: media ? media.audioBlob : null,
          mimeType: media ? media.mimeType : ''
        });
      }
      return;
    }

    const result = evaluatePronunciation(sess.opts.targetText, candidates, {
      passThreshold: sess.opts.passThreshold
    });
    if (typeof window !== 'undefined' && typeof window.recordSpeechCoachAttempt === 'function') {
      const missedWords = Array.isArray(result.words)
        ? result.words.filter(w => w && w.status !== 'exact' && w.word).map(w => w.word)
        : [];
      window.recordSpeechCoachAttempt(sess.opts.targetText, result.pct, missedWords, result.tipVi);
    }
    if (typeof sess.opts.onResult === 'function') {
      sess.opts.onResult(result, media || null);
    }
  }

  function finishActive() {
    const sess = activeSession;
    if (!sess || sess.discarded || sess.finalized) return false;
    if (!sess.ready && Date.now() - sess.openedAt < 2500) return true; // a double tap while the microphone opens
    sess.finishing = true;
    refreshListeningBox();

    if (sess.recordOnly) {
      finalizeSession(sess, 'manual');
      return true;
    }

    if (sess.rec) {
      // CRITICAL: DO NOT null onend before rec.stop() — let the browser flush pending transcripts and score!
      try {
        sess.rec.stop();
      } catch {
        finalizeSession(sess, 'manual');
        return true;
      }
      if (sess.finishFallbackTimer) clearTimeout(sess.finishFallbackTimer);
      // "end" normally comes first. Phones need a second or two to send the last words.
      sess.finishFallbackTimer = setTimeout(() => {
        finalizeSession(sess, 'manual_timeout');
      }, sess.finalTranscript || sess.lastInterim ? 1200 : 2800);
      return true;
    }

    finalizeSession(sess, 'manual');
    return true;
  }

  function pickRecorderMimeType() {
    if (typeof window === 'undefined' || typeof window.MediaRecorder !== 'function') return '';
    const prefs = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    if (typeof window.MediaRecorder.isTypeSupported !== 'function') return '';
    return prefs.find(m => {
      try { return window.MediaRecorder.isTypeSupported(m); } catch { return false; }
    }) || '';
  }

  async function startParallelMedia(sess) {
    if (!sess || sess.discarded || sess.finalized) return false;
    if (!isRecordingSupported()) return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (sess.discarded || sess.finalized) {
        stream.getTracks().forEach(t => { try { t.stop(); } catch { /* ignore */ } });
        return false;
      }
      sess.stream = stream;

      // Live volume meter via Web Audio API
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          sess.audioCtx = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.65;
          src.connect(analyser);
          sess.analyser = analyser;
          const buf = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            if (!sess || sess.discarded || sess.finalized || !sess.analyser) return;
            analyser.getByteTimeDomainData(buf);
            let sum = 0;
            for (let i = 0; i < buf.length; i += 1) {
              const v = (buf[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / buf.length);
            const norm = Math.max(0, Math.min(1, rms * 3.8));
            if (sess.ready && norm > 0.3) sess.loudFrames += 1;
            if (typeof sess.opts.onLevel === 'function') sess.opts.onLevel(norm);
            sess.meterRafId = requestAnimationFrame(tick);
          };
          sess.meterRafId = requestAnimationFrame(tick);
        }
      } catch { /* VU meter optional */ }

      // MediaRecorder for self-playback & optional Gemini Audio coaching
      try {
        const mime = pickRecorderMimeType();
        const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
        sess.recorderMime = mime || rec.mimeType || 'audio/webm';
        sess.audioChunks = [];
        rec.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) sess.audioChunks.push(e.data);
        };
        sess.recorder = rec;
        rec.start();
      } catch { /* Recording optional */ }

      return true;
    } catch {
      return false;
    }
  }

  function attachSpeechRecognition(sess, usingParallelMedia) {
    const Ctor = getRecognitionCtor();
    if (!Ctor || sess.discarded || sess.finalized) return false;

    const rec = new Ctor();
    sess.rec = rec;
    sess.startedAt = Date.now();
    rec.lang = getRecognitionLang();
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    rec.continuous = false;

    rec.onstart = rec.onaudiostart = () => markReady(sess);
    sess.readyTimer = setTimeout(() => markReady(sess), 1200); // in case a browser does not tell
    rec.onsoundstart = rec.onspeechstart = (ev) => {
      sess.hearsSound = true;
      if (ev && ev.type === 'speechstart') sess.heardVoice = true;
    };
    rec.onsoundend = rec.onspeechend = () => { sess.hearsSound = false; };

    rec.onresult = (ev) => {
      if (sess.discarded || sess.finalized) return;
      markReady(sess);
      let finalBuf = '';
      let interimBuf = '';
      const latestAlts = [];

      for (let i = 0; i < ev.results.length; i += 1) {
        const res = ev.results[i];
        const top = res[0]?.transcript || '';
        if (res.isFinal) {
          finalBuf += `${ top } `;
          for (let a = 0; a < res.length; a += 1) {
            const altTxt = res[a]?.transcript || '';
            if (altTxt) latestAlts.push(altTxt);
          }
        } else {
          interimBuf += `${ top } `;
        }
      }

      if (finalBuf.trim()) sess.finalTranscript = finalBuf.trim();
      if (latestAlts.length) sess.finalAlternatives = latestAlts;
      // Android may close with an empty final text: what was heard before still counts
      if (interimBuf.trim() || finalBuf.trim()) sess.lastInterim = interimBuf.trim();

      const live = [sess.finalTranscript, sess.lastInterim].filter(Boolean).join(' ').trim();
      if (live && typeof sess.opts.onInterim === 'function') {
        sess.opts.onInterim(live);
      }
    };

    rec.onerror = (ev) => {
      if (sess.discarded || sess.finalized) return;
      const code = ev?.error || 'unknown';
      const elapsed = Date.now() - (sess.startedAt || 0);

      // Try once more by itself: the microphone is shared with our recording, or still busy with the last word
      if (!sess.retriedWithoutMedia && (code === 'audio-capture' || code === 'aborted') && elapsed < 1600) {
        if (usingParallelMedia) concurrentStreamUnsupported = true;
        sess.retriedWithoutMedia = true;
        clearTimeout(sess.readyTimer);
        try {
          rec.onresult = null;
          rec.onerror = null;
          rec.onend = null;
          rec.abort();
        } catch { /* ignore */ }
        sess.rec = null;
        if (sess.recorder && sess.recorder.state !== 'inactive') {
          try { sess.recorder.onstop = null; sess.recorder.stop(); } catch { /* ignore */ }
        }
        cleanupMediaPipeline(sess);
        sess.recorder = null;
        setTimeout(() => attachSpeechRecognition(sess, false), 300);
        return;
      }

      // If we already captured words before an error (e.g. no-speech/aborted on end), score them!
      if (sess.finalTranscript.trim() || sess.lastInterim.trim()) {
        finalizeSession(sess, `err_with_text_${ code }`);
        return;
      }

      if (code === 'no-speech') {
        finalizeSession(sess, 'no-speech');
        return;
      }

      sess.finalized = true;
      clearSessionTimers(sess);
      if (sess.rec) {
        try { sess.rec.onresult = null; sess.rec.onerror = null; sess.rec.onend = null; } catch { /* ignore */ }
        sess.rec = null;
      }
      stopMediaRecorderAndCollect(sess).then(media => {
        if (sess.discarded) return;
        if (activeSession && activeSession.seq === sess.seq) activeSession = null;
        if (typeof sess.opts.onStateChange === 'function') sess.opts.onStateChange('idle');
        const msg = code === 'not-allowed' || code === 'service-not-allowed'
          ? '⚠️ Hãy bấm Cho phép Micro trên trình duyệt để chấm phát âm cho bé nhé!'
          : code === 'network'
            ? '⚠️ Kết nối mạng đang yếu nên Micro chưa nhận diện được giọng nói. Bé thử lại nhé!'
            : '🎙️ Chưa nghe rõ giọng bé — bấm Micro và thử đọc lại nhé!';
        if (typeof sess.opts.onError === 'function') {
          sess.opts.onError(code, msg, media || null);
        }
      });
    };

    rec.onend = () => {
      if (sess.discarded || sess.finalized) return;
      finalizeSession(sess, sess.finishing ? 'manual' : 'end');
    };

    try {
      rec.start();
      return true;
    } catch (err) {
      if (usingParallelMedia && !sess.retriedWithoutMedia) {
        concurrentStreamUnsupported = true;
        sess.retriedWithoutMedia = true;
        if (sess.recorder && sess.recorder.state !== 'inactive') {
          try { sess.recorder.onstop = null; sess.recorder.stop(); } catch { /* ignore */ }
        }
        cleanupMediaPipeline(sess);
        sess.recorder = null;
        return attachSpeechRecognition(sess, false);
      }
      sess.finalized = true;
      clearSessionTimers(sess);
      cleanupMediaPipeline(sess);
      if (activeSession && activeSession.seq === sess.seq) activeSession = null;
      if (typeof sess.opts.onStateChange === 'function') sess.opts.onStateChange('idle');
      if (typeof sess.opts.onError === 'function') {
        sess.opts.onError('start-failed', '⚠️ Không bật được Micro trên thiết bị này. Bé thử lại hoặc đọc cùng bố mẹ nhé!', null);
      }
      return false;
    }
  }

  function startSession(opts = {}) {
    stopAll();
    if (typeof window !== 'undefined' && typeof window.stopAllSpeech === 'function') {
      try { window.stopAllSpeech(); } catch { /* ignore */ }
    }

    const seq = ++sessionSeq;
    const sess = {
      seq,
      id: opts.id || `sc_${ seq }`,
      opts,
      rec: null,
      stream: null,
      audioCtx: null,
      analyser: null,
      meterRafId: null,
      recorder: null,
      recorderMime: '',
      audioChunks: [],
      collectedMedia: null,
      finalTranscript: '',
      finalAlternatives: [],
      lastInterim: '',
      finishing: false,
      finalized: false,
      discarded: false,
      recordOnly: false,
      retriedWithoutMedia: false,
      ready: false,        // the microphone is open
      hearsSound: false,   // the recogniser hears something right now
      heardVoice: false,   // it heard somebody speak
      loudFrames: 0,       // how often our own recording was loud
      openedAt: Date.now(),
      startedAt: Date.now(),
      maxMs: Number(opts.maxDurationMs) || 10000,
      readyTimer: null,
      pulseTimer: null,
      maxTimer: null,
      finishFallbackTimer: null
    };
    activeSession = sess;

    const maxMs = sess.maxMs;
    const wantsMedia = opts.recordAudio !== false && isRecordingSupported();

    // Case A: No SpeechRecognition API available
    if (opts.voiceOnly || !isRecognitionSupported()) {
      if (wantsMedia) {
        sess.recordOnly = true;
        startParallelMedia(sess).then(ok => {
          if (sess.discarded || sess.finalized) return;
          if (!ok) {
            sess.finalized = true;
            if (activeSession && activeSession.seq === sess.seq) activeSession = null;
            if (typeof opts.onStateChange === 'function') opts.onStateChange('idle');
            if (typeof opts.onError === 'function') {
              opts.onError('unsupported', 'ℹ️ Trình duyệt chưa bật nhận diện giọng nói và không truy cập được Micro.', null);
            }
            return;
          }
          sess.maxMs = opts.voiceOnly ? maxMs : Math.min(maxMs, 5500);
          markReady(sess);
        });
        return sess;
      }
      sess.finalized = true;
      activeSession = null;
      if (typeof opts.onStateChange === 'function') opts.onStateChange('idle');
      if (typeof opts.onError === 'function') {
        opts.onError('unsupported', 'ℹ️ Trình duyệt này chưa hỗ trợ nhận diện giọng nói tự động. Bé nghe mẫu rồi đọc to cùng bố mẹ nhé!', null);
      }
      return null;
    }

    // Case B: SpeechRecognition supported (+ optional parallel audio meter & MediaRecorder)
    sess.maxTimer = setTimeout(() => finishActive(), maxMs);
    if (wantsMedia && !concurrentStreamUnsupported) {
      startParallelMedia(sess).then(mediaOk => {
        if (sess.discarded || sess.finalized) return;
        attachSpeechRecognition(sess, mediaOk);
      });
    } else {
      attachSpeechRecognition(sess, false);
    }
    return sess;
  }

  /* ==========================================================================
     4. OPTIONAL GEMINI AUDIO COACHING
     ========================================================================== */
  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được bản ghi âm.'));
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        const idx = dataUrl.indexOf(',');
        resolve(idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl);
      };
      reader.readAsDataURL(blob);
    });
  }

  function parseAiJson(rawText) {
    const cleaned = String(rawText || '').trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    try {
      const p = JSON.parse(cleaned);
      if (p && typeof p === 'object') return p;
    } catch {
      const m = cleaned.match(/\{[\s\S]*\}/);
      if (m) {
        try {
          const p = JSON.parse(m[0]);
          if (p && typeof p === 'object') return p;
        } catch { /* ignore */ }
      }
    }
    return null;
  }

  async function evaluateWithGeminiAudio(targetText, audioBlob, mimeType = 'audio/webm') {
    const cfg = getGeminiConfig();
    if (!cfg.apiKey) throw new Error('NO_KEY');
    if (!audioBlob || !audioBlob.size) throw new Error('NO_AUDIO');

    const base64 = await blobToBase64(audioBlob);
    const cleanMime = String(mimeType || audioBlob.type || 'audio/webm').split(';')[0] || 'audio/webm';
    const prompt = [
      `You are a warm, encouraging English pronunciation coach for a Vietnamese child.`,
      `The child tried to say: "${ targetText }"`,
      `Listen carefully to the audio clip and give gentle, accurate feedback in Vietnamese (maximum 2 short sentences). Point out 1 specific sound to celebrate or improve (e.g., final /t/, /s/, vowel length).`,
      `Return ONLY valid JSON with these exact keys:`,
      `{"scorePct":0,"stars":1,"heardText":"what you heard","praiseVi":"short praise","tipVi":"1 short phoneme tip in Vietnamese"}`
    ].join('\n');

    const candidates = [cfg.model];
    [...(cfg.discoveredModels || []), ...(cfg.fallbackModels || []), ...DEFAULT_GEMINI_MODELS].forEach(id => {
      if (id && !candidates.includes(id)) candidates.push(id);
    });

    let lastErr = null;
    for (let i = 0; i < Math.min(candidates.length, 4); i += 1) {
      const modelId = candidates[i];
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${ encodeURIComponent(modelId) }:generateContent?key=${ encodeURIComponent(cfg.apiKey) }`;
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              role: 'user',
              parts: [
                { text: prompt },
                { inline_data: { mime_type: cleanMime, data: base64 } }
              ]
            }],
            generationConfig: {
              temperature: 0.3,
              maxOutputTokens: 512,
              responseMimeType: 'application/json'
            }
          })
        });
        if (!res.ok) {
          lastErr = new Error(`HTTP ${ res.status }`);
          continue;
        }
        const data = await res.json();
        const text = (data?.candidates?.[0]?.content?.parts || [])
          .map(p => (p && typeof p.text === 'string' ? p.text : ''))
          .join('\n').trim();
        const parsed = parseAiJson(text);
        if (parsed) {
          return {
            scorePct: Math.max(0, Math.min(100, Math.round(Number(parsed.scorePct) || 0))),
            stars: Math.max(1, Math.min(3, Math.round(Number(parsed.stars) || 2))),
            heardText: String(parsed.heardText || '').trim(),
            praiseVi: String(parsed.praiseVi || '').trim(),
            tipVi: String(parsed.tipVi || '').trim()
          };
        }
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('AI góp ý tạm thời chưa phản hồi.');
  }

  /* ==========================================================================
     5. REUSABLE FEEDBACK WIDGET & LIVE VU METER
     ========================================================================== */
  function updateMeter(container, level) {
    if (!container) return;
    const bars = container.querySelectorAll('.sc-vu-bar');
    if (!bars.length) return;
    const lv = Math.max(0, Math.min(1, Number(level) || 0));
    const weights = [0.55, 0.85, 1.0, 0.85, 0.55];
    bars.forEach((bar, idx) => {
      const h = Math.round(22 + lv * weights[idx] * 78);
      bar.style.height = `${ h }%`;
    });
  }

  function playSelfAudio(url, btn) {
    if (!url) return;
    stopPlaybackAudio();
    if (typeof window !== 'undefined' && typeof window.stopAllSpeech === 'function') {
      try { window.stopAllSpeech(); } catch { /* ignore */ }
    }
    try {
      const audio = new Audio(url);
      activePlaybackAudio = audio;
      const orig = btn ? btn.innerHTML : '';
      if (btn) {
        btn.classList.add('is-playing');
        btn.innerHTML = '🔊 Đang phát...';
      }
      const reset = () => {
        if (activePlaybackAudio === audio) activePlaybackAudio = null;
        if (btn) {
          btn.classList.remove('is-playing');
          btn.innerHTML = orig || '🎧 Nghe giọng bé';
        }
      };
      audio.onended = reset;
      audio.onerror = reset;
      audio.play().catch(reset);
    } catch { /* ignore */ }
  }

  /** Where the recogniser needs the microphone for itself, the child says it once more for the recorder alone. */
  function recordVoice(container, payload, handlers, btn) {
    const label = btn.innerHTML;
    const words = String(payload.targetText || '').split(/\s+/).length;
    let peak = 0;
    let lastLoud = 0;
    startSession({
      id: 'voice-only',
      voiceOnly: true,
      maxDurationMs: Math.min(14000, 3500 + words * 700),
      onStateChange(st) {
        btn.classList.toggle('is-recording', st === 'listening');
        btn.innerHTML = st === 'listening' ? '🔴 Đọc đi nào…' : label;
      },
      onLevel(level) {
        peak = Math.max(peak, level);
        if (peak < 0.12) return;
        if (level > peak * 0.25) lastLoud = Date.now();
        else if (Date.now() - lastLoud > 1100) finishActive(); // the child has stopped talking
      },
      onEmpty(info) {
        if (!container.isConnected || !info || !info.audioUrl) return;
        renderFeedback(container, { ...payload, bonusStars: 0, media: { audioUrl: info.audioUrl, audioBlob: info.audioBlob, mimeType: info.mimeType } }, handlers);
        playSelfAudio(info.audioUrl, container.querySelector('[data-sc-action="self"]'));
      },
      onError() { btn.innerHTML = '🎙️ Chưa mở được micro'; }
    });
  }

  function bindMiniClick(el, fn) {
    if (!el) return;
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      if (typeof fn === 'function') fn(ev);
    });
  }

  function renderFeedback(container, payload = {}, handlers = {}) {
    if (!container) return;
    const mode = payload.mode || 'empty';
    const targetText = String(payload.targetText || '');
    const media = payload.media || null;
    const hasAudio = Boolean(media && media.audioUrl);
    const hasAi = Boolean(media && media.audioBlob && getGeminiConfig().apiKey);
    const canRecord = !hasAudio && Boolean(targetText) && concurrentStreamUnsupported && isRecordingSupported();
    const baseCls = payload.baseClass !== undefined ? payload.baseClass : 'card-mic-feedback';

    container.classList.remove('hidden');

    if (mode === 'listening') {
      const liveText = String(payload.liveText || '').trim();
      listeningBox = { container, payload, handlers };
      const sess = activeSession;
      const prompt = sess && !sess.ready ? '⏳ Đợi Leo một chút xíu nhé…'
        : sess && sess.finishing ? '⏳ Leo đang chấm điểm…'
        : `🎙️ ${ payload.promptVi || `Bé hãy đọc rõ tiếng Anh: “${ targetText }”...` }`;
      container.className = `${ baseCls } sc-coach-box is-listening`;
      container.innerHTML = `
        <div class="sc-listening-row">
          <div class="sc-vu-meter" aria-hidden="true">
            <span class="sc-vu-bar"></span>
            <span class="sc-vu-bar"></span>
            <span class="sc-vu-bar"></span>
            <span class="sc-vu-bar"></span>
            <span class="sc-vu-bar"></span>
          </div>
          <span class="sc-live-text">${ liveText
            ? `🎙️ Đang nghe: “${ escapeHtml(liveText) }”`
            : escapeHtml(prompt) }</span>
        </div>
        <div class="sc-actions-row">
          <button type="button" class="sc-btn-mini is-stop" data-sc-action="finish">⏹️ Xong • Chấm điểm</button>
        </div>
      `;
      bindMiniClick(container.querySelector('[data-sc-action="finish"]'), () => {
        if (typeof handlers.onFinish === 'function') handlers.onFinish();
        else finishActive();
      });
      return;
    }

    if (mode === 'result' && payload.result) {
      const res = payload.result;
      const starIcons = '⭐'.repeat(res.stars) + '☆'.repeat(Math.max(0, 3 - res.stars));
      const stateCls = res.stars >= 2 ? 'is-good' : 'is-try';
      const bonus = Number(payload.bonusStars) || 0;
      const chipsHtml = (res.words || []).map((w, idx) => `
        <button type="button" class="sc-word-chip is-${ w.status }" data-sc-word="${ escapeHtml(w.word) }" data-sc-widx="${ idx }" title="Chạm để nghe đọc chậm từ này">
          ${ escapeHtml(w.word) }
        </button>
      `).join('');

      container.className = `${ baseCls } sc-coach-box ${ stateCls }`;
      container.innerHTML = `
        <div class="sc-score-header">
          <span class="sc-stars" aria-label="${ res.stars } sao">${ starIcons }</span>
          <span class="sc-pct-pill is-${ res.tier }">${ res.pct }%</span>
          ${ res.total > 1 ? `<span class="sc-hits-note">(${ res.hits }/${ res.total } từ)</span>` : '' }
          ${ bonus > 0 ? `<span class="sc-bonus-pill">+${ bonus } ⭐</span>` : '' }
        </div>
        ${ chipsHtml ? `<div class="sc-words-row">${ chipsHtml }</div>` : '' }
        <div class="sc-heard-line">💬 Máy nghe: <em>“${ escapeHtml(res.heard || '...') }”</em></div>
        <div class="sc-praise-line">${ escapeHtml(payload.praiseOverride || res.praiseVi) }</div>
        ${ res.tipVi ? `<div class="sc-tip-line">💡 ${ escapeHtml(res.tipVi) }</div>` : '' }
        <div class="sc-actions-row">
          ${ targetText ? `<button type="button" class="sc-btn-mini" data-sc-action="model">🔊 Nghe mẫu</button>` : '' }
          ${ canRecord ? `<button type="button" class="sc-btn-mini is-self" data-sc-action="record">🎙️ Thu giọng bé</button>` : '' }
          ${ hasAudio ? `<button type="button" class="sc-btn-mini is-self" data-sc-action="self">🎧 Nghe giọng bé</button>` : '' }
          ${ handlers.onRetry ? `<button type="button" class="sc-btn-mini is-retry" data-sc-action="retry">🔄 Đọc lại</button>` : '' }
          ${ hasAi ? `<button type="button" class="sc-btn-mini is-ai" data-sc-action="ai">✨ AI góp ý</button>` : '' }
        </div>
        <div class="sc-ai-tip hidden" data-sc-ai-box></div>
      `;

      container.querySelectorAll('[data-sc-word]').forEach(btn => {
        bindMiniClick(btn, () => {
          if (typeof window !== 'undefined' && typeof window.speakEnglish === 'function') {
            window.speakEnglish(btn.dataset.scWord, 0.72);
          }
        });
      });
      bindMiniClick(container.querySelector('[data-sc-action="model"]'), () => {
        if (typeof window !== 'undefined' && typeof window.speakEnglish === 'function') {
          window.speakEnglish(targetText, 0.85);
        }
      });
      const selfBtn = container.querySelector('[data-sc-action="self"]');
      bindMiniClick(selfBtn, () => playSelfAudio(media.audioUrl, selfBtn));
      bindMiniClick(container.querySelector('[data-sc-action="retry"]'), handlers.onRetry);

      const recordBtn = container.querySelector('[data-sc-action="record"]');
      bindMiniClick(recordBtn, () => {
        if (isActive('voice-only')) finishActive();
        else recordVoice(container, payload, handlers, recordBtn);
      });

      const aiBtn = container.querySelector('[data-sc-action="ai"]');
      const aiBox = container.querySelector('[data-sc-ai-box]');
      bindMiniClick(aiBtn, async () => {
        if (!aiBox || !media || !media.audioBlob) return;
        aiBtn.disabled = true;
        aiBtn.textContent = '⏳ Đang phân tích...';
        aiBox.classList.remove('hidden');
        aiBox.textContent = '🤖 Gemini đang lắng nghe kỹ phát âm của bé...';
        try {
          const tip = await evaluateWithGeminiAudio(targetText, media.audioBlob, media.mimeType);
          aiBox.innerHTML = `
            <strong>✨ Góp ý từ AI (${ tip.scorePct }% • ${ '⭐'.repeat(tip.stars) }):</strong>
            ${ tip.praiseVi ? `<span> ${ escapeHtml(tip.praiseVi) }</span>` : '' }
            ${ tip.tipVi ? `<div class="sc-ai-phoneme">💡 ${ escapeHtml(tip.tipVi) }</div>` : '' }
          `;
          aiBtn.textContent = '✨ Đã góp ý';
        } catch {
          aiBox.textContent = '⚠️ AI góp ý tạm bận hoặc chưa kết nối — bé vẫn có thể nghe lại giọng mình để tự sửa nhé!';
          aiBtn.disabled = false;
          aiBtn.textContent = '✨ Thử AI lại';
        }
      });
      return;
    }

    // 'record_only' | 'empty' | 'error'
    const isFallback = mode === 'record_only' || payload.code === 'unsupported' || payload.code === 'not-allowed';
    container.className = `${ baseCls } sc-coach-box ${ isFallback ? 'is-fallback' : 'is-try' }`;
    const msg = payload.message || (
      mode === 'record_only'
        ? `🎙️ Đã ghi âm giọng bé! Trình duyệt chưa bật chấm tự động — bé nghe lại rồi so sánh với giọng mẫu nhé!`
        : '🎙️ Chưa nghe rõ giọng bé — bé bấm Micro và đọc to hơn chút nhé!'
    );

    container.innerHTML = `
      <div class="sc-praise-line">${ escapeHtml(msg) }</div>
      <div class="sc-actions-row">
        ${ targetText ? `<button type="button" class="sc-btn-mini" data-sc-action="model">🔊 Nghe mẫu</button>` : '' }
        ${ hasAudio ? `<button type="button" class="sc-btn-mini is-self" data-sc-action="self">🎧 Nghe giọng bé</button>` : '' }
        ${ handlers.onRetry ? `<button type="button" class="sc-btn-mini is-retry" data-sc-action="retry">🔄 Thử lại</button>` : '' }
        ${ hasAi ? `<button type="button" class="sc-btn-mini is-ai" data-sc-action="ai">✨ AI góp ý</button>` : '' }
        ${ handlers.onSelfConfirm ? `<button type="button" class="btn-mic-self-ok" data-sc-action="self-ok">${ escapeHtml(payload.selfConfirmLabel || '✅ Bé đã đọc to rõ ràng! (+1 ⭐)') }</button>` : '' }
      </div>
      <div class="sc-ai-tip hidden" data-sc-ai-box></div>
    `;

    bindMiniClick(container.querySelector('[data-sc-action="model"]'), () => {
      if (typeof window !== 'undefined' && typeof window.speakEnglish === 'function') {
        window.speakEnglish(targetText, 0.85);
      }
    });
    const selfBtn = container.querySelector('[data-sc-action="self"]');
    bindMiniClick(selfBtn, () => playSelfAudio(media.audioUrl, selfBtn));
    bindMiniClick(container.querySelector('[data-sc-action="retry"]'), handlers.onRetry);
    bindMiniClick(container.querySelector('[data-sc-action="self-ok"]'), handlers.onSelfConfirm);

    const aiBtn = container.querySelector('[data-sc-action="ai"]');
    const aiBox = container.querySelector('[data-sc-ai-box]');
    bindMiniClick(aiBtn, async () => {
      if (!aiBox || !media || !media.audioBlob) return;
      aiBtn.disabled = true;
      aiBtn.textContent = '⏳ Đang phân tích...';
      aiBox.classList.remove('hidden');
      aiBox.textContent = '🤖 Gemini đang lắng nghe kỹ phát âm của bé...';
      try {
        const tip = await evaluateWithGeminiAudio(targetText, media.audioBlob, media.mimeType);
        aiBox.innerHTML = `
          <strong>✨ Góp ý từ AI (${ tip.scorePct }% • ${ '⭐'.repeat(tip.stars) }):</strong>
          ${ tip.praiseVi ? `<span> ${ escapeHtml(tip.praiseVi) }</span>` : '' }
          ${ tip.tipVi ? `<div class="sc-ai-phoneme">💡 ${ escapeHtml(tip.tipVi) }</div>` : '' }
        `;
        aiBtn.textContent = '✨ Đã góp ý';
      } catch {
        aiBox.textContent = '⚠️ AI góp ý tạm bận hoặc chưa kết nối — bé thử lại sau nhé!';
        aiBtn.disabled = false;
        aiBtn.textContent = '✨ Thử AI lại';
      }
    });
  }

  window.SpeechCoach = {
    escapeHtml,
    getRecognitionLang,
    isRecognitionSupported,
    isRecordingSupported,
    getGeminiConfig,
    evaluatePronunciation,
    startSession,
    finishActive,
    stopAll,
    isActive,
    updateMeter,
    renderFeedback,
    playSelfAudio,
    evaluateWithGeminiAudio
  };
})();
