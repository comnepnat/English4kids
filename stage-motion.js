/**
 * English4Kids - Stage Motion for the interactive story lessons
 *
 * Living backdrops (drifting camera + butterflies, bubbles, stars, music notes ...), objects
 * that move the way they do in real life (planes fly, frogs hop, cars drive), a sparkle
 * swoosh between scenes and star bursts for right answers. Pure CSS animation on
 * transform/opacity; everything is switched off by "prefers-reduced-motion" in styles.css.
 */
(function () {
  /* ------------------------------------------------------------------
     How each picture moves
     ------------------------------------------------------------------ */
  const MOTION_GROUPS = {
    fly:    '🦜🦋🐝✈️🚁🪁🎈🐦🦅🛩️🪶',
    launch: '🚀🛸',
    hop:    '🐵🐒🐰🐸🐥🐤🐣🦆🐱🐶🦊🐼🦁🐮🐷🐔🦌🧸🤖😊',
    walk:   '🦒🐘🐢🐻🦓🐴🐑',
    drive:  '🚗🚌🚒🚜🚕🚓🚲🚂🚚',
    swim:   '🐬🐳🐟🐠🐙🦈🤿🐡🐋',
    sway:   '🌳🌲🌴🌻🌿🌱🪴🌷🌸🌺🪸🍀🌾🎋',
    spin:   '☀️🌞⭐🌟✨🌍🌎🌏🪐⚙️♻️🧭🌐🎡',
    beat:   '💖❤️💛🎵🎶🎤🎸🥁🎺👏🏆⚡💡🤝',
    swing:  '⏰🎒🔬🧪🔍🧹🪣🔔🏮📸🎨🖌️'
  };
  const MOTION_BY_EMOJI = new Map();
  const bare = emoji => String(emoji || '').replace(/\uFE0F/g, '');
  const splitEmoji = str => (typeof Intl !== 'undefined' && Intl.Segmenter
    ? Array.from(new Intl.Segmenter().segment(str), s => s.segment)
    : Array.from(str.replace(/\uFE0F/g, '')));
  Object.keys(MOTION_GROUPS).forEach(kind => {
    splitEmoji(MOTION_GROUPS[kind]).forEach(e => MOTION_BY_EMOJI.set(bare(e), kind));
  });

  function motionFor(emoji) {
    return MOTION_BY_EMOJI.get(bare(emoji)) || 'bob';
  }

  /* ------------------------------------------------------------------
     Living backdrop
     ------------------------------------------------------------------ */
  const THEME_AMBIENT = {
    zoo: [['leaf', 6], ['butterfly', 2]],
    farm: [['petal', 6], ['butterfly', 2]],
    park: [['petal', 7], ['butterfly', 2]],
    weather: [['cloud', 3], ['leaf', 5]],
    eco: [['leaf', 7], ['butterfly', 1]],
    ocean: [['bubble', 13]],
    space: [['star', 16], ['comet', 1]],
    music: [['note', 8]],
    art: [['paint', 10]],
    city: [['cloud', 3], ['mote', 5]],
    future: [['mote', 12]],
    summit: [['mote', 10]]
  };
  const DEFAULT_AMBIENT = [['mote', 10]];
  const PAINTS = ['#F43F5E', '#F59E0B', '#22C55E', '#3B82F6', '#A855F7'];
  const WINGS = ['#F472B6', '#FBBF24', '#60A5FA'];
  const rand = (min, max) => min + Math.random() * (max - min);

  function buildParticle(kind, i, count) {
    const el = document.createElement('span');
    el.className = `amb amb-${ kind }`;
    const slot = ((i + Math.random()) / count) * 100;
    const slow = { cloud: [34, 52], butterfly: [15, 22], star: [2.2, 4.6], comet: [9, 9], leaf: [9, 15], petal: [9, 15] }[kind] || [7, 13];
    const dur = rand(slow[0], slow[1]);
    el.style.setProperty('--x', `${ slot.toFixed(1) }%`);
    el.style.setProperty('--y', `${ rand(4, kind === 'star' ? 74 : 42).toFixed(1) }%`);
    el.style.setProperty('--s', rand(0.65, 1.25).toFixed(2));
    el.style.setProperty('--drift', `${ rand(-46, 46).toFixed(0) }px`);
    el.style.animationDuration = `${ dur.toFixed(1) }s`;
    el.style.animationDelay = `${ (-Math.random() * dur).toFixed(1) }s`;
    if (kind === 'note') el.textContent = ['♪', '♫', '♬'][i % 3];
    if (kind === 'paint') el.style.background = PAINTS[i % PAINTS.length];
    if (kind === 'butterfly') {
      el.style.setProperty('--wing', WINGS[i % WINGS.length]);
      el.innerHTML = `
        <svg viewBox="-16 -14 32 28" aria-hidden="true">
          <g class="wing"><path d="M0 0 C-4 -13 -15 -13 -14 -4 C-13 2 -5 3 0 1 Z M0 1 C-6 2 -12 6 -8 10 C-4 13 0 7 0 2 Z"/></g>
          <g class="wing"><path d="M0 0 C4 -13 15 -13 14 -4 C13 2 5 3 0 1 Z M0 1 C6 2 12 6 8 10 C4 13 0 7 0 2 Z"/></g>
          <path d="M0 -6 V8 M0 -6 L-3 -11 M0 -6 L3 -11" stroke="#4C1D95" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        </svg>`;
    }
    return el;
  }

  function setTheme(layer, theme, density = 1) {
    if (!layer || layer.dataset.ambient === theme) return;
    layer.dataset.ambient = theme;
    layer.innerHTML = '';
    (THEME_AMBIENT[theme] || DEFAULT_AMBIENT).forEach(([kind, full]) => {
      const count = Math.max(1, Math.round(full * density));
      for (let i = 0; i < count; i++) layer.appendChild(buildParticle(kind, i, count));
    });
  }

  // Each scene is framed a little differently, so the backdrop glides like a camera move.
  const CAMERA_SHOTS = [[0, 0, 1.06], [-2.6, -1.6, 1.12], [2.4, -2.2, 1.14], [-1.4, 1.4, 1.1], [2.2, 0.8, 1.08]];
  function moveCamera(layer, sceneIndex) {
    if (!layer) return;
    const [x, y, zoom] = CAMERA_SHOTS[sceneIndex % CAMERA_SHOTS.length];
    layer.style.setProperty('--cam', `translate(${ x }%, ${ y }%) scale(${ zoom })`);
  }

  /* ------------------------------------------------------------------
     One-shot effects
     ------------------------------------------------------------------ */
  function addTemporary(parent, el, ms) {
    parent.appendChild(el);
    setTimeout(() => el.remove(), ms);
  }

  function swoosh(stage) {
    if (!stage) return;
    stage.querySelectorAll('.stage-swoosh').forEach(n => n.remove());
    const el = document.createElement('div');
    el.className = 'stage-swoosh';
    el.setAttribute('aria-hidden', 'true');
    addTemporary(stage, el, 900);
  }

  function burst(stage, target) {
    if (!stage || !target) return;
    const a = stage.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const el = document.createElement('div');
    el.className = 'stage-burst';
    el.setAttribute('aria-hidden', 'true');
    el.style.left = `${ b.left - a.left + b.width / 2 }px`;
    el.style.top = `${ b.top - a.top + b.height / 2 }px`;
    const total = 14;
    let html = '<i class="ring"></i>';
    for (let i = 0; i < total; i++) {
      const angle = (i / total) * Math.PI * 2 + rand(-0.15, 0.15);
      const far = rand(70, 135);
      html += `<b class="${ i % 3 === 0 ? 'is-dot' : '' }" style="--dx:${ (Math.cos(angle) * far).toFixed(0) }px;--dy:${ (Math.sin(angle) * far).toFixed(0) }px;--c:${ PAINTS[i % PAINTS.length] }">${ i % 3 === 0 ? '' : '★' }</b>`;
    }
    el.innerHTML = html;
    addTemporary(stage, el, 1000);
  }

  /* ------------------------------------------------------------------
     Objects jump when the narrator says their name
     ------------------------------------------------------------------ */
  let wordsByEmoji = null;
  const normalizeWord = w => String(w || '').toLowerCase().replace(/[’']s$/, '').replace(/[^a-z]/g, '').replace(/ies$/, 'y').replace(/s$/, '');

  function namesFor(emoji) {
    if (!wordsByEmoji) {
      if (typeof window.getAllVocabCards !== 'function') return [];
      wordsByEmoji = new Map();
      window.getAllVocabCards().forEach(card => {
        const key = bare(card.emoji);
        if (/\s/.test(card.en.trim())) return;
        if (!wordsByEmoji.has(key)) wordsByEmoji.set(key, new Set());
        wordsByEmoji.get(key).add(normalizeWord(card.en));
      });
    }
    return Array.from(wordsByEmoji.get(bare(emoji)) || []);
  }

  /** Make every named object under `root` that matches the spoken word jump. Returns the first one. */
  function cheerNamed(root, word) {
    const w = normalizeWord(word);
    if (!root || w.length < 3) return null;
    let first = null;
    root.querySelectorAll('[data-names]').forEach(el => {
      if (!el.dataset.names.split(' ').includes(w)) return;
      first = first || el;
      el.classList.remove('is-named');
      void el.offsetWidth;
      el.classList.add('is-named');
    });
    return first;
  }

  window.StageMotion = { motionFor, setTheme, moveCamera, swoosh, burst, namesFor, cheerNamed };
})();
