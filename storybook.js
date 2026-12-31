/**
 * English4Kids - Storybook look: home scene, lively characters and the drawn word cards
 *
 * - WHO gives every character a personality: a role, things to say and how fast it talks.
 * - act() plays a character's signature move; idle quirks run while nobody is talking.
 * - StoryActor lets a character lip-sync through the shared loop in mascot-actor.js.
 * - StoryLook.sync() marks which screen is open: the home page, a page to look around in, or cards.
 * - drawSigns() puts the drawings of storybook-signs.js in the place of emoji, on every screen.
 *
 * Drawings come from storybook-art.js, and from storybook-animals.js, -fruits.js, -people.js and -body.js, whose
 * characters bring their own moves and habits. The topics in TOPIC_FILES have a file of their own, storybook/<id>.js,
 * which fetchArt() downloads when one of their cards is about to be shown.
 * Movement is switched off by "prefers-reduced-motion".
 */
(function () {
  'use strict';

  const Art = window.StorybookArt;

  // Vocabulary cards that have storybook art: the first 12 animals here, all the others from the files
  // that draw them (storybook-animals.js, -fruits.js, -people.js, -body.js, -shapes.js, -numbers.js, -school.js, -everyday.js)
  const CARD_CHARACTERS = {
    anim_01_lion: 'leo', anim_02_elephant: 'ele', anim_03_monkey: 'monkey', anim_04_rabbit: 'lulu', anim_05_dog: 'dog',
    anim_06_cat: 'cat', anim_07_duck: 'duck', anim_08_tiger: 'tiger', anim_09_bear: 'bear', anim_10_frog: 'frog',
    anim_22_fox: 'toby', anim_24_panda: 'mimi'
  };
  Object.entries((Art && Art.animals) || {}).forEach(([id, animal]) => { if (animal.topic !== 'tales') CARD_CHARACTERS[animal.card] = id; });

  const WHO = {
    leo: { name: 'Leo', role: 'đội trưởng thích làm màu', rate: 0.95, pitch: 0.95, lines: ["Ta-da! I'm number one!", 'Follow me, team!', 'Look at my cool cape!'] },
    mimi: { name: 'Mimi', role: 'nghệ sĩ lơ mơ', rate: 0.65, pitch: 0.9, lines: ['Mmm, la la la.', 'Slow down, my friend.', 'This is my song.'] },
    toby: { name: 'Toby', role: 'thám tử láu cá', rate: 0.9, pitch: 1.05, lines: ['Aha! I found a clue!', 'Hmm, very interesting.', 'I see you!'] },
    lulu: { name: 'Lulu', role: 'siêu tăng động', rate: 1.1, pitch: 1.25, lines: ['Again! Again! Again!', 'Catch me if you can!', 'Faster! Faster!'] },
    ele: { name: 'Elephant', role: 'nhút nhát', rate: 0.65, pitch: 0.85, lines: ['Oh! Hello.', 'Ah, ah, achoo! Sorry!', 'You are so kind.'] },
    monkey: { name: 'Monkey', role: 'lém lỉnh', rate: 1, pitch: 1.15, lines: ['Hee hee! My banana!', 'Catch it!', 'Oops! It was not me!'] },
    dog: { name: 'Dog', role: 'lúc nào cũng mừng', rate: 1.05, pitch: 1.05, lines: ['Hello! Hello! Hello!', 'Throw the ball, please!', 'You are my best friend!'] },
    cat: { name: 'Cat', role: 'sang chảnh', rate: 0.82, pitch: 1.1, lines: ['I am the queen.', 'No photos, please.', 'You may pet me.'] },
    duck: { name: 'Duck', role: 'hay dỗi', rate: 1, pitch: 1.2, lines: ['Quack! Not funny!', 'Hmph! Go away!', 'Do not touch my boots!'] },
    tiger: { name: 'Tiger', role: 'mê võ', rate: 1, pitch: 0.9, lines: ['Hi-yah! I am strong!', 'One, two, three, kick!', 'Watch me!'] },
    bear: { name: 'Bear', role: 'hậu đậu', rate: 0.85, pitch: 0.8, lines: ['Oops! Where is my honey?', 'Yummy, yummy honey!', 'Sorry, little bee!'] },
    frog: { name: 'Frog', role: 'ham ăn', rate: 0.9, pitch: 0.8, lines: ['Yum! A fly!', 'One more, please!', 'I am still hungry!'] }
  };

  const characterFor = card => (card && CARD_CHARACTERS[card.id]) || '';

  // Topics drawn in storybook/<id>.js
  const TOPIC_FILES = [
    'pre_a1_montessori_sensory', 'pre_a1_practical_life', 'food_drinks', 'clothes', 'home', 'toys_play',
    'vehicles', 'nature_weather', 'actions_daily', 'a1_sports_music', 'a1_nature_botany', 'a1_crafts_diy',
    'sea_bugs', 'places', 'actions_play', 'feelings', 'opposites', 'space_magic', 'a2_shopping_cooking',
    'a2_jobs_city', 'a2_math_geometry', 'a2_geography_continents', 'b1_science_tech', 'b1_environment',
    'b1_lifestyle_travel', 'b1_communication', 'b1_media_arts', 'b1_health_medicine', 'b1_work_finance',
    'b1_history_culture', 'b1_ecology_biology', 'b1_inventors_engineering', 'b2_critical_thinking',
    'b2_society_community', 'b2_future_innovation', 'b2_academic_debate', 'b2_psychology_mind',
    'b2_economics_law', 'b2_earth_cosmos', 'b2_academic_verbs', 'b2_literature_rhetoric', 'b2_global_leadership'
  ];
  window.StorybookData = { CARD_CHARACTERS, WHO, TOPIC_FILES, characterFor };

  if (!Art || typeof document === 'undefined' || typeof document.getElementById !== 'function') return;

  const $ = id => document.getElementById(id);
  const calmQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isCalm = () => !!(calmQuery && calmQuery.matches);
  const isShown = el => el.isConnected && el.offsetParent !== null;

  /* ------------------------------------------------------------------
     Artwork that is downloaded per topic
     ------------------------------------------------------------------ */
  const PATIENCE = 4000; // after this the cards are shown without them
  const downloads = {};  // topic id -> promise while its file is on the way, true once it is here
  let topicOfCard = null;

  function topicOf(card) {
    if (!topicOfCard && typeof TOPICS_DATA !== 'undefined') topicOfCard = new Map(TOPICS_DATA.flatMap(t => t.cards.map(c => [c.id, t.id])));
    return (card && topicOfCard && topicOfCard.get(card.id)) || '';
  }

  /** Makes the characters of a topic file known, together with their colours. */
  function introduce(topicId) {
    const cast = Object.entries(Art.animals).filter(([, one]) => one.topic === topicId);
    cast.forEach(([id, one]) => { CARD_CHARACTERS[one.card] = id; });
    const style = document.createElement('style');
    style.textContent = cast.map(([id, one]) => `[data-ch="${ id }"] { --sb-tint: ${ one.tint }; --sb-word: ${ one.word }; }`).join('\n');
    document.head.appendChild(style);
  }

  function download(topicId) {
    if (!downloads[topicId]) {
      downloads[topicId] = new Promise(resolve => {
        const script = document.createElement('script');
        script.src = `storybook/${ topicId }.js`;
        script.onload = () => { introduce(topicId); downloads[topicId] = true; resolve(); };
        script.onerror = () => { script.remove(); delete downloads[topicId]; resolve(); }; // the next card tries again
        document.head.appendChild(script);
      });
    }
    return downloads[topicId];
  }

  /** Nothing when the pictures of these cards are here, otherwise a promise that they are, or that waiting is pointless. */
  function fetchArt(cards) {
    const missing = [...new Set(cards.map(topicOf))].filter(id => TOPIC_FILES.includes(id) && downloads[id] !== true);
    if (!missing.length) return null;
    return Promise.race([Promise.all(missing.map(download)), new Promise(resolve => setTimeout(resolve, PATIENCE))]);
  }

  /** A drawing that is here or on its way: the screen is dressed for it already. */
  const hasDrawing = card => !!characterFor(card) || !!downloads[topicOf(card)];

  /* ------------------------------------------------------------------
     Movement
     ------------------------------------------------------------------ */
  const FEET = '50% 100%';
  /** Frames written as [transform] or [transform, offset]. */
  const frames = (...list) => list.map(([transform, offset]) => (
    offset == null ? { transform, transformOrigin: FEET } : { transform, transformOrigin: FEET, offset }));

  function move(el, keyframes, duration, { times = 1, delay = 0 } = {}) {
    if (!el || isCalm() || typeof el.animate !== 'function') return;
    el.animate(keyframes, { duration, iterations: times, delay, easing: 'cubic-bezier(0.35, 0, 0.35, 1)' });
  }

  function hop(el, height = 16, times = 1, delay = 0) {
    move(el, frames(['none'], ['scale(1.07, 0.9)', 0.18], [`translateY(-${ height }%) scale(0.96, 1.05)`, 0.5], ['scale(1.06, 0.92)', 0.84], ['none']), 720, { times, delay });
  }

  /** Add a class for a while; calling again restarts the clock. */
  const classTimers = new WeakMap();
  function during(el, cls, ms) {
    if (!el) return;
    const timers = classTimers.get(el) || {};
    classTimers.set(el, timers);
    clearTimeout(timers[cls]);
    el.classList.add(cls);
    timers[cls] = setTimeout(() => el.classList.remove(cls), ms);
  }
  const lively = (el, ms) => during(el, 'is-lively', ms);
  const smileEyes = (el, ms) => during(el, 'is-joyful', ms);

  function gaze(el, x, y) {
    el.style.setProperty('--sb-look-x', `${ x.toFixed(1) }px`);
    el.style.setProperty('--sb-look-y', `${ y.toFixed(1) }px`);
  }

  /** The shy elephant sneezes: drops fly out of the trunk. */
  function sneeze(el) {
    if (isCalm() || !isShown(el)) return;
    const box = el.getBoundingClientRect();
    const reach = box.width * 0.5;
    for (let i = 0; i < 20; i++) {
      const drop = document.createElement('i');
      const size = box.width * (0.014 + (i % 4) * 0.008);
      const angle = -2.7 + (i % 11) * 0.16;
      const far = reach * (0.5 + (i % 5) * 0.14);
      const x = Math.cos(angle) * far;
      const y = Math.sin(angle) * far;
      drop.className = 'sb-drop';
      drop.style.cssText = `left:${ box.left + box.width * 0.11 }px;top:${ box.top + box.height * 0.24 }px;width:${ size }px;height:${ size }px;background:${ i % 2 ? '#8EDCF2' : '#5CC4E4' }`;
      document.body.appendChild(drop);
      drop.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${ x }px, ${ y }px)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${ x * 1.2 }px, ${ y + reach * 0.4 }px)`, opacity: 0 }
      ], { duration: 900, easing: 'ease-out' }).onfinish = () => drop.remove();
    }
  }

  /* Signature moves: what a character does when it is tapped or called by name */
  const MOVES = {
    leo(el) { // poses with sunglasses on
      lively(el, 2300);
      move(el, frames(['none'], ['scale(0.96, 1.05)', 0.12], ['scale(1.1) rotate(-3deg)', 0.3], ['scale(1.1) rotate(2deg)', 0.7], ['none']), 1500);
    },
    mimi(el) { // sways to her own music, eyes closed
      lively(el, 2600);
      smileEyes(el, 2600);
      move(el, frames(['none'], ['rotate(-5deg)'], ['none'], ['rotate(5deg)'], ['none']), 1300, { times: 2 });
    },
    toby(el) { // sneaks left and right
      lively(el, 1900);
      move(el, frames(['none'], ['translateX(-16%) scale(1.04, 0.86)', 0.22], ['translateX(-16%) scale(1.04, 0.86)', 0.36], ['translateX(13%) scale(1.04, 0.86)', 0.62], ['translateX(13%) scale(1.04, 0.86)', 0.76], ['none']), 1900);
    },
    lulu(el) { // two hops and a somersault
      lively(el, 1700);
      hop(el, 24, 2);
      move(el, frames(['none'], ['translateY(-104%) rotate(180deg)', 0.5], ['rotate(360deg)']), 760, { delay: 1440 });
    },
    ele(el) {
      lively(el, 1700);
      move(el, frames(['none'], ['rotate(3deg) scale(0.98, 1.03)', 0.3], ['rotate(5deg) scale(0.96, 1.05)', 0.55], ['rotate(-6deg) scale(1.05, 0.94)', 0.66], ['none']), 1500);
      setTimeout(() => sneeze(el), 950);
    },
    monkey(el) { // tosses the banana and giggles
      lively(el, 1500);
      move(el, frames(['none'], ['rotate(-7deg)'], ['none'], ['rotate(7deg)'], ['none']), 420, { times: 3 });
    },
    dog(el) { // too happy to sit still
      lively(el, 1900);
      hop(el, 9, 2);
      move(el, frames(['none'], ['translateX(-2%) rotate(-2.5deg)'], ['translateX(2%) rotate(2.5deg)'], ['none']), 170, { times: 4, delay: 1440 });
    },
    cat(el) { // turns her nose up
      lively(el, 2200);
      smileEyes(el, 2200);
      move(el, frames(['none'], ['rotate(-2deg) scale(0.99, 1.03)', 0.25], ['rotate(-2deg) scale(0.99, 1.03)', 0.75], ['none']), 2000);
    },
    duck(el) { // stamps its boots
      lively(el, 1300);
      move(el, frames(['none'], ['translateX(-3%) rotate(-4deg)'], ['translateX(3%) rotate(4deg)'], ['none']), 190, { times: 5 });
      move(el, frames(['none'], ['translateY(-9%)', 0.4], ['scale(1.06, 0.9)', 0.75], ['none']), 420, { delay: 950 });
    },
    tiger(el) { // hi-yah!
      lively(el, 1200);
      move(el, frames(['none'], ['translateX(-5%) scale(0.95, 1.03) rotate(-4deg)', 0.35], ['translateX(7%) scale(1.07, 0.95) rotate(5deg)', 0.5], ['translateX(6%) rotate(4deg)', 0.75], ['none']), 1000);
    },
    bear(el) { // wobbles while the honey pot slides over his eyes
      lively(el, 1900);
      move(el, frames(['none'], ['rotate(-6deg)', 0.2], ['rotate(5deg)', 0.42], ['rotate(-4deg)', 0.62], ['rotate(2deg)', 0.82], ['none']), 1700);
    },
    frog(el) { // snaps up the fly
      lively(el, 1100);
      move(el, frames(['none'], ['scale(1.06, 0.9)', 0.2], ['scale(0.96, 1.07)', 0.45], ['scale(1.05, 0.94)', 0.8], ['none']), 900);
      hop(el, 18, 1, 1000);
    }
  };
  /** Plays an `act` or `quirk` written as data in storybook-animals.js, -fruits.js, -people.js or -body.js. */
  function perform(el, { lively: busy, smile, look, hop: jump, steps, ms, times, delay, from = FEET }) {
    if (busy) lively(el, busy);
    if (smile) smileEyes(el, smile);
    if (look) gaze(el, ...look);
    if (jump) hop(el, ...jump);
    if (steps) move(el, steps.map(transform => ({ transform, transformOrigin: from })), ms, { times, delay });
  }

  function act(el) {
    if (!el) return;
    const id = el.dataset.ch;
    if (MOVES[id]) MOVES[id](el);
    else if (Art.animals[id]) perform(el, Art.animals[id].act);
  }

  /* Small habits while nobody is talking */
  const QUIRKS = {
    leo: el => lively(el, 1900),
    mimi: el => smileEyes(el, 1800),
    toby: el => { lively(el, 1500); gaze(el, -6, 1); setTimeout(() => gaze(el, 6, 0), 700); },
    lulu: el => hop(el, 18, 2),
    ele: el => { gaze(el, -4, 4); during(el, 'is-lively', 1300); },
    monkey: el => { gaze(el, 5, -4); lively(el, 1300); },
    dog: el => { lively(el, 1500); hop(el, 5, 2); },
    cat: el => smileEyes(el, 2000),
    duck: el => { lively(el, 900); move(el, frames(['none'], ['rotate(-4deg)'], ['rotate(4deg)'], ['none']), 260, { times: 2 }); },
    tiger: el => lively(el, 700),
    bear: el => { gaze(el, 6, -5); lively(el, 1500); },
    frog: el => lively(el, 1100)
  };

  function fidget(el) {
    const id = el.dataset.ch;
    if (QUIRKS[id]) QUIRKS[id](el);
    else if (Art.animals[id]) perform(el, Art.animals[id].quirk);
  }

  /* ------------------------------------------------------------------
     A character that talks, driven by the shared loop in mascot-actor.js
     ------------------------------------------------------------------ */
  const JOYFUL = new Set(['celebrate', 'music', 'love']);
  const BOUNCY = new Set(['greet', 'excited', 'celebrate', 'superstar', 'surprised']);

  class StoryActor {
    /** `leads` = false for the cast on the home page: only the one who was tapped talks. */
    constructor(root, id, leads = true) {
      this.root = root;
      this.leads = leads;
      this.visible = true;
      this.lockUntil = 0;
      this.restAt = 0;
      this.part = '';
      this.base = 'happy';
      this.mood = '';
      this.open = 0;
      this.setHost(id);
      if (typeof window.addMascotActor === 'function') window.addMascotActor(this);
    }

    setHost(id) {
      if (id === this.id) return;
      this.id = id;
      if (!this.root.matches('.sb-ch')) this.root.innerHTML = figure(id);
      this.el = this.root.matches('.sb-ch') ? this.root : this.root.querySelector('.sb-ch');
      this.jaw = this.el.querySelector('.sb-mo > g');
      this.applyEmotion(this.base, performance.now(), true);
    }

    get talks() { return this.leads || speaker === this.id; }

    setBase(name) {
      this.base = name || 'happy';
      this.applyEmotion(this.base);
    }

    settle() {
      this.restAt = Math.max(performance.now() + 700, this.lockUntil);
    }

    react(name, ms = 1800) {
      this.applyEmotion(name, 0, true);
      this.lockUntil = performance.now() + ms;
      this.restAt = this.lockUntil;
      if (name === 'superstar') act(this.el);
    }

    lookAt(x, y) { lookFrom(this.el, x, y); }

    applyEmotion(name, now, force = false) {
      if (!this.talks || (name === this.mood && !force)) return;
      this.mood = name;
      this.el.dataset.mood = name;
      this.el.classList.toggle('is-joyful', JOYFUL.has(name));
      if (name === 'encourage') move(this.el, frames(['none'], ['rotate(-4deg)'], ['rotate(4deg)'], ['none']), 380, { times: 2 });
      else if (BOUNCY.has(name)) hop(this.el, 9, name === 'celebrate' ? 3 : 1);
    }

    frame(now, dt, said) {
      const mine = said && this.talks;
      if (mine && said.newSentence && now > this.lockUntil) this.applyEmotion(this.part || said.newSentence.emotion);
      if (this.restAt && now > this.restAt) {
        this.restAt = 0;
        if (!said) this.applyEmotion(this.base);
      }
      this.open += ((mine ? said.open : 0) - this.open) * (1 - Math.exp(-dt * 26));
      const talking = this.open > 0.07;
      if (talking !== this.talking) {
        this.talking = talking;
        this.el.classList.toggle('is-talking', talking);
      }
      if (talking && this.jaw) this.jaw.style.transform = `scaleY(${ Math.min(1.05, 0.3 + this.open * 0.85).toFixed(2) })`;
    }
  }

  /** Markup of one character. `still` leaves out every idle movement (thumbnails). */
  function figure(id, { still = false } = {}) {
    let svg = Art.figure(id);
    const [, width, height] = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
    // The part that carries the meaning is drawn over the picture, which steps back meanwhile (storybook-meaning.js)
    const meaning = Art.meaning?.(id);
    if (meaning) svg = svg.replace(/^(<svg[^>]*>)([\s\S]*)<\/svg>\s*$/, (_, open, body) => `${ open }<g class="sb-mean-back">${ body }</g><g class="sb-mean">${ meaning }</g></svg>`);
    // --sb-ratio keeps wide animals inside the card, --sb-size draws small ones a little smaller
    const style = `--sb-ratio:${ (width / height).toFixed(2) };--sb-size:${ (Art.animals[id] || {}).size || 1 }`;
    return `<span class="sb-ch${ still ? ' is-still' : '' }" data-ch="${ id }" style="${ style }">${ svg }</span>`;
  }

  function mountActor(root, id, mood, leads = true) {
    let actor = root.__mascotActor;
    if (actor instanceof StoryActor) actor.setHost(id);
    else actor = new StoryActor(root, id, leads);
    if (mood) actor.setBase(mood);
    return actor;
  }

  /* ------------------------------------------------------------------
     Looking around: eyes follow the finger, otherwise wander
     ------------------------------------------------------------------ */
  let lastTouch = 0;

  function lookFrom(el, x, y) {
    const box = el.getBoundingClientRect();
    const dx = x - box.left - box.width / 2;
    const dy = y - box.top - box.height * 0.3;
    const far = Math.hypot(dx, dy) || 1;
    const pull = Math.min(1, far / 90);
    gaze(el, dx / far * 5 * pull, dy / far * 4.5 * pull);
  }

  const livelyOnScreen = () => [...document.querySelectorAll('.view-section.active .sb-ch:not(.is-still)')].filter(isShown);

  let gazeQueued = false;
  window.addEventListener('pointermove', e => {
    lastTouch = Date.now();
    if (gazeQueued || !document.body.classList.contains('sb-look')) return;
    gazeQueued = true;
    requestAnimationFrame(() => {
      gazeQueued = false;
      livelyOnScreen().forEach(el => lookFrom(el, e.clientX, e.clientY));
    });
  }, { passive: true });

  let lastQuirk = '';
  setInterval(() => {
    if (document.hidden || isCalm() || !document.body.classList.contains('sb-look')) return;
    const cast = livelyOnScreen();
    if (cast.some(el => el.classList.contains('is-talking'))) return;
    if (Date.now() - lastTouch > 2500) cast.forEach(el => gaze(el, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 4));
    const others = cast.filter(el => el.dataset.ch !== lastQuirk && !el.closest('.is-flipped, .is-leaving'));
    const next = others[Math.floor(Math.random() * others.length)];
    if (!next) return;
    lastQuirk = next.dataset.ch;
    fidget(next);
  }, 2700);

  /* ------------------------------------------------------------------
     Home scene
     ------------------------------------------------------------------ */
  let speaker = 'leo';       // who opens the mouth on the home page
  const turns = {};          // next line of each character
  let bubbleTimer = 0;

  // Every piece: x from the centre, y from the ground, width; first for wide, then for tall screens
  const at = (wide, tall) => ['x', 'y', 'w'].map((k, i) => `--${ k }:${ wide[i] };--t${ k }:${ tall[i] }`).join(';');
  const TREE = [[-820, 120, 1540], [-478, 430, 1540]];
  const PLAY = [[-428, 440, 170], [-86, 742, 172]];
  const CAST = [
    ['mimi', [-800, 36, 330], [-396, 150, 250]],
    ['lulu', [-480, 20, 212], [208, 150, 164]],
    ['leo', [-262, 34, 300], [-196, 40, 250]],
    ['toby', [150, 34, 322], [8, 60, 250]],
    ['duck', [560, 44, 236], [0, 0, 0]]
  ];
  const SIGNS = [
    ['cards', 'Thẻ từ', '#FFC83D', 'vocab', [-20, 428, 164], [-372, 512, 170]],
    ['film', 'Phim', '#FF9DB8', 'stories', [160, 442, 164], [-186, 486, 170]],
    ['story', 'Truyện', '#7CCBE8', 'books', [340, 440, 164], [16, 486, 170]],
    ['game', 'Trò chơi', '#B79BF0', 'games', [520, 452, 164], [202, 512, 170]]
  ];
  // Existing buttons that each sign presses, so opening a section works the same from both places
  const SIGN_TARGET = {
    vocab: ['hub-btn-vocab', 'little-btn-vocab'], stories: ['hub-btn-stories', 'little-btn-stories'],
    books: ['btn-home-open-books', 'little-btn-books'], games: ['hub-btn-games', 'little-btn-games']
  };
  const isLittle = () => document.body.classList.contains('little-kids-mode');

  function buildHomeScene() {
    const home = $('view-home');
    if (!home || $('sb-scene')) return;
    const scene = document.createElement('div');
    scene.className = 'sb-scene';
    scene.id = 'sb-scene';
    scene.innerHTML = `
      <img class="sb-meadow" src="assets/art/storybook/meadow.webp" alt="" draggable="false" />
      ${ window.StorySky.far() }
      <div class="sb-origin">
        <img class="sb-tree" src="assets/art/storybook/tree.webp" alt="" draggable="false" style="${ at(...TREE) }" />
        ${ window.StorySky.ground(at(...TREE)) }
        <button type="button" class="sb-play" id="sb-play" style="${ at(...PLAY) }"><span class="sb-round">${ Art.icon('play') }</span><em>Học tiếp</em></button>
        ${ SIGNS.map(([icon, label, color, key, wide, tall]) => `
        <button type="button" class="sb-sign" data-sign="${ key }" style="--c:${ color };${ at(wide, tall) }"><i aria-hidden="true"></i><span>${ Art.icon(icon) }</span><em>${ label }</em></button>`).join('') }
        ${ CAST.map(([id, wide, tall]) => `
        <button type="button" class="sb-ch${ tall[2] ? '' : ' is-wide-only' }" data-ch="${ id }" aria-label="${ WHO[id].name }, ${ WHO[id].role }" style="${ at(wide, tall) }">${ Art.figure(id) }</button>`).join('') }
      </div>
      ${ window.StorySky.near() }
      <div class="sb-bubble hidden" id="sb-bubble" role="status"><small></small><span></span></div>`;
    home.prepend(scene);
    window.StorySky.start(scene);

    const resize = () => {
      const { width, height } = scene.getBoundingClientRect();
      if (!width || !height) return;
      const tall = width < height - 56; // 56px of sky lie behind the header
      scene.classList.toggle('is-tall', tall);
      scene.style.setProperty('--u', `${ (tall ? Math.min((height - 56) / 1230, width / 800) : Math.min((height - 56) / 880, width / 1640)).toFixed(4) }px`);
    };
    if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(scene);
    else window.addEventListener('resize', resize);
    resize();

    scene.querySelectorAll('.sb-ch').forEach(el => new StoryActor(el, el.dataset.ch, false));
    scene.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.ch) chat(btn);
      else if (btn.dataset.sign) $(SIGN_TARGET[btn.dataset.sign][isLittle() ? 1 : 0])?.click();
      else if (btn.id === 'sb-play') continueLearning();
    });
  }

  /** The big play button: once a day the words to review, then the next step of the journey; little kids go on with their cards. */
  function continueLearning() {
    if (window.countReviewsWaiting?.()) $('btn-start-quest')?.click();
    else if (isLittle()) continueCards();
    else ($('btn-jus-continue-next') || $('hub-btn-vocab'))?.click();
  }

  /** The play button says what it opens (called by refreshQuestUI in quest.js). */
  function labelPlay(reviews) {
    const label = document.querySelector('#sb-play em');
    if (label) label.textContent = reviews ? `Ôn ${ reviews } từ` : 'Học tiếp';
  }

  function showBubble(el, text, ms) {
    const bubble = $('sb-bubble');
    const scene = $('sb-scene');
    if (!bubble || !scene) return;
    const who = WHO[el.dataset.ch];
    bubble.querySelector('small').textContent = `${ who.name } · ${ who.role }`;
    bubble.querySelector('span').textContent = text;
    bubble.classList.remove('hidden');
    const box = scene.getBoundingClientRect();
    const target = el.getBoundingClientRect();
    const middle = target.left - box.left + target.width / 2;
    const width = bubble.offsetWidth;
    const left = Math.max(8, Math.min(box.width - width - 8, middle - width / 2));
    bubble.style.left = `${ left }px`;
    // Below the chin, so it never covers the signs above the characters
    bubble.style.top = `${ Math.min(box.height - bubble.offsetHeight - 6, target.top - box.top + target.height * 0.6) }px`;
    bubble.style.setProperty('--tail', `${ Math.max(20, Math.min(width - 20, middle - left)) }px`);
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(hideBubble, ms);
  }

  function hideBubble() {
    clearTimeout(bubbleTimer);
    $('sb-bubble')?.classList.add('hidden');
  }

  /** Leo's first words use the child's name (written by refreshHomeHero in art.js). */
  const greeting = () => document.querySelector('#home-hero-mascot .hero-line-en')?.textContent || '';

  function chat(el) {
    const id = el.dataset.ch;
    const who = WHO[id];
    const turn = turns[id] || 0;
    turns[id] = turn + 1;
    const text = id === 'leo' && turn === 0 && greeting() ? greeting() : who.lines[(id === 'leo' ? Math.max(0, turn - 1) : turn) % who.lines.length];
    speaker = id;
    const shortest = 1300 + text.length * 65; // long enough to read, also on a device without a voice
    if (typeof window.speakEnglish === 'function') window.speakEnglish(text, who.rate, { pitch: who.pitch });
    showBubble(el, text, shortest + 1200);
    act(el);
    if (id === 'duck') window.AnimalSounds?.call(el); // the four friends only talk
  }

  /** Leo waves the child in once, without sound (browsers block sound before the first tap). */
  function welcome() {
    const leo = document.querySelector('#sb-scene [data-ch="leo"]');
    if (!leo || !isShown(leo) || !greeting()) return;
    showBubble(leo, greeting(), 5200);
    act(leo);
  }

  /* ------------------------------------------------------------------
     Icons and faces on the rest of the home page
     ------------------------------------------------------------------ */
  const HUB_ICONS = {
    vocab: ['cards', '#FFE3A0'], srs: ['memory', '#CFEBD6'], phonics: ['abc', '#E2D8FA'], writing: ['write', '#FFD9C4'], milestones: ['medal', '#D5DCF6'],
    stories: ['film', '#FFD6E2'], bedtime: ['sound', '#CFE3F6'], games: ['game', '#CDEBF4'], boardgames: ['chess', '#FFE3A0'], scavenger: ['camera', '#FFE0CC'], treehouse: ['tree', '#D9EFC2']
  };
  const LITTLE_ICONS = { trace: 'trace', books: 'story', vocab: 'cards', abc: 'abc', stories: 'film', games: 'game', bedtime: 'sound', scavenger: 'hunt' };
  const TOPIC_ICONS = { fruits_veggies: 'apple', colors_shapes: 'colors', numbers_time: 'numbers' };

  function dressHome() {
    Object.keys(HUB_ICONS).forEach(key => {
      const box = document.querySelector(`#hub-btn-${ key } .hub-icon-wrap`);
      const [icon, tint] = HUB_ICONS[key];
      if (box) box.innerHTML = `<span class="sb-hub-art" style="--c:${ tint }">${ Art.icon(icon) }</span>`;
    });
    Object.keys(LITTLE_ICONS).forEach(key => {
      const box = document.querySelector(`#little-btn-${ key } .lb-icon`);
      if (box) box.innerHTML = Art.icon(LITTLE_ICONS[key]);
    });
    document.querySelectorAll('#little-quick-topics [data-little-topic]').forEach(btn => {
      const id = btn.dataset.littleTopic;
      btn.firstElementChild.innerHTML = id === 'animals' ? Art.face('dog') : Art.icon(TOPIC_ICONS[id]);
    });
    [['home-tab-journey', 'map'], ['home-tab-library', 'shelf']].forEach(([id, icon]) => {
      const box = document.querySelector(`#${ id } .hmt-icon`);
      if (box) box.innerHTML = Art.icon(icon);
    });
    document.querySelectorAll('#progress-overview-card .m-icon').forEach((box, i) => {
      box.innerHTML = Art.icon(['cards', 'memory', 'medal', 'film'][i]);
    });
    document.querySelectorAll('[data-face]').forEach(box => { box.innerHTML = Art.face(box.dataset.face); });
    const tired = $('eye-break-leo');
    if (tired) mountActor(tired, 'leo', 'wave', false);
    const badge = document.querySelector('#btn-home-logo .mascot-badge');
    if (badge && !badge.querySelector('.sb-badge')) badge.insertAdjacentHTML('beforeend', `<span class="sb-badge">${ Art.face('leo') }</span>`);
  }

  /* ------------------------------------------------------------------
     Drawn signs in the place of emoji
     ------------------------------------------------------------------ */
  const EMOJI = Art.signs || [];
  const SIGN = EMOJI.length ? new RegExp(`(${ [...EMOJI].sort((a, b) => b.length - a.length).map(s => s.replace(/(.)(?=.)/gu, '$1\uFE0F?')).join('|') })\uFE0F?`, 'gu') : null;
  const KEEP_TEXT = 'script, style, textarea, svg, .sb-sg, .keep-emoji';

  /** Every emoji that has a drawing is replaced in this text; the rest of the text stays as it is. */
  function drawSign(textNode) {
    const text = textNode.nodeValue;
    SIGN.lastIndex = 0;
    if (!SIGN.test(text)) return;
    const parent = textNode.parentElement;
    if (!parent || parent.closest(KEEP_TEXT)) return;
    if (parent.closest('option')) { // lists of the device show text only
      const plain = text.replace(SIGN, '').replace(/ {2,}/g, ' ').trim();
      if (plain) textNode.nodeValue = plain;
      return;
    }
    const parts = document.createDocumentFragment();
    let from = 0;
    text.replace(SIGN, (found, name, at) => {
      const html = Art.sign(name);
      if (!html) return found;
      if (at > from) parts.append(text.slice(from, at));
      const sign = document.createElement('i');
      sign.className = html.includes('currentColor') ? 'sb-sg is-mark' : 'sb-sg';
      sign.setAttribute('aria-hidden', 'true');
      sign.innerHTML = html;
      parts.append(sign);
      from = at + found.length;
      return found;
    });
    if (!from) return;
    if (from < text.length) parts.append(text.slice(from));
    textNode.replaceWith(parts);
  }

  function drawSigns(root) {
    if (root.nodeType === Node.TEXT_NODE) return drawSign(root);
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest('script, style, svg, .sb-sg')) return undefined;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    texts.forEach(drawSign);
    return undefined;
  }

  /** The whole page now, and everything that is written later before it is painted. */
  function watchSigns() {
    if (!SIGN) return;
    drawSigns(document.body);
    if (typeof MutationObserver !== 'function') return;
    new MutationObserver(changes => changes.forEach(({ type, target, addedNodes }) => {
      if (type === 'characterData') { if (target.isConnected) drawSign(target); return; }
      addedNodes.forEach(node => { if (node.isConnected) drawSigns(node); });
    })).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /** The sign of a vocabulary topic, or its emoji. */
  const topicIcon = (topicId, emoji = '') => (Art.topicSign && Art.topicSign(topicId)) || emoji;

  /** The journey draws its placement card again and again, so its compass is swapped after each redraw. */
  function swapFaces(root) {
    const compass = root.querySelector('.jp-icon');
    if (compass && !compass.querySelector('.sb-icon')) compass.innerHTML = Art.icon('compass');
  }

  function watchHome() {
    const home = $('view-home');
    if (!home) return;
    swapFaces(home);
    if (typeof MutationObserver !== 'function') return;
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; swapFaces(home); });
    }).observe(home, { childList: true, subtree: true });
  }

  /* ------------------------------------------------------------------
     Which screens wear the storybook look
     ------------------------------------------------------------------ */
  /** Cards whose pictures appear together: the three of a Montessori lesson, one round of the listening quiz. */
  function cardsShownTogether() {
    if (typeof state === 'undefined' || !$('view-flashcard')?.classList.contains('active')) return null;
    if (state.activeMode === 'montessori') return state.montessori?.triad || [];
    return state.activeMode === 'quiz' ? state.quiz.pool : null;
  }

  /** Such a group is all storybook art or none of it is. */
  function isMixedGroup() {
    const cards = cardsShownTogether();
    return !!cards && !cards.every(hasDrawing);
  }

  function currentCardHasArt() {
    if (typeof state === 'undefined' || typeof getCurrentTopic !== 'function') return false;
    if (cardsShownTogether()) return !isMixedGroup();
    const topic = getCurrentTopic();
    return hasDrawing(topic && topic.cards[state.currentCardIndex]);
  }

  // Pages to look around in: a meadow lies along the bottom
  const FIELDS = ['view-vocab-hub', 'view-stories-hub', 'view-games-hub', 'view-books-hub', 'view-talk-studio', 'view-treehouse', 'view-stickers', 'view-milestones', 'view-scavenger', 'view-quest', 'view-tricky'];

  function sync() {
    const onHome = !!$('view-home')?.classList.contains('active');
    const deck = $('view-flashcard');
    const onCard = !!deck?.classList.contains('active') && currentCardHasArt();
    const review = $('view-srs'); // always in this look; cards without storybook art show their emoji
    const onReview = !!review?.classList.contains('active');
    document.body.classList.add('sb-look');
    document.body.classList.toggle('sb-home', onHome);
    document.body.classList.toggle('sb-field', FIELDS.some(id => $(id)?.classList.contains('active')));
    deck?.classList.toggle('sb-deck', onCard);
    review?.classList.toggle('sb-deck', onReview);
    if (onCard) deck.dataset.ch = state.activeMode === 'learn' ? characterFor(getCurrentTopic().cards[state.currentCardIndex]) : '';
    if (!onHome) hideBubble();
    else if (!WHO[speaker]) speaker = 'leo'; // a book or film had its own teller
  }

  /* ------------------------------------------------------------------
     A small picture of a word, anywhere in the app
     ------------------------------------------------------------------ */
  /** The still character of a card. Its topic may still be on the way: then the frame is filled when it arrives. */
  function picture(card) {
    const id = characterFor(card);
    if (id) return `<span class="sb-pic" data-ch="${ id }">${ figure(id, { still: true }) }</span>`;
    const topicId = topicOf(card);
    if (!TOPIC_FILES.includes(topicId)) return '';
    const sign = Art.sign ? Art.sign(card.emoji) : '';
    Promise.resolve(download(topicId)).then(() => {
      document.querySelectorAll(`.sb-pic.is-waiting[data-card="${ card.id }"]`).forEach(frame => {
        const drawn = characterFor(card);
        frame.classList.remove('is-waiting');
        if (drawn) frame.dataset.ch = drawn;
        frame.innerHTML = drawn ? figure(drawn, { still: true }) : sign || `<span class="pic-emoji">${ card.emoji }</span>`; // no connection
      });
    });
    return `<span class="sb-pic is-waiting" data-card="${ card.id }"></span>`;
  }

  /* ------------------------------------------------------------------
     Stages of the books and films: a place, characters and things
     ------------------------------------------------------------------ */
  /** A character that comes to life in wakeStage(), or the drawing of a thing. */
  function stagePicture(emoji, who = '') {
    if (who === 'rope_net') return `<span class="sb-prop">${ Art.net() }</span>`;
    const id = Art.castOf(emoji, who);
    if (id) return `<span class="sb-prop" data-actor="${ id }"></span>`;
    return `<span class="sb-prop sb-sg">${ Art.sign(emoji) || emoji }</span>`;
  }

  /** The characters of a stage start to move; `lead`, or the first of them, tells the story. */
  function wakeStage(root, lead = '') {
    const cast = [...root.querySelectorAll('[data-actor]')];
    cast.forEach(el => mountActor(el, el.dataset.actor, 'happy', false));
    if (cast.length) speaker = lead || cast[0].dataset.actor;
  }

  /** The tapped picture acts, and if it is a character it says the next words itself. */
  function cue(el) {
    const one = el.querySelector('.sb-ch');
    if (!one) return;
    speaker = one.dataset.ch;
    act(one);
    window.AnimalSounds?.call(one);
  }

  window.StoryLook = {
    characterFor,
    stagePicture,
    wakeStage,
    cue,
    lead: id => { if (id) speaker = id; },
    picture,
    fetchArt,
    sync,
    mountActor,
    act,
    figure,
    continueLearning,
    labelPlay,
    face: id => `<span class="sb-face">${ Art.face(id) }</span>`,
    topicIcon,
    /** Picture for a card with storybook art, or '' so the caller falls back to its own. */
    cardArt(card, { still = false } = {}) {
      const id = isMixedGroup() ? '' : characterFor(card);
      return id ? figure(id, { still }) : '';
    },
    cardFace(card) {
      const id = characterFor(card);
      return id ? window.StoryLook.face(id) : '';
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    buildHomeScene();
    dressHome();
    watchSigns();
    document.querySelectorAll('.view-section:not(#view-home, #view-flashcard, #view-srs)').forEach(view => view.classList.add('sb-page'));
    watchHome();
    sync();
    setTimeout(welcome, 700);
  });
})();
