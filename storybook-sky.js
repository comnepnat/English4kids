/**
 * English4Kids - Living scenery of the home page
 *
 * By day: sun, drifting clouds, birds, butterflies, and grass that bends as the wind passes from left to right.
 * In the evening (by the clock of the device): moon, twinkling stars, a shooting star, fireflies and lit windows.
 * storybook.js puts the layers around the tree and the characters: `far` behind them, `ground` at their feet,
 * `near` in front. Nothing here can be tapped. All movement is in storybook.css: transform and opacity of whole
 * pictures, never of a part inside an SVG, so that slow tablets need not redraw anything. It rests while the scene is scrolled away and stays off with "prefers-reduced-motion".
 */
(() => {
  'use strict';

  const DAY = [5.5, 18]; // hours between which it is light

  // x from the centre, y from the ground, width; first for wide, then for tall screens (as in storybook.js)
  const at = (wide, tall) => ['x', 'y', 'w'].map((k, i) => `--${ k }:${ wide[i] };--t${ k }:${ tall[i] }`).join(';');
  /** The wind reaches things on the right a little later. */
  const wind = (wide, tall) => `${ at(wide, tall) };--late:${ (-6 + (wide[0] + 900) / 520).toFixed(2) }s`;

  /* ---------- Drawings ---------- */
  const ray = i => `<path d="M100 4l9 25H91z" transform="rotate(${ i * 30 } 100 100)"/>`;
  const SUN = `<svg class="sb-rays" viewBox="0 0 200 200" fill="#FFD766">${ Array.from({ length: 12 }, (_, i) => ray(i)).join('') }</svg>
    <svg class="sb-over" viewBox="0 0 200 200"><circle cx="100" cy="100" r="62" fill="#FFC83D"/><path d="M52 78a58 58 0 0 1 50-34" fill="none" stroke="#FFE596" stroke-width="10" stroke-linecap="round"/>
    <g fill="none" stroke="#9A5A1C" stroke-width="6" stroke-linecap="round"><path d="M72 98q8-10 16 0M112 98q8-10 16 0"/><path d="M84 116q16 17 32 0"/></g>
    <g fill="#FF9E5E"><ellipse cx="66" cy="115" rx="9" ry="6"/><ellipse cx="134" cy="115" rx="9" ry="6"/></g></svg>`;

  const MOON = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#FFF3C4" opacity=".13"/><circle cx="100" cy="100" r="78" fill="#FFF3C4" opacity=".13"/>
    <path d="M112 38a64 64 0 1 0 46 100 56 56 0 1 1-46-100z" fill="#FFE9A3"/><path d="M60 72a56 56 0 0 0 16 80" fill="none" stroke="#FFF7DA" stroke-width="9" stroke-linecap="round"/>
    <g fill="none" stroke="#9A7A3A" stroke-width="5" stroke-linecap="round"><path d="M66 104q8 8 17 0"/><path d="M80 130q8 6 15-1"/></g><ellipse cx="66" cy="121" rx="8" ry="5" fill="#FFC58A"/></svg>`;

  const CLOUD = `<svg viewBox="0 0 300 140"><path fill="#CFE8F4" d="M44 134a36 36 0 0 1-2-72 54 54 0 0 1 102-26 46 46 0 0 1 76 28 34 34 0 0 1 36 70z"/>
    <path fill="#FFFFFF" d="M46 124a33 33 0 0 1 0-64 54 54 0 0 1 100-24 45 45 0 0 1 72 30 32 32 0 0 1 32 58q-14-12-32-5-18-16-38-3-24-20-50 0-22-14-42 1-22-8-42 7z"/></svg>`;

  const BIRD = `<svg viewBox="0 0 120 90"><g fill="var(--b)"><path d="M8 40l26 6-20 14z"/>
    <path d="M24 50Q40 32 70 34q8-14 22-10 12 4 12 16 0 26-34 28-32 2-46-18z"/></g><path d="M44 64q14-10 40-10-10 14-24 14-10 0-16-4z" fill="#FFF6E3"/>
    <path d="M103 34l15 6-15 6z" fill="#F7A23B"/><circle cx="92" cy="36" r="4" fill="#28366B"/></svg>
    <svg class="sb-over sb-wing" viewBox="0 0 120 90"><path d="M76 46Q58 14 32 2q0 30 26 48z" fill="var(--b)"/><path d="M70 44Q56 24 42 16q4 18 18 30z" fill="#FFFFFF" opacity=".35"/></svg>`;

  const FLUTTER = `<svg class="sb-flap" viewBox="0 0 100 80"><path d="M50 40Q30 2 10 10q-8 18 10 30-14 6-8 22 18 12 38-22z" fill="var(--b)"/><circle cx="24" cy="24" r="6" fill="#FFFFFF" opacity=".8"/>
    <path d="M50 40Q70 2 90 10q8 18-10 30 14 6 8 22-18 12-38-22z" fill="var(--b)"/><circle cx="76" cy="24" r="6" fill="#FFFFFF" opacity=".8"/>
    <path d="M50 26v32" stroke="#28366B" stroke-width="6" stroke-linecap="round"/><path d="M49 26q-5-12-12-13M51 26q5-12 12-13" fill="none" stroke="#28366B" stroke-width="3" stroke-linecap="round"/></svg>`;

  const TUFT = `<svg viewBox="0 0 120 90"><path d="M44 90Q36 50 10 34q18 34 18 56zM76 90q6-42 34-58-14 34-14 58z" fill="var(--g2)"/><path d="M34 90Q34 40 26 14q26 34 28 76zM66 90q2-46 22-72-4 34 0 72z" fill="var(--g3)"/><path d="M46 90Q48 34 60 2q14 40 12 88z" fill="var(--g1)"/></svg>`;

  const flower = color => `<svg viewBox="0 0 100 160"><path d="M50 60Q46 110 52 160" fill="none" stroke="var(--g1)" stroke-width="6" stroke-linecap="round"/><path d="M51 128q24-26 40-16-10 24-40 24z" fill="var(--g2)"/>
    <g class="sb-petals" fill="${ color }">${ Array.from({ length: 7 }, (_, i) => `<ellipse cx="50" cy="24" rx="11" ry="20" transform="rotate(${ (i * 360 / 7).toFixed(1) } 50 46)"/>`).join('') }<circle cx="50" cy="46" r="12" fill="#FFC83D"/></g></svg>`;

  /* ---------- Where everything is ---------- */
  const CLOUDS = [[8, 250, 92, 0], [21, 170, 124, -52], [3, 190, 108, -84], [30, 130, 140, -20]]; // % from the top, width, seconds to cross, head start
  const STARS = Array.from({ length: 34 }, (_, i) => [(i * 37.7 + 4) % 100, (i * i * 7.3 + i * 5) % 52, 3 + (i * 7 % 4) * 1.5, -(i * 1.3 % 5)]);
  const GRASS = [ // behind the characters
    [[-868, 92, 84], [-420, 330, 60]], [[-610, 118, 70], [-300, 348, 54]], [[40, 128, 78], [150, 344, 60]],
    [[420, 118, 86], [330, 320, 64]], [[486, 66, 66], [-120, 330, 50]], [[806, 104, 90], [386, 210, 60]]
  ];
  const FLOWERS = [
    ['#FF9DB8', [-640, 58, 58], [-404, 372, 46]], ['#FFFFFF', [92, 84, 50], [292, 372, 44]], ['#B79BF0', [476, 104, 58], [104, 372, 42]],
    ['#FF8A5C', [842, 62, 56], [372, 350, 46]], ['#FFFFFF', [-846, 142, 44], [-214, 388, 38]]
  ];
  const FRONT = [ // at the very front, in the gaps between the characters
    [[-906, 2, 130], [-430, 8, 110]], [[-560, -4, 96], [-60, -2, 92]], [[78, -6, 104], [330, 6, 118]], [[470, 0, 110], [226, 0, 84]], [[800, -4, 140], [-240, 0, 80]]
  ];
  const FLIES = Array.from({ length: 11 }, (_, i) => [[-820 + i * 163, 60 + i * 83 % 260, 16], [-380 + i * 74, 40 + i * 97 % 420, 16], -(i * 1.7 % 7)]);
  // Windows and lanterns of the treehouse: centre and width in % of its picture, colour of the light
  const LAMPS = [[21.1, 55.8, 10, '#FFE38A'], [39.4, 55.8, 10, '#FFE38A'], [17.3, 52.2, 7, '#FF7A7A'], [23.7, 54.8, 7, '#FFD257'], [36.3, 50.2, 7, '#FFD257'], [42.4, 48.3, 7, '#FF7A7A']];

  const each = (list, html) => list.map(html).join('');
  const grass = list => each(list, ([wide, tall]) => `<span class="sb-sway" style="${ wind(wide, tall) }">${ TUFT }</span>`);

  /** Behind the tree. */
  const far = () => `
    <div class="sb-dusk"></div><div class="sb-zenith"></div>
    <div class="sb-stars">${ each(STARS, ([x, y, size, late]) => `<i style="left:${ x.toFixed(1) }%;top:${ y.toFixed(1) }%;width:${ size }px;height:${ size }px;animation-delay:${ late.toFixed(1) }s"></i>`) }<b></b></div>
    <div class="sb-origin"><span class="sb-sun" style="${ at([712, 694, 152], [266, 724, 124]) }">${ SUN }</span><span class="sb-moon" style="${ at([712, 694, 152], [266, 724, 124]) }">${ MOON }</span></div>
    <div class="sb-clouds">${ each(CLOUDS, ([top, width, cross, late]) => `<span style="top:${ top }%;--w:${ width };animation-duration:${ cross }s;animation-delay:${ late }s">${ CLOUD }</span>`) }</div>`;

  /** In front of the tree, behind the characters (inside their .sb-origin). */
  const ground = tree => `
    <span class="sb-glow" style="${ tree }">${ each(LAMPS, ([x, y, w, color], i) => `<i style="--b:${ color };left:${ x }%;top:${ y }%;width:${ w }%;animation-delay:${ -i * 0.8 }s"></i>`) }</span>
    ${ grass(GRASS) }${ each(FLOWERS, ([color, wide, tall]) => `<span class="sb-sway" style="${ wind(wide, tall) }">${ flower(color) }</span>`) }`;

  /** In front of everybody. */
  const near = () => `
    <div class="sb-birds">${ each([['#4E8FD6', 0, 0], ['#F2784B', -74, 46], ['#FFC83D', -146, 8]], ([color, x, y]) => `<span style="--b:${ color };--x:${ x };--y:${ y }">${ BIRD }</span>`) }</div>
    <div class="sb-origin is-near">${ grass(FRONT) }
      <span class="sb-flutter" style="--b:#FF9DB8;${ at([-150, 250, 46], [-330, 400, 44]) }">${ FLUTTER }</span><span class="sb-flutter is-second" style="--b:#8E7BEA;${ at([430, 220, 40], [120, 250, 40]) }">${ FLUTTER }</span>
      ${ each(FLIES, ([wide, tall, late]) => `<span class="sb-fly" style="${ at(wide, tall) };animation-delay:${ late.toFixed(1) }s"></span>`) }</div>`;

  function isNight(now = new Date()) {
    const hour = now.getHours() + now.getMinutes() / 60;
    return hour < DAY[0] || hour >= DAY[1];
  }

  function start(scene) {
    const look = () => document.body.classList.toggle('sb-night', isNight());
    look();
    setInterval(look, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
    if (typeof IntersectionObserver === 'function') {
      new IntersectionObserver(([entry]) => scene.classList.toggle('is-away', !entry.isIntersecting)).observe(scene);
    }
  }

  window.StorySky = { far, ground, near, start, isNight };
})();
