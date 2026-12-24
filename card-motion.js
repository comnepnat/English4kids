/**
 * English4Kids - Lively vocabulary cards (flashcards, Montessori lesson, listening quiz, review)
 *
 * - A mascot stands next to the picture, reads the word with lip-sync and acts out its feeling
 *   ("Sleepy" yawns, "Angry" frowns), listens while the child speaks and cheers or comforts.
 * - Pictures move the way they do in real life and jump when their name is said.
 * - Letters, syllables and the words of the example sentence light up in time with the voice.
 * - Cards are dealt in and out instead of being swapped in place.
 *
 * app.js and srs.js call window.CardLife at each step; every call is optional, so the lessons still work
 * without this file. Movement is switched off by "prefers-reduced-motion".
 */
(function () {
  /* ------------------------------------------------------------------
     How each picture moves (adds to the story objects in stage-motion.js)
     ------------------------------------------------------------------ */
  const EXTRA_MOTION = {
    fly: '🕊 🦇 🦉 🦢 🦚 🛸 🛩 🛫 🛬 🛰 🪂 🧚 🧙 👻 🎐 💨 🌬 🐉 🥏 🪰 🦟 🐞 🪲 🌠 ☄',
    hop: '🐯 🐭 🐹 🐨 🦘 🐺 🐔 🐓 🐧 🐿 🦔 🐇 🦗 🏐 🏀 ⚽ 🎾 🎲 👾 👽 🎅 🧝 🤡 🐣 🐾',
    walk: '🐪 🦛 🦏 🦍 🦃 🦎 🐊 🐍 🦕 🦖 🐄 🐕 🐆 🐜 🕷 🐌 🐛 🦂 🦀 🦞 🚶 👣 🥾 👟',
    drive: '🚐 🚙 🚑 🚜 🚛 🛴 🏍 🚇 🚊 🚉 🛻 🛹 🛼 🛒 🧳 🏁 🛷',
    swim: '⛵ 🚤 🛶 🛥 🚢 🛳 ⛴ 🐊 🦑 🦐 🦞 🦭 🪼 🦦 🏊 🏄 🚣 🌊 🦠',
    sway: '🌵 💐 🌹 🌼 🥀 🪻 🪷 ☘ 🍃 🍂 🌽 🎄 🪶 🏴‍☠ 🚩 🎏 🪢 🎀 🧣 👗 🪁',
    spin: '🌀 🛞 🔄 🔁 💿 🪀 ❄ 🧿 🧬 ⚛ 🪩 🎯 🏵 💫',
    beat: '😂 😮 😨 😠 🫀 🫁 💓 💞 💜 🤍 🎷 🎻 🪗 🪘 🪕 🎹 🪇 📢 📣 🔊 🔥 🌋 💥 🚨 🌟 🎉 🎊 🎁 🏅 🥇',
    swing: '⚖ 🔑 🪝 🎠 🩴 🧦 👜 👛 📿 🎐 🪇 🔨 🪓 🪚 ⚓ 🪥 🖌 🖊 ✏ ✍ 🔦 🌡 🧪',
    dance: '🏃 💃 🕺 🤸 🤾 🤺 🥊 🥋 🧘 🏋 🧗 ⛷ ⛸ 🚴 🏇 👋 🙌 🙋 💪 🤗 👶 👦 👧 🧒 👩‍🎤 🧑‍🎤 🦸 🤴 👸 🩰',
    jelly: '🍎 🍌 🍉 🍓 🍇 🥭 🍍 🍐 🍒 🍑 🍋 🍈 🥝 🥥 🥑 🫐 🍊 🍅 🥕 🥔 🍠 🥦 🥒 🥬 🧅 🧄 🫑 🌶 🍆 🎃 🍄 🍚 🍜 🍝 🍕 🍔 🌭 🥪 🍟 🍳 🥞 🧇 🍞 🥐 🧀 🥚 🍗 🥩 🍰 🎂 🧁 🍩 🍪 🍦 🍫 🍬 🍭 🍮 🍯 🥛 🧃 🥤 🍵 ☕ 🍲 🥣 🥗 🍣 🍱 🥟 🥨 🥧 🍿 🧈 🥜 🌰 🫧 💧 💦',
    shiver: '🧊 🥶 ⛄ 🏔 😨 😱 🤧 🤒 ⏰ 📳 🐻‍❄ ⛈ 🌩'
  };
  const bare = emoji => String(emoji || '').replace(/\uFE0F/g, '');
  const extraByEmoji = new Map();
  Object.keys(EXTRA_MOTION).forEach(kind => {
    EXTRA_MOTION[kind].split(' ').forEach(e => { if (!extraByEmoji.has(e)) extraByEmoji.set(e, kind); });
  });

  function motionOf(card) {
    if (!card || card.colorHex || typeof card.numberVal === 'number') return 'jelly';
    const known = window.StageMotion ? window.StageMotion.motionFor(card.emoji) : 'bob';
    if (known !== 'bob') return known;
    return extraByEmoji.get(bare(card.emoji)) || (card.pos === 'v' ? 'dance' : 'bob');
  }

  /* ------------------------------------------------------------------
     Words the mascot can act out
     ------------------------------------------------------------------ */
  const ACTED_WORDS = {
    greet: 'hello goodbye welcome|see you|good morning|good afternoon|good evening|nice to meet you|how are you|wave hand|friendly|come',
    excited: 'excited active jump hop bounce play win great',
    celebrate: 'happy joyful cheerful glad laugh smile clap playful celebrate funny',
    superstar: 'proud brave star strong success champion hero',
    surprised: 'surprised magic surprise',
    curious: 'curious confused find see look watch',
    thinking: 'think know learn study patient wait smart clever idea opinion',
    listening: 'listen hear quiet polite calm',
    encourage: 'help helpful gentle try',
    sad: 'sad cry lonely sorry sick hurt cough fever sneeze',
    worried: 'worried scared nervous hungry thirsty anxiety danger',
    angry: 'angry grumpy shout loud',
    love: 'love kind hug kiss yummy sweet cute grateful share friendship',
    music: 'sing dance music song concert melody',
    sleepy: 'sleepy sleep tired bored lazy yawn dream relax bedtime|good night',
    cold: 'cold snow ice winter snowman freezer blizzard'
  };
  const actedByWord = new Map();
  Object.keys(ACTED_WORDS).forEach(emotion => {
    ACTED_WORDS[emotion].split('|').forEach((group, i) => {
      // the first group is a list of single words, the rest are whole phrases
      (i === 0 ? group.split(' ') : [group]).forEach(w => actedByWord.set(w, emotion));
    });
  });

  function feelingOf(card) {
    return actedByWord.get(String((card && card.en) || '').toLowerCase().trim()) || '';
  }

  /* ------------------------------------------------------------------
     Scenery behind the picture
     ------------------------------------------------------------------ */
  const TOPIC_THEMES = {
    zoo: 'animals', farm: 'fruits_veggies food_drinks a2_shopping_cooking', ocean: 'sea_bugs',
    park: 'family_people toys_play feelings actions_play actions_daily pre_a1_everyday clothes body_health',
    weather: 'nature_weather vehicles a2_geography_continents b1_lifestyle_travel',
    eco: 'a1_nature_botany b1_environment b1_ecology_biology pre_a1_montessori_sensory',
    space: 'space_magic b2_earth_cosmos', music: 'a1_sports_music b1_media_arts',
    art: 'colors_shapes a1_crafts_diy school numbers_time opposites'
  };
  const themeByTopic = new Map();
  Object.keys(TOPIC_THEMES).forEach(theme => TOPIC_THEMES[theme].split(' ').forEach(id => themeByTopic.set(id, theme)));

  // A different friend for every 10-word lesson, but never one who is also on the cards
  const HOSTS = ['leo', 'mimi', 'toby', 'lulu'];
  const HOST_EMOJI = { leo: '🦁', mimi: '🐼', toby: '🦊', lulu: '🐰🐇' };
  function hostFor(cards, start = 0) {
    const order = HOSTS.map((_, i) => HOSTS[(start + i) % HOSTS.length]);
    return order.find(h => !cards.some(c => HOST_EMOJI[h].includes(bare(c.emoji)))) || order[0];
  }

  /** Letters a-z only, so "T-shirt" and "tshirt" or "Lions" and "Lion" can be compared. */
  const norm = w => String(w || '').toLowerCase().replace(/[’']s$/, '').replace(/[^a-z]/g, '');
  const sameWord = (a, b) => a === b || a === `${ b }s` || a === `${ b }es`;

  window.CardMotionData = { motionOf, feelingOf, hostFor, themeByTopic, sameWord, norm };

  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;

  const $ = id => document.getElementById(id);
  const calmQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isCalm = () => !!(calmQuery && calmQuery.matches);

  function replay(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    if (ms) setTimeout(() => el.classList.remove(cls), ms);
  }

  /** Wrap a card picture so it idles in its own way and can jump. */
  function art(card, html) {
    if (html.includes('class="sb-ch')) return `<span class="card-art">${ html }</span>`; // moves by itself
    const kind = typeof card.numberVal === 'number' ? ' is-number' : '';
    return `<span class="card-art${ kind }"><span class="stage-idle idle-${ motionOf(card) }">${ html }</span></span>`;
  }

  /* ------------------------------------------------------------------
     The mascot. One actor is shared by all modes and changes seats.
     ------------------------------------------------------------------ */
  let buddyEl = null;
  let actor = null;
  let hostId = 'leo';
  let restMood = 'happy';

  function seat(slot, mood) {
    if (!slot || !window.StoryLook) return;
    if (!buddyEl) {
      buddyEl = document.createElement('div');
      buddyEl.className = 'card-buddy is-story';
      buddyEl.setAttribute('aria-hidden', 'true');
    }
    if (buddyEl.parentNode !== slot) slot.appendChild(buddyEl);
    actor = window.StoryLook.mountActor(buddyEl, hostId);
    if (mood) rest(mood);
  }

  function rest(mood) {
    restMood = mood;
    if (!actor) return;
    actor.part = '';
    actor.setBase(mood);
  }

  /** Show a feeling now and keep it for `ms`, even if a sentence starts meanwhile. */
  function react(emotion, ms = 1800) {
    if (actor) actor.react(emotion, ms);
  }

  function lookAt(el) {
    if (!actor || !el) return;
    const b = el.getBoundingClientRect();
    actor.lookAt(b.left + b.width / 2, b.top + b.height / 2, 1500);
  }

  function listening(on) {
    if (!actor) return;
    if (on) actor.setBase('listening');
    else actor.setBase(restMood);
  }

  /* ------------------------------------------------------------------
     Word card
     ------------------------------------------------------------------ */
  let shown = null;     // card on the table
  let flipTimer = 0;

  function show(card, topic, index, flipped) {
    clearTimeout(flipTimer);
    const isNew = !shown || shown.id !== card.id;
    shown = card;
    const lesson = Math.floor(index / 10);
    hostId = hostFor(topic.cards.slice(lesson * 10, lesson * 10 + 10), lesson);
    $('card-stage').style.setProperty('--card-art-bg', card.artBg || '#FFF5D6');
    if (window.StageMotion) window.StageMotion.setTheme($('card-ambient'), themeByTopic.get(topic.id) || 'future', 0.6);
    seat($(flipped ? 'card-buddy-back' : 'card-buddy-front'));
    if (isNew || !actor || !actor.part) {
      const feeling = feelingOf(card);
      rest(feeling || 'happy');
      if (actor) actor.part = feeling;
    }
    markSentence(card);
    expect(card, $(flipped ? 'back-mini-illustration' : 'card-illustration-box'));
  }

  /** Deal the old card off the table and the next one in. `dir` 1 = forward, -1 = back. */
  function deal(dir, withGhost = true) {
    const table = $('flashcard-table');
    const lane = $('flashcard-lane');
    const card = $('flashcard-3d');
    if (!table || !lane || !card) return;
    table.querySelectorAll('.is-leaving').forEach(n => n.remove());
    lane.classList.remove('is-flipping');
    table.style.setProperty('--dir', dir < 0 ? -1 : 1);
    if (withGhost && !isCalm()) {
      const ghost = lane.cloneNode(true);
      ghost.querySelectorAll('.card-buddy, .card-ambient').forEach(n => n.remove());
      ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
      ghost.removeAttribute('id');
      ghost.className = 'flashcard-lane is-leaving';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      table.appendChild(ghost);
      setTimeout(() => ghost.remove(), 480);
    }
    // The new card starts face up at once, so its meaning is not revealed by turning back
    card.classList.add('no-flip');
    requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('no-flip')));
    replay(lane, 'is-entering', 520);
  }

  function flip(flipped) {
    clearTimeout(flipTimer);
    const move = () => {
      seat($(flipped ? 'card-buddy-back' : 'card-buddy-front'));
      expect(shown, $(flipped ? 'back-mini-illustration' : 'card-illustration-box'));
    };
    if (isCalm()) { move(); return; }
    replay($('flashcard-lane'), 'is-flipping', 700);
    flipTimer = setTimeout(move, 95); // the card is edge-on now, so the change of seat is hidden
  }

  /** The child marked the word as learned (or read it aloud well). */
  function mastered() {
    replay($('card-learned-badge'), 'is-stamped', 700);
    burst($('flashcard-table'), $('flashcard-lane'));
    if (actor) actor.part = '';
    react('superstar', 2200);
  }

  function burst(stage, target) {
    if (window.StageMotion && !isCalm()) window.StageMotion.burst(stage, target);
  }

  /* ------------------------------------------------------------------
     Montessori lesson & listening quiz
     ------------------------------------------------------------------ */
  /**
   * Seat the mascot inside a freshly rendered lesson step that shows `cards`.
   * `lead` is the storybook friend who runs this part, unless that friend is on the cards.
   */
  function join(container, mood, cards = [], lead = 'leo') {
    if (!container) return;
    hostId = hostFor(cards, HOSTS.indexOf(lead));
    let slot = container.querySelector(':scope > .card-buddy-slot');
    if (!slot) {
      slot = document.createElement('div');
      slot.className = 'card-buddy-slot';
      container.prepend(slot);
    }
    container.classList.add('has-buddy');
    seat(slot, mood);
  }

  /** Right answer: stars fly out of `btn`, the other choices fade back. */
  function right(group, btn, card) {
    if (group) group.classList.add('is-solved');
    if (btn) {
      expect(card, btn);
      burst(btn, btn);
    }
    rest('happy'); // the question is answered, so no more puzzled look
    react('celebrate', 1500);
  }

  /**
   * A right answer in a mission or a game: the picture in `el` wakes up and performs, and an animal gives its call
   * as soon as the voice is quiet. Say the word first, then cheer; window.afterSpeech() waits for the call as well.
   */
  function cheer(el, { call = true } = {}) {
    if (!el) return;
    const character = el.querySelector('.sb-ch');
    const pic = (character && character.closest('.sb-pic')) || character || el.querySelector('.sb-pic') || el;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; // the stars are laid over it
    burst(el, pic);
    replay(pic, 'is-cheering', 1500);
    if (!character) return;
    character.classList.remove('is-still');
    window.StoryLook.act(character);
    setTimeout(() => character.classList.add('is-still'), 4500); // solved pictures rest again
    if (call) window.AnimalSounds?.call(character);
  }

  function wrong(btn) {
    lookAt(btn);
    react('encourage', 1700);
  }

  /* ------------------------------------------------------------------
     Things that happen in time with the voice
     ------------------------------------------------------------------ */
  let target = null;    // { words, el, at } : the picture that answers to its name

  /** From now on `el` jumps when `card`'s word is said. Pass null while asking, to keep the answer secret. */
  function expect(card, el) {
    if (!card || !el) { target = null; return; }
    const words = card.en.split(/\s+/).map(norm).filter(Boolean);
    const long = words.filter(w => w.length > 2);
    target = { card, words: long.length ? long : words, el, at: -1e9 };
  }

  function jump(el) {
    const pic = el.matches('.card-art') ? el : el.querySelector('.card-art') || el;
    const character = pic.querySelector('.sb-ch');
    if (character) { window.StoryLook.act(character); window.AnimalSounds?.call(character); return; }
    replay(pic, 'is-named', 1000);
  }

  function hop(el, delay, ms, lift, grow = 1.2) {
    if (isCalm() || typeof el.animate !== 'function') return;
    el.animate([
      { transform: 'translateY(0) scale(1)' },
      { transform: `translateY(-${ lift }px) scale(${ grow })`, offset: 0.4 },
      { transform: 'translateY(0) scale(1)' }
    ], { duration: ms, delay, easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)' });
  }

  const lights = new WeakMap();
  function light(el, delay, ms) {
    clearTimeout(lights.get(el));
    lights.set(el, setTimeout(() => {
      el.classList.add('is-said');
      lights.set(el, setTimeout(() => el.classList.remove('is-said'), ms));
    }, delay));
  }

  /** Bounce the letters and light the syllables of one spoken word of the big title. */
  function sayTitle(word, ms) {
    const parts = shown.en.split(/\s+/).map(norm);
    const nth = parts.findIndex(p => sameWord(word, p));
    if (nth < 0) return;
    const from = parts.slice(0, nth).join('').length;
    const to = from + parts[nth].length;
    const step = Math.max(28, ms / parts[nth].length);
    const letters = $('card-en-word').querySelectorAll('.cw-letter');
    for (let i = from; i < to; i++) if (letters[i]) hop(letters[i], (i - from) * step, Math.max(280, step * 2.4), 9);
    let at = 0;
    $('card-syllables').querySelectorAll('.syllable-chip').forEach(chip => {
      const len = norm(chip.textContent).length;
      if (at >= from && at < to) {
        light(chip, (at - from) * step, Math.max(260, len * step));
        hop(chip, (at - from) * step, 320, 6);
      }
      at += len;
    });
  }

  /** "L. I. O. N. Lion!" : one letter at a time */
  function sayLetter(nth) {
    const el = $('card-en-word').querySelectorAll('.cw-letter')[nth];
    if (!el) return;
    hop(el, 0, 460, 16);
    light(el, 0, 460);
  }

  let sentence = { words: [], line: '', at: -1 };
  function markSentence(card, el = $('card-example-en')) {
    if (!el || (sentence.line === card.exampleEn && el.contains(sentence.words[0] || null))) return;
    el.textContent = '';
    sentence = { words: [], line: card.exampleEn, at: -1 };
    // A word stays on one line with the comma, full stop or quotation mark next to it
    `"${ card.exampleEn }"`.split(/(\s+)/).forEach(chunk => {
      if (!chunk.trim()) { el.append(chunk); return; }
      const group = document.createElement('span');
      group.className = 'say-group';
      chunk.split(/([A-Za-z][A-Za-z'’-]*)/).forEach((bit, i) => {
        if (i % 2 === 0) { group.append(bit); return; }
        const span = document.createElement('span');
        span.className = 'say-word';
        span.textContent = bit;
        group.append(span);
        sentence.words.push(span);
      });
      el.append(group);
    });
  }

  function sayInSentence(word, info) {
    const { words, line } = sentence;
    if (info.index === 0 && line.startsWith(info.line.slice(0, 12))) sentence.at = -1;
    let i = sentence.at + 1;
    while (i < words.length && norm(words[i].textContent) !== word) i++;
    if (i >= words.length) return;
    sentence.at = i;
    light(words[i], 0, Math.max(240, info.ms * 1.15));
    hop(words[i], 0, 320, 4, 1.06);
  }

  const isOnScreen = el => !!el && el.isConnected && el.offsetParent !== null;

  function onWord(raw, info) {
    if (!info) return;
    const word = norm(raw);
    if (info.late) { answerTo(word); return; } // the voice is already silent, only the animal still answers
    const learning = shown && isOnScreen($('subview-learn'));
    if (learning && /^[A-Z]\. /.test(info.line) && raw.length === 1) { sayLetter(info.index); return; }
    const reading = info.line.length > 3 && sentence.line.includes(info.line.trim()) && isOnScreen(sentence.words[0]);
    if (reading) sayInSentence(word, info);
    else if (learning) sayTitle(word, info.ms);
    answerTo(word);
  }

  function answerTo(word) {
    if (target && isOnScreen(target.el) && target.words.some(w => sameWord(word, w))) {
      const now = performance.now();
      if (now - target.at < 750) return;
      target.at = now;
      jump(target.el);
      lookAt(target.el);
    }
  }
  if (typeof window.onMascotWord === 'function') window.onMascotWord(onWord);

  window.CardLife = { art, show, deal, flip, mastered, join, right, cheer, wrong, react, rest, listening, expect, jump, replay, markSentence };
})();
