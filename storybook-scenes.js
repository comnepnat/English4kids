/**
 * English4Kids - Storybook artwork: small scenes with the cast.
 *
 * Covers of the eight games. Each one shows a friend busy with the game, on
 * plain colour shapes, drawn on a 480 x 200 stage.
 */
(() => {
  'use strict';

  const Art = window.StorybookArt;
  const D = Art.draw;
  const { p, el, at, ink } = D;
  const rr = (x, y, w, h, r) => `M${ x + r } ${ y }h${ w - 2 * r }q${ r } 0 ${ r } ${ r }v${ h - 2 * r }q0 ${ r } ${ -r } ${ r }h${ 2 * r - w }q${ -r } 0 ${ -r } ${ -r }v${ 2 * r - h }q0 ${ -r } ${ r } ${ -r }Z`;

  /** A character of the cast standing on the stage: feet at x, y; h units high. */
  const put = (id, x, y, h, flip = false) => {
    const drawing = Art.figure(id);
    const [, w0, h0] = drawing.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    const w = h * w0 / h0;
    const placed = drawing.replace('<svg ', `<svg x="${ (-w / 2).toFixed(1) }" y="${ -h }" width="${ w.toFixed(1) }" height="${ h }" overflow="visible" `);
    return `<g transform="translate(${ x } ${ y })${ flip ? ' scale(-1 1)' : '' }">${ placed }</g>`;
  };
  const hills = (sky, far, near) => p('M-200 0H680V240H-200Z', sky)
    + p('M-200 150Q-90 74 30 128Q150 60 270 122Q390 66 680 140V240H-200Z', far)
    + p('M-200 176Q120 142 240 164Q400 146 680 170V240H-200Z', near);
  const room = (wall, floor) => p('M-200 0H680V240H-200Z', wall) + p('M-200 158H680V240H-200Z', floor);
  const card = (x, y, r, c, inner = '') => `<g transform="translate(${ x } ${ y }) rotate(${ r })">${ p(rr(-31, -41, 62, 82, 12), '#fff') }${ p(rr(-25, -35, 50, 70, 8), c) }${ inner }</g>`;
  const star = (x, y, r, c = '#FFC83D') => p(Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI * i / 5, q = i % 2 ? r * 0.48 : r;
    return `${ i ? 'L' : 'M' }${ (x + q * Math.sin(a)).toFixed(1) } ${ (y - q * Math.cos(a)).toFixed(1) }`;
  }).join('') + 'Z', c, `stroke="${ c }" stroke-width="${ (r * 0.3).toFixed(1) }" stroke-linejoin="round"`);
  const letter = (x, y, r, c, ch) => `<g transform="translate(${ x } ${ y }) rotate(${ r })">${ p(rr(-24, -24, 48, 48, 11), c) }${ p(rr(-24, 14, 48, 10, 5), 'rgba(20,30,80,.16)') }<text y="13" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="36" fill="#fff">${ ch }</text></g>`;

  const COVERS = {
    memory: () => hills('#FFE9B0', '#FFD98A', '#F9C65B')
      + card(96, 118, -12, '#4C7FE0', star(0, 0, 17)) + card(172, 104, 5, '#4C7FE0', star(0, 0, 17))
      + card(384, 118, 11, '#FFF1C9', put('duck', 0, 26, 50))
      + put('toby', 278, 214, 196),
    match: () => hills('#CDE9FA', '#A9D8F2', '#8FCF6B')
      + ink('M150 96C214 40 266 150 330 92', 9, '#fff', 'stroke-dasharray="2 17"')
      + put('dog', 96, 196, 148) + p(rr(330, 60, 112, 64, 20), '#fff') + p(rr(348, 72, 76, 40, 12), '#FFF1C9')
      + '<text x="386" y="103" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="32" fill="#28366B">dog</text>'
      + el(150, 96, 9, 9, '#F2784B') + el(330, 92, 9, 9, '#F2784B'),
    balloon: () => hills('#FFD9E6', '#FFC3D8', '#9BD673')
      + D.balloon(86, 78, .62) + D.balloon(400, 70, .7, ['#7C5CD6', '#5E41B4']) + D.balloon(328, 116, .5, ['#FFC83D', '#E59E12'])
      + put('lulu', 214, 192, 178),
    sorting: () => room('#DDF3E7', '#B9E2C8')
      + el(84, 122, 17, 17, '#E8505B') + el(112, 114, 17, 17, '#F9A13B') + el(136, 124, 16, 16, '#8ACB4E') + D.toyBall(352, 122, .3) + star(386, 122, 15)
      + D.basket(110, 176, .86, ['#E7A64B', '#C27F2A']) + D.basket(366, 176, .86, ['#4C7FE0', '#2F5BB4'])
      + put('mimi', 240, 204, 180),
    wordbuilder: () => room('#E3DEFB', '#C6BCF3')
      + letter(80, 150, -8, '#E8505B', 'c') + letter(136, 140, 6, '#4C7FE0', 'a') + letter(192, 150, -4, '#E8505B', 't')
      + put('cat', 308, 206, 184) + letter(408, 148, 10, '#4C7FE0', 'o'),
    sentence: () => hills('#EADCFB', '#D7C1F5', '#A9DB7E')
      + put('leo', 128, 224, 206) + put('ele', 384, 200, 142)
      + p(rr(196, 18, 104, 46, 22), '#fff') + p('M206 56L190 76L228 62Z', '#fff')
      + ink('M216 41H232M244 41H280', 9, '#B79BF0') + p(rr(226, 76, 76, 38, 18), '#28366B') + p('M282 106L306 122L266 112Z', '#28366B') + ink('M244 95H284', 8, '#fff'),
    caro: () => {
      const g = [0, 1, 2, 3].map(i => `M${ 154 + i * 44 } 26V158M154 ${ 26 + i * 44 }H286`).join('');
      const o = (c, r) => D.ring(176 + c * 44, 48 + r * 44, 12, '#4C7FE0', 8);
      const x = (c, r) => ink(`M${ 164 + c * 44 } ${ 36 + r * 44 }l24 24m0-24l-24 24`, 8, '#F2574B');
      return hills('#FFD9D4', '#FFC1B8', '#9BD673') + p(rr(140, 12, 160, 160, 20), '#fff') + ink(g, 4, '#D5DDEF')
        + x(0, 0) + x(1, 1) + x(2, 2) + o(1, 0) + o(0, 1) + o(2, 0) + put('frog', 74, 200, 108) + put('duck', 382, 202, 136);
    },
    chess: () => {
      const tiles = Array.from({ length: 22 }, (_, i) => p(`M${ -120 + i * 34 } 168h34v32h-34Z`, i % 2 ? '#8A5A34' : '#F4E3C4')).join('');
      const pawn = (x, s, c, d) => at(x, 170, s, el(0, -92, 24, 24, c) + p('M-22 -70H22L12 -58Q14 -28 32 -12H-32Q-14 -28 -12 -58Z', c) + p(rr(-38, -14, 76, 16, 8), d));
      const rook = (x, s, c, d) => at(x, 170, s, p('M-32 -112H-16V-100H-8V-112H8V-100H16V-112H32V-84L20 -74V-14H-20V-74L-32 -84Z', c) + p(rr(-40, -16, 80, 18, 8), d));
      return p('M-200 0H680V240H-200Z', '#FFE3B8') + tiles + p('M-200 200H680V240H-200Z', '#6E4424')
        + rook(76, .95, '#FFFFFF', '#D5DDEF') + pawn(148, .8, '#FFFFFF', '#D5DDEF')
        + pawn(344, .8, '#3A4A86', '#28366B') + rook(412, .95, '#3A4A86', '#28366B') + put('ele', 246, 176, 134);
    }
  };

  /** Things of the treehouse shop whose emoji shows something else. */
  const WORN = {
    dec_swing: () => ink('M24 0V74M76 0V74', 6, '#D9A55A') + p(rr(10, 70, 80, 14, 7), '#A9683A') + p(rr(10, 78, 80, 6, 3), '#7E4A26'),
    acc_wizard: () => p('M50 6L84 84H16Z', '#5E41B4') + p('M50 6L34 84H16Z', '#4A3196') + el(50, 86, 46, 11, '#7C5CD6') + p('M20 74Q50 86 80 74L84 84Q50 97 16 84Z', '#FFC83D') + star(54, 52, 9),
    acc_cape: () => p('M32 4C18 34 8 66 2 98Q14 90 22 97Q32 88 42 97Q50 89 58 97Q68 88 78 97Q86 90 98 98C92 66 82 34 68 4Z', '#E23B4E') + p('M32 4C18 34 8 66 2 98Q14 90 22 97Q26 50 38 6Z', '#B92438')
  };

  Art.put = put;
  Art.worn = id => WORN[id] ? `<svg class="sb-worn" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${ WORN[id]() }</svg>` : '';
  Art.covers = Object.keys(COVERS);
  Art.cover = name => COVERS[name]
    ? `<svg class="sb-cover" viewBox="0 0 480 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${ COVERS[name]() }</svg>`
    : '';
})();
