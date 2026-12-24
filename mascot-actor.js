/**
 * English4Kids - Speech of the friends (feelings, lip-sync and the shared loop)
 *
 * The friends themselves are drawn in storybook.js; this file tells them what to act out.
 *
 * - voice.js reports speech progress through window.onMascotSpeech(type, detail).
 * - detectSpeechEmotion() reads each English sentence and picks a matching feeling.
 * - All movement runs from one shared requestAnimationFrame loop that sleeps while no
 *   actor is on screen.
 */
(function () {
  // Every feeling a friend can show
  const EMOTIONS = [
    'happy', 'greet', 'excited', 'celebrate', 'superstar', 'surprised', 'curious', 'thinking', 'explain',
    'listening', 'encourage', 'sad', 'worried', 'love', 'music', 'angry', 'sleepy', 'cold'
  ];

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

  window.MascotEmotion = { detect: detectSpeechEmotion, timeline: buildSpeechTimeline, names: EMOTIONS };

  if (typeof document === 'undefined' || typeof document.createElementNS !== 'function') return;

  /* ------------------------------------------------------------------
     Current speech, shared by every visible actor
     ------------------------------------------------------------------ */
  const speech = { id: 0, active: false, line: null, pos: 0, units: 12, last: 0, audio: null, wordIdx: -1, sentenceIdx: -1, from: 0, guided: false, marks: null, knots: null };
  const wordListeners = new Set();
  const PACE_KEY = 'e4k_voice_pace';
  let pace = 1; // how fast the voice of this device really is, learned from the sentences it has said
  try { pace = Math.max(0.6, Math.min(1.7, Number(localStorage.getItem(PACE_KEY)) || 1)); } catch (e) { /* ignore */ }

  function beginSpeech(text, now, rate) {
    speech.line = buildSpeechTimeline(text);
    speech.active = speech.line.total > 0;
    speech.pos = 0;
    speech.units = 13.5 * pace * Math.max(0.5, Math.min(1.5, rate || 1)); // timeline units per second
    speech.last = speech.from = now;
    speech.guided = false;
    speech.audio = speech.marks = speech.knots = null;
    speech.wordIdx = -1;
    speech.sentenceIdx = -1;
  }

  /** A recording that knows when each word starts (ms): pairs of [second, place on the timeline] to walk along. */
  function knotsOf(line, marks, duration) {
    if (!Array.isArray(marks) || marks.length !== line.words.length) return null;
    return [[0, 0], ...marks.map((ms, i) => [ms / 1000, line.starts[line.words[i].from]]), [duration, line.total]];
  }

  function placeAt(knots, seconds) {
    let i = 1;
    while (i < knots.length - 1 && knots[i][0] <= seconds) i++;
    const [t0, p0] = knots[i - 1];
    const [t1, p1] = knots[i];
    return t1 > t0 ? p0 + (p1 - p0) * Math.max(0, Math.min(1, (seconds - t0) / (t1 - t0))) : p1;
  }

  /** A voice that names no words is followed by the clock, so compare the clock with how long it really took. */
  function learnPace(now) {
    const { line, units, from } = speech;
    if (speech.audio || speech.guided || line.words.length < 3) return;
    const ratio = line.total / units / ((now - from) / 1000);
    if (!(ratio > 0.5 && ratio < 2)) return;
    pace = Math.max(0.6, Math.min(1.7, pace * (1 + (ratio - 1) * 0.7)));
    try { localStorage.setItem(PACE_KEY, pace.toFixed(2)); } catch (e) { /* ignore */ }
  }

  /** The voice was faster than the clock: report the words that were still to come. */
  function sayTheRest() {
    const { line } = speech;
    for (let i = speech.wordIdx + 1; i < line.words.length; i++) tellWord(line.words[i].text, { index: i, line: line.src, ms: 0, late: true });
    speech.wordIdx = line.words.length - 1;
  }

  function tellWord(text, info) {
    wordListeners.forEach(fn => { try { fn(text, info); } catch (e) { /* ignore */ } });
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
      speech.marks = detail.marks;
    } else if (type === 'boundary' && speech.active && speech.line) {
      const target = speech.line.starts[Math.min(detail.charIndex || 0, speech.line.src.length)];
      if (typeof target === 'number') speech.pos = target;
      if (detail.charIndex > 0) speech.guided = true;
    } else if (type === 'end') {
      if (detail.done && speech.active && speech.line) { learnPace(now); sayTheRest(); }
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
      if (speech.marks && !speech.knots) speech.knots = knotsOf(line, speech.marks, el.duration);
      speech.pos = speech.knots ? placeAt(speech.knots, el.currentTime) : (el.currentTime / el.duration) * line.total;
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
      tellWord(newWord.text, info);
    }

    return { open: shape[1], wide: shape[2], newSentence, newWord };
  }

  /* ------------------------------------------------------------------
     Shared animation loop (sleeps when no actor is on screen and nothing is being said: words also light up
     on screens without a character, like the back of a card on a phone)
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

  const actors = new Set();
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
    if (anyVisible || speech.active) rafId = requestAnimationFrame(tick);
  }

  function wake() {
    if (rafId || (actors.size === 0 && !speech.active)) return;
    lastFrame = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------
     Public API
     ------------------------------------------------------------------ */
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
