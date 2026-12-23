/**
 * English4Kids - Storybook artwork: the toolbox for the topics in storybook/<topic id>.js
 *
 * Those files are downloaded when their topic is opened (see StoryLook.load in storybook.js) and draw with:
 * - a cast of children and grown-ups who come back on many cards: person(x, y, size, NAM, { l, r, mouth… })
 * - things that turn up everywhere (house, book, laptop, tree…): thing(x, y, size, colours)
 * - speech and thought bubbles, round backdrops and a few letters
 * - guest(id, x, y, height): a character of another card as an extra
 *
 * Art.topic(topicId) returns add(card, face, move, tint, word, draw): the ending of the card id, the square
 * that shows the face, how it moves, the soft colour behind it, the colour of the word and the drawing.
 */
(function () {
'use strict';

const Art = (typeof window !== 'undefined' && window.StorybookArt) || (typeof require === 'function' && require('./storybook-everyday.js'));

const { p, ink, el, g, leafy, round, svg, turn, leaf, shoe, heart, starAt, dots, at, SKIN, INK, bow, mug, limb, fist, drop, flower, digit, cloud, zig,
  rr, slab, head, under, trousers, torso, bareLegs, shoes, palm, openPalm, sleeve, bare, sparkle, poly } = Art.draw;

/* ---- Colours: [main, shade] ---- */
const RED = ['#F0405A', '#C22240'], BLUE = ['#2F80E0', '#1F5FB4'], SKY = ['#5CC4E4', '#3493BE'], GREEN = ['#45B04A', '#2C8A38'], LIME = ['#8ADB5C', '#5BB840'], YEL = ['#FFC83D', '#E09A0C'],
  ORG = ['#FF8A1E', '#DB6A08'], PUR = ['#8A4CD0', '#6A34AC'], LILAC = ['#B79BF0', '#8F6FD0'], TEAL = ['#12A5A0', '#0B7C78'], PINK = ['#FF8FB8', '#EC6A9A'], BRN = ['#A5673C', '#7A4A2A'],
  WOOD = ['#E8B46A', '#C98A3C'], GRY = ['#C9D6EA', '#8E9BB8'], WHT = ['#FFFFFF', '#DCE6F5'], BLK = ['#3A3550', '#241F36'], NVY = ['#2F57C0', '#22408F'], CRM = ['#FFF1D0', '#EBD2A0'], MINT = ['#8FE0C0', '#5CC0A0'];
const SH = ['#2B2B3E', '#1C1622', '#fff'];

/* ---- The cast ---- */
const look = (skin, hair, top, legs, sh = SH, tall = 0) => ({ skin, hair, top, legs, sh, tall });
const BLACK = ['#2F2838', '#1C1622'], BROWN = ['#7A3E2A', '#5A2A1C'], GINGER = ['#E0742E', '#B8541A'], SILVER = ['#EEF1F8', '#CDD5E6'];
const NAM = look('light', ['spiky', ...BLACK], BLUE, NVY, ['#F0405A', '#C22240', '#fff']), MAI = look('light', ['long', ...BLACK], RED, PINK, ['#FFC83D', '#E09A0C', '#fff']),
  BI = look('tan', ['bowl', ...BROWN], GREEN, WOOD, ['#2F80E0', '#1F5FB4', '#fff']), SU = look('tan', ['bun2', ...BLACK], YEL, PUR, ['#F0405A', '#C22240', '#fff']),
  TOM = look('light', ['quiff', ...GINGER], ORG, TEAL, SH), ANA = look('light', ['part', ...GINGER], TEAL, YEL, ['#8A4CD0', '#6A34AC', '#fff']),
  KEN = look('deep', ['curly', ...BLACK], LIME, BLUE, ['#fff', '#DCE6F5', '#F0405A']), ZOE = look('brown', ['bob', ...BROWN], PUR, SKY, ['#FF8FB8', '#EC6A9A', '#fff']);
const DAD = look('light', ['short', ...BLACK], SKY, NVY, SH, 1), MUM = look('light', ['bob', ...BROWN], PINK, PUR, ['#C22240', '#8E1F33', '#fff'], 1), ONG = look('tan', ['tufts', ...SILVER], TEAL, BRN, SH, 1),
  BA = look('tan', ['bun2', ...SILVER], LILAC, PUR, ['#7A4A2A', '#5A2A1C', '#fff'], 1), MAN = look('deep', ['short', ...BLACK], ORG, BLK, SH, 1), LADY = look('brown', ['long', ...BLACK], YEL, TEAL, SH, 1), BOSS = look('light', ['quiff', ...BROWN], BLK, BLK, SH, 1);

/**
 * A whole person standing on 0,0 (between the feet), 430 high for a child and 480 for a grown-up.
 * Arms l and r: 'up', 'hip', 'down' or [x, y, what the hand holds, bend], measured from the feet.
 */
const person = (x, y, s, who, o = {}) => {
  const { skin, hair, top, legs, sh, tall } = { ...who, ...o }, t = tall ? -296 : -236, hy = tall ? -372 : -316, hs = tall ? .95 : 1.06, w = tall ? 66 : 62;
  const arm = (m, how) => {
    if (!how) return '';
    const ax = m * (w - 8), ay = t + 26, col = m < 0 ? top[1] : top[0], cls = m < 0 ? 'arml' : 'arm';
    if (how === 'up') return g(cls, `${ ax }px ${ ay }px`, bare(`M${ ax } ${ ay }C${ ax + m * 44 } ${ ay + 6 } ${ ax + m * 68 } ${ ay - 24 } ${ ax + m * 62 } ${ ay - 68 }`, skin) + sleeve(`M${ ax } ${ ay - 2 }C${ ax + m * 16 } ${ ay + 3 } ${ ax + m * 28 } ${ ay + 2 } ${ ax + m * 38 } ${ ay - 5 }`, col, 29) + openPalm(ax + m * 62, ay - 82, skin, m * 10));
    if (how === 'hip') return bare(`M${ ax } ${ ay }C${ ax + m * 56 } ${ ay + 14 } ${ ax + m * 58 } ${ ay + 62 } ${ ax + m * 8 } ${ ay + 82 }`, skin) + sleeve(`M${ ax } ${ ay - 2 }L${ ax + m * 28 } ${ ay + 14 }`, col, 29) + palm(ax + m * 6, ay + 82, skin, 14);
    if (how === 'down') return bare(`M${ ax } ${ ay }Q${ ax + m * 24 } ${ ay + 50 } ${ ax + m * 18 } ${ ay + 104 }`, skin) + sleeve(`M${ ax } ${ ay - 2 }L${ ax + m * 16 } ${ ay + 34 }`, col, 29) + palm(ax + m * 18, ay + 110, skin, 14);
    const [tx, ty, held = '', bend = 26, over = ''] = how, cx = (ax + tx) / 2 + m * bend, cy = (ay + ty) / 2 + bend, l = Math.hypot(cx - ax, cy - ay) / 30 || 1;
    return g(cls, `${ ax }px ${ ay }px`, bare(`M${ ax } ${ ay }Q${ cx } ${ cy } ${ tx } ${ ty }`, skin) + sleeve(`M${ ax } ${ ay - 2 }L${ (ax + (cx - ax) / l).toFixed(1) } ${ (ay + (cy - ay) / l).toFixed(1) }`, col, 29) + (held && at(tx, ty, 1, held)) + palm(tx, ty, skin, 15) + (over && at(tx, ty, 1, over)));
  };
  // Legs in motion: stride: [[knee x, y, foot x, y, turn of the shoe], the same for the front leg]
  const moving = o.stride && (() => {
    const hipY = t + (tall ? 162 : 126), draw = i => {
      const [kx, ky, fx, fy, r = 0] = o.stride[i], hx = i ? 18 : -18, mid = tall ? .92 : .5;
      return ink(`M${ hx } ${ hipY }Q${ kx } ${ ky } ${ fx } ${ fy }`, tall ? 32 : 20, tall ? legs[1 - i] : SKIN[skin][1 - i]) +
        (tall || o.skirt ? '' : ink(`M${ hx } ${ hipY }L${ (hx + (kx - hx) * mid).toFixed(1) } ${ (hipY + (ky - hipY) * mid).toFixed(1) }`, 42, legs[1 - i])) + turn(r, fx, fy, shoe(fx, fy + 22, 1, ...sh));
    };
    return g('late', `0px ${ hipY }px`, draw(0) + draw(1)) + p(rr(-w + 7, hipY - 22, w * 2 - 14, 40, 14), legs[0]) + (o.skirt ? p(`M${ -w + 8 } ${ hipY - 24 }H${ w - 8 }L${ w + 34 } ${ hipY + 46 }Q0 ${ hipY + 74 } ${ -w - 34 } ${ hipY + 46 }Z`, legs[0]) : '');
  })();
  const body = moving || (o.skirt ? bareLegs(0, 27, -70, 0, skin) + shoes(0, 27, 0, ...sh) + p(`M${ -w + 8 } ${ t + 104 }H${ w - 8 }L${ w + 26 } -62Q0 -44 ${ -w - 26 } -62Z`, legs[0]) + p(`M${ -w + 8 } ${ t + 104 }H${ -w * .3 }L${ -w * .5 } -53Q${ -w } -54 ${ -w - 26 } -62Z`, legs[1])
    : tall ? shoes(0, 34, 0, ...sh) + trousers(0, t + 146, w - 5, -26, ...legs, 2) : bareLegs(0, 27, t + 168, 0, skin) + shoes(0, 27, 0, ...sh) + trousers(0, t + 116, w - 5, t + 182, ...legs, 3));
  return at(x, y, s, o.back || '', /bob|long/.test(hair[0]) ? under(0, hy, hs, hair) : '', body, torso(0, t, w, w - 5, t + (tall ? 164 : 132), ...top), p(`M-24 ${ t - 2 }Q0 ${ t + 26 } 24 ${ t - 2 }Z`, SKIN[skin][1]),
    o.mid || '', o.late ? '' : arm(-1, o.l) + arm(1, o.r), head(0, hy, hs, skin, hair, o), o.late ? arm(-1, o.l) + arm(1, o.r) : '', o.front || '');
};
/** Only the head, for portraits, crowds and faces in a window. */
const face = (x, y, s, who, o = {}) => (/bob|long/.test(who.hair[0]) ? under(x, y, s, who.hair) : '') + head(x, y, s, o.skin2 || who.skin, who.hair, o);
/** A character of another card as an extra: it stays quiet while the main character talks. */
const guest = (id, x, y, h) => {
  const pic = Art.figure(id), [, w, t] = /viewBox="0 0 (\d+) (\d+)"/.exec(pic), k = h / t;
  return `<g class="sb-guest">${ pic.replace(/<svg [^>]*>/, `<svg x="${ (x - w * k / 2).toFixed(1) }" y="${ (y - h).toFixed(1) }" width="${ (w * k).toFixed(1) }" height="${ h }" viewBox="0 0 ${ w } ${ t }" overflow="visible">`) }</g>`;
};


/* ---- Limbs of things with a face: colours are pairs, the left side is darker ---- */
const stand = (x, d, top, y, c, shoe2 = BLK) => limb(`M${ x - d } ${ top }V${ y - 26 }M${ x + d } ${ top }V${ y - 26 }`, c[1]) + shoes(x, d, y, ...shoe2, '#fff');
const cheer = (xl, xr, y, c, w = 17) => Art.draw.upL(xl, y, c[1], w) + Art.draw.upR(xr, y, c[0], w);
const akimbo = (xl, xr, y, c, w = 17) => Art.draw.hipL(xl, y, c[1], w) + Art.draw.hipR(xr, y, c[0], w);
const fluff = (x, y, rx, ry, n, puffy, c, shade) => p(leafy(round(x, y, rx, ry, n), puffy), c) + (shade ? el(x - rx * .42, y + ry * .1, rx * .5, ry * .8, shade) + el(x + rx * .02, y, rx * .72, ry * .88, c) : '');

/* ---- Words, bubbles, backdrops ---- */
const word = (x, y, size, text, c = INK, r = 0) => `<text x="${ x }" y="${ y }" font-size="${ size }" fill="${ c }" text-anchor="middle" font-weight="800" style="font-family:var(--font-display,sans-serif)"${ r ? ` transform="rotate(${ r } ${ x } ${ y })"` : '' }>${ text }</text>`;
const says = (x, y, w, h, tx, ty, ...inner) => g('spot', `${ tx }px ${ ty }px`, p(`M${ x + w / 2 - 16 } ${ y + h - 6 }L${ tx } ${ ty }L${ x + w / 2 + 16 } ${ y + h - 6 }Z`, '#fff') + p(rr(x, y, w, h, 26), '#fff') + inner.join(''));
const thinks = (x, y, w, h, tx, ty, ...inner) => { // three dots lead from tx,ty to the bubble
  const cx = x + w / 2, by = y + h - 8, dot = (k, r) => el(tx + (cx - tx) * k, ty + (by - ty) * k, r, r * .9, '#fff');
  return g('float', `${ cx }px ${ y + h }px`, dot(.12, 7) + dot(.4, 10) + dot(.72, 14) + p(leafy([[x + w * .1, y + h * .86], [x, y + h * .5], [x + w * .12, y + h * .14], [x + w * .5, y], [x + w * .88, y + h * .14], [x + w, y + h * .5], [x + w * .9, y + h * .86], [x + w * .5, y + h]], [w * .07, w * .07, w * .08, w * .08, w * .07, w * .07, w * .08, w * .08]), '#fff') + inner.join(''));
};
const disc = (x, y, r, c, ground, k = .55) => el(x, y, r, r, c) + (ground ? p(`M${ (x - r * Math.cos(Math.asin(k))).toFixed(1) } ${ y + r * k }A${ r } ${ r } 0 0 0 ${ (x + r * Math.cos(Math.asin(k))).toFixed(1) } ${ y + r * k }Q${ x } ${ y + r * (k - .14) } ${ (x - r * Math.cos(Math.asin(k))).toFixed(1) } ${ y + r * k }Z`, ground) : '');
const tick = (x, y, s, c = '#45B04A') => ink(`M${ x - 17 * s } ${ y }l${ 12 * s } ${ 14 * s }l${ 24 * s }-${ 30 * s }`, 11 * s, c);
const nope = (x, y, s, c = '#F0303A') => ink(`M${ x - 13 * s } ${ y - 13 * s }l${ 26 * s } ${ 26 * s }m0-${ 26 * s }l-${ 26 * s } ${ 26 * s }`, 11 * s, c);
const asks = (x, y, s, c = '#2F80E0') => at(x, y, s, ink('M-13-14C-13-36 17-36 17-14C17 2 2 2 2 18', 10, c) + el(2, 35, 6.5, 6.5, c));
const wow = (x, y, s, c = '#F0405A') => at(x, y, s, ink('M0-34V6', 11, c) + el(0, 26, 7, 7, c));
const arrow = (x, y, len, r = 0, c = '#F0405A', w = 14) => turn(r, x, y, ink(`M${ x } ${ y }H${ x + len }M${ x + len - w * 1.5 } ${ y - w * 1.5 }L${ x + len } ${ y }L${ x + len - w * 1.5 } ${ y + w * 1.5 }`, w, c));
const zaps = (x, y, r, c = '#FFC83D', n = 8, w = 7) => ink(Array.from({ length: n }, (_, i) => { const a = i * Math.PI * 2 / n; return `M${ (x + Math.cos(a) * r).toFixed(1) } ${ (y + Math.sin(a) * r).toFixed(1) }L${ (x + Math.cos(a) * r * 1.24).toFixed(1) } ${ (y + Math.sin(a) * r * 1.24).toFixed(1) }`; }).join(''), w, c);
const zed = (x, y, s, c = '#7F8BD8') => ink(`M${ x - 11 * s } ${ y - 13 * s }h${ 22 * s }l-${ 22 * s } ${ 26 * s }h${ 22 * s }`, 6.5 * s, c);
const tune = (x, y, s, c = '#8A4CD0') => at(x, y, s, el(-14, 24, 11, 8.5, c, -18) + el(20, 18, 11, 8.5, c, -18) + ink('M-5 22V-22L29-28V16', 5, c) + ink('M-5-18L29-24', 10, c));
const puff = (x, y, s, c = '#E6EDF7') => at(x, y, s, el(-22, 4, 18, 16, c) + el(2, -8, 22, 20, c) + el(26, 4, 18, 15, c) + el(2, 8, 28, 13, c));
const speed = (x, y, n = 3, len = 60, c = '#C9D6EA') => ink(Array.from({ length: n }, (_, i) => `M${ x + (i % 2) * 14 } ${ y + i * 24 }h${ len - (i % 2) * 20 }`).join(''), 8, c);

/* ---- Things: middle at x,y and about 100 across at size 1 ---- */
const T = (draw, colours) => (x, y, s = 1, c = colours, ...more) => at(x, y, s, draw(c, ...more));
const things = {
  book: T(([c, d], pic = '') => p('M-42-54H40V50H-42Z', '#fff') + ink('M40 40H-34M40 46H-34', 2.4, '#C9D6EA') + p(rr(-46, -58, 80, 104, 6), c) + p('M-46-52Q-46-58-40-58H-30V46H-40Q-46 46-46 40Z', d) + (pic || p(rr(-18, -40, 40, 22, 4), '#fff')), BLUE),
  openBook: T(([c, d]) => p('M-76-30Q-38-46 0-26Q38-46 76-30V38Q38 24 0 42Q-38 24-76 38Z', c) + p('M-68-38Q-34-50 0-30V34Q-34 18-68 30Z', '#EEF3FB') + p('M68-38Q34-50 0-30V34Q34 18 68 30Z', '#fff') + ink('M-56-20Q-34-28-14-18M-56-4Q-34-12-14-2M56-20Q34-28 14-18M56-4Q34-12 14-2M56 12Q34 4 14 14', 4, '#C9D6EA') + ink('M0-30V38', 3, d), RED),
  paper: T(([c, d], n = 4) => p('M-36-50H20L38-32V50H-36Z', c) + p('M20-50L38-32H20Z', d) + ink(Array.from({ length: n }, (_, i) => `M-22 ${ -22 + i * 17 }H${ i === n - 1 ? 4 : 24 }`).join(''), 5, d), WHT),
  phone: T(([c, d], pic = '') => slab(-30, -54, 60, 108, 12, c, d, 6) + p(rr(-23, -42, 46, 80, 4), '#D9F1FB') + el(0, 46, 4, 4, '#fff') + pic, BLK),
  laptop: T(([c, d], pic = '') => slab(-62, -52, 124, 80, 8, c, d, 8) + p(rr(-54, -45, 108, 66, 4), '#D9F1FB') + pic + p('M-74 28H74L84 42Q84 48 78 48H-78Q-84 48-84 42Z', c) + p('M-84 42Q-84 48-78 48H78Q84 48 84 42Z', d), GRY),
  screen: T(([c, d], pic = '') => p('M-14 40H14L20 62H-20Z', d) + ink('M-32 62H32', 8, d) + slab(-76, -58, 152, 102, 10, c, d, 10) + p(rr(-66, -49, 132, 82, 5), '#D9F1FB') + pic, BLK),
  camera: T(([c, d]) => p(rr(-26, -48, 52, 24, 8), d) + slab(-54, -34, 108, 74, 14, c, d) + el(4, 4, 29, 29, '#fff') + el(4, 4, 21, 21, '#2B2B3E') + el(4, 4, 11, 11, '#5CC4E4') + el(10, -2, 4, 4, '#fff') + el(40, -20, 6, 5, '#FFF3B0'), BLK),
  mic: T(([c, d]) => p('M-9 6H9L6 60H-6Z', d) + el(0, -18, 22, 26, c) + ink('M-20-22H20M-20-10H20M-10-40V6M10-40V6', 2.6, d) + p(rr(-16, 2, 32, 9, 4), '#FFC83D'), GRY),
  bulb: T(([c, d]) => p('M0-58C32-58 48-34 44-8C41 10 24 16 20 34H-20C-24 16-41 10-44-8C-48-34-32-58 0-58Z', c) + p('M0-58C-32-58-48-34-44-8C-41 10-24 16-20 34H-8C-14 12-30 4-30-14C-30-36-18-52 0-58Z', d) + ink('M-10 34V6L0 14L10 6V34', 4.5, '#FF8A1E') + p(rr(-19, 34, 38, 24, 6), '#8E9BB8') + ink('M-18 42H18M-18 50H18', 3, '#C9D6EA'), ['#FFE27A', '#FFC83D']),
  gear: T(([c, d]) => p(Array.from({ length: 8 }, (_, i) => { const a = i * 45; return `M${ poly(0, 0, 50, 1, a - 11)[0] }L${ poly(0, 0, 50, 1, a + 11)[0] }L${ poly(0, 0, 32, 1, a + 18)[0] }L${ poly(0, 0, 32, 1, a - 18)[0] }Z`; }).join(''), c, `stroke="${ c }" stroke-width="5" stroke-linejoin="round"`) + el(0, 0, 37, 37, c) + el(0, 0, 24, 24, d) + el(0, 0, 13, 13, '#fff'), GRY),
  globe: T(([c, d]) => el(0, 0, 50, 50, c) + p('M-34-36Q-10-44 0-30Q-4-18-18-12Q-14 2-26 8Q-44 2-46-16Q-42-28-34-36ZM10-10Q30-22 44-12Q48 8 36 26Q24 34 16 20Q18 8 8 2ZM-14 22Q0 20 6 34Q-2 48-12 46Q-20 34-14 22Z', d) + ink('M-32-32Q-20-42-6-44', 4, '#BFE6F7'), [SKY[0], '#6FCB5C']),
  flag: T(([c, d]) => ink('M-34-56V56', 7, '#8A5A30') + g('tail', '-34px -30px', p('M-32-52Q0-68 22-52T62-52V-2Q42 12 22-2T-32-2Z', c) + p('M-32-52Q-16-60-6-60V-9Q-18-9-32-2Z', d)), RED),
  vnFlag: T(() => ink('M-34-56V56', 7, '#8A5A30') + g('tail', '-34px -30px', p('M-32-54H56V2H-32Z', '#E8232E') + starAt(12, -26, 17, '#FFD426')), RED),
  clock: T(([c, d], h = 'M0 0V-26M0 0L18 8') => el(0, 0, 50, 50, c) + el(0, 0, 40, 40, '#fff') + ink('M0-34v6M0 34v-6M-34 0h6M34 0h-6', 4, d) + ink(h, 6, INK) + el(0, 0, 5, 5, INK), RED),
  calendar: T(([c, d], pic = '') => p(rr(-46, -42, 92, 90, 10), '#fff') + p('M-46-14V-32Q-46-42-36-42H36Q46-42 46-32V-14Z', c) + ink('M-22-52v18M22-52v18', 8, d) + (pic || dots([[-24, 6], [0, 6], [24, 6], [-24, 26], [0, 26]], 7, 6, '#C9D6EA') + el(24, 26, 9, 8, c)), RED),
  coin: T(([c, d]) => el(0, 0, 40, 40, d) + el(3, 0, 37, 38, c) + `<circle cx="3" cy="0" r="27" fill="none" stroke="${ d }" stroke-width="4"/>` + starAt(3, 1, 13, d), YEL),
  coins: T(([c, d], n = 4) => Array.from({ length: n }, (_, i) => p(`M-40 ${ 20 - i * 17 }V${ 32 - i * 17 }A40 13 0 0 0 40 ${ 32 - i * 17 }V${ 20 - i * 17 }Z`, d) + el(0, 20 - i * 17, 40, 13, c)).join('') + starAt(0, 20 - (n - 1) * 17, 7, d), YEL),
  money: T(([c, d]) => p(rr(-52, -28, 104, 56, 6), c) + p(rr(-44, -20, 88, 40, 4), d) + el(0, 0, 17, 17, c) + starAt(0, 1, 8, d) + el(-32, 0, 5, 5, c) + el(32, 0, 5, 5, c), ['#8ADB7C', '#45A84A']),
  piggy: T(([c, d]) => ink('M-28 28V46M22 28V46', 15, d) + el(0, 0, 54, 40, c) + p('M0-40A54 40 0 0 0 0 40Q-36 24-36 0Q-36-26 0-40Z', d) + p('M18-34L30-58L44-26Z', d) + el(54, 6, 13, 16, d) + dots([[50, 4], [58, 4]], 2.6, 4, '#8E2F55') + el(30, -8, 5, 6, INK) + ink('M-14-38H12', 7, '#8E2F55') + ink('M-52-6q-16-4-10-16', 6, d), PINK),
  bag: T(([c, d]) => ink('M-20-34V-46Q-20-62 0-62Q20-62 20-46V-34', 8, d) + p('M-42-36H42L50 50H-50Z', c) + p('M-42-36H-22L-28 50H-50Z', d), RED),
  box: T(([c, d]) => p('M-50-22H50V50H-50Z', c) + p('M-50-22H-26V50H-50Z', d) + p('M-50-22L-66-44H-14L0-22ZM50-22L66-44H14L0-22Z', d) + p('M-9-22H9V8L0 2L-9 8Z', '#FFF1D0'), WOOD),
  parcel: T(([c, d]) => slab(-52, -40, 104, 84, 6, c, d) + p('M-12-40H12V44H-12Z', '#FFF1D0') + p(rr(14, 10, 30, 22, 3), '#fff') + ink('M20 18h18M20 25h10', 3, '#8E9BB8'), WOOD),
  gift: T(([c, d], r = YEL) => slab(-44, -18, 88, 66, 8, c, d) + p('M-9-18H9V48H-9Z', r[0]) + slab(-52, -36, 104, 24, 7, c, d) + p('M-9-36H9V-12H-9Z', r[0]) + bow(0, -42, .72, ...r), RED),
  basket: T(([c, d]) => ink('M-44-10Q0-86 44-10', 9, d) + p('M-54-14H54L42 48H-42Z', c) + p('M-54-14H-28L-24 48H-42Z', d) + ink('M-50 6H50M-46 26H46M-22-12V46M4-12V46M28-12V46', 4, d) + ink('M-56-14H56', 9, d), WOOD),
  bottle: T(([c, d]) => p('M-12-60H12V-34Q28-26 28-6V48Q28 56 20 56H-20Q-28 56-28 48V-6Q-28-26-12-34Z', c) + p('M-12-60H-3V-32Q-14-22-14-4V56H-20Q-28 56-28 48V-6Q-28-26-12-34Z', d) + p('M-28 4H28V34H-28Z', '#fff') + p(rr(-15, -68, 30, 14, 4), '#F0405A'), SKY),
  glass: T(([c, d]) => p('M-34-46H34L26 50H-26Z', '#E4F4FB') + p('M-31-14H31L26 50H-26Z', c) + p('M-31-14H-16L-14 50H-26Z', d) + ink('M22-36L17 34', 5, '#fff'), ORG),
  bowl: T(([c, d], fill = '#FFF1D0') => el(0, -8, 56, 15, fill) + p('M-60-8H60C58 28 34 46 16 48H-16C-34 46-58 28-60-8Z', c) + p('M-60-8H-34C-32 20-20 40-8 48H-16C-34 46-58 28-60-8Z', d) + p(rr(-24, 44, 48, 10, 4), d), BLUE),
  plate: T(([c, d], food = '') => el(0, 18, 64, 18, d) + el(0, 13, 64, 18, c) + el(0, 13, 44, 11, d) + food, WHT),
  pot: T(([c, d]) => ink('M-52-6H-70M52-6H70', 12, d) + slab(-54, -26, 108, 74, 14, c, d) + p(rr(-60, -36, 120, 16, 8), d) + el(0, -44, 11, 10, d), RED),
  pan: T(([c, d], food = '') => ink('M46 6L104-14', 14, '#7A4A2A') + el(0, 8, 58, 24, d) + el(0, 2, 58, 22, c) + el(0, 4, 46, 15, d) + food, ['#5A5670', '#3A3550']),
  spoon: T(([c, d]) => ink('M0-6V56', 8, c) + el(0, -30, 17, 25, c) + el(2, -30, 11, 18, d), GRY),
  fork: T(([c]) => ink('M0-10V56', 8, c) + ink('M-14-52V-26Q-14-12 0-12Q14-12 14-26V-52M0-52V-14', 6.5, c), GRY),
  knife: T(([c, d], h = '#7A4A2A') => p('M-7 6V-54Q16-40 11 6Z', c) + p('M-7 6V-54Q0-40 0 6Z', d) + p(rr(-9, 4, 20, 54, 7), h), GRY),
  house: T(([c, d], roof = RED) => p('M18-62H36V-24H18Z', '#A5673C') + slab(-46, -18, 92, 68, 4, c, d, 14) + p('M-60-14L0-62L60-14Z', roof[0], `stroke="${ roof[0] }" stroke-width="8" stroke-linejoin="round"`) + p('M-60-14L0-62L-20-14Z', roof[1]) + p('M-12 50V14Q-12 6-4 6H8Q16 6 16 14V50Z', '#8A5A30') + el(10, 30, 2.6, 2.6, '#FFD426') + p(rr(24, 2, 16, 18, 3), '#8FD6EE') + p(rr(-36, 2, 16, 18, 3), '#8FD6EE'), CRM),
  tower: T(([c, d], n = 4) => slab(-34, -74, 68, 128, 4, c, d, 12) + Array.from({ length: n }, (_, i) => p(`M-14 ${ -60 + i * 26 }h14v15h-14zM10 ${ -60 + i * 26 }h14v15h-14z`, '#FFF1B8')).join(''), BLUE),
  tree: T(([c, d]) => p('M-9 56L-6 8H8L11 56Z', '#8A5A30') + p(leafy([[-40, 8], [-46, -18], [-28, -42], [2, -54], [30, -42], [46, -16], [38, 10], [0, 18]], [12, 14, 15, 15, 14, 14, 12, 12]), c) + p(leafy([[-40, 8], [-46, -18], [-28, -42], [-6, -52], [-18, -20], [-10, 16]], [12, 14, 13, 2, 2, 8]), d), GREEN),
  pine: T(([c, d]) => p('M-7 34H7V58H-7Z', '#8A5A30') + p('M0-62L30-20H18L42 14H24L50 40H-50L-24 14H-42L-18-20H-30Z', c, `stroke="${ c }" stroke-width="5" stroke-linejoin="round"`) + p('M0-62L-30-20H-18L-42 14H-24L-50 40H-14L-8-10Z', d), TEAL),
  plant: T(([c, d], pot = ['#E0742E', '#B8541A']) => leaf(0, 14, 62, -36, 17, c, d) + leaf(0, 14, 62, 36, 17, c, d) + leaf(0, 14, 70, 0, 16, c, d) + p('M-28 10H28L20 52H-20Z', pot[0]) + p('M-28 10H-12L-9 52H-20Z', pot[1]) + p(rr(-32, 4, 64, 13, 5), pot[0]), GREEN),
  sprout: T(([c, d]) => ink('M0 40Q-2 14 2-4', 7, d) + leaf(2, 0, 46, -58, 16, c, d) + leaf(2, 0, 46, 58, 16, c, d), LIME),
  sun: T(([c, d]) => g('roll', '0px 0px', zaps(0, 0, 44, c, 10, 9)) + el(0, 0, 34, 34, c) + p('M0-34A34 34 0 0 0 0 34Q-20 20-20 0Q-20-20 0-34Z', d), YEL),
  moon: T(([c, d]) => p('M12-46A47 47 0 1 0 44 24A38 38 0 0 1 12-46Z', c) + el(-16, 12, 6, 5, d) + el(2, 30, 4, 4, d), ['#FFE27A', '#F2B90F']),
  mountain: T(([c, d]) => p('M-84 50L-12-58L20-14L38-34L86 50Z', c, `stroke="${ c }" stroke-width="6" stroke-linejoin="round"`) + p('M-84 50L-12-58L-22 0L-40 50Z', d) + p('M-12-60L14-22L0-28L-10-14L-22-26L-34-26Z', '#fff'), ['#8E9BB8', '#6F7BA0']),
  sea: T(([c, d], w = 120) => p(`M${ -w } 0${ Array.from({ length: Math.round(w / 20) }, () => 'q10-14 20 0t20 0').join('').slice(0, 999) }V40H${ -w }Z`, c) + ink(`M${ -w + 20 } 18h40M10 26h44`, 5, d), ['#5CB8E4', '#A9DDF4']),
  boat: T(([c, d], sail = '#fff') => p('M-4-66V8H-48Z', sail) + p('M6-52V8H42Z', '#FFE27A') + ink('M0-68V14', 6, '#8A5A30') + p('M-62 14H62Q54 46 30 48H-34Q-56 44-62 14Z', c) + p('M-62 14H-30Q-28 38-16 48H-34Q-56 44-62 14Z', d), RED),
  car: T(([c, d]) => p('M-40-8L-24-40Q-22-44-16-44H20Q26-44 30-40L48-8Z', c) + p('M-28-10L-17-34H-2V-10ZM6-10V-34H20L34-10Z', '#D3F1FB') + slab(-68, -12, 136, 38, 14, c, d, 14) + el(-36, 26, 17, 17, '#2B2B3E') + el(-36, 26, 7, 7, '#C9D6EA') + el(38, 26, 17, 17, '#2B2B3E') + el(38, 26, 7, 7, '#C9D6EA') + el(62, 2, 5, 7, '#FFF3B0'), RED),
  bus: T(([c, d]) => slab(-72, -44, 144, 74, 12, c, d, 14) + [-56, -24, 8, 40].map(x => p(rr(x, -32, 24, 24, 4), '#D3F1FB')).join('') + p('M-70 6H72V14H-70Z', d) + el(-38, 30, 16, 16, '#2B2B3E') + el(-38, 30, 6, 6, '#C9D6EA') + el(40, 30, 16, 16, '#2B2B3E') + el(40, 30, 6, 6, '#C9D6EA'), YEL),
  plane: T(([c, d]) => p('M-8-4L-34-52H-16L26-4Z', d) + p('M-60-8L-76-40H-62L-42-12Z', d) + p('M-66-12H40Q76-10 78 4Q74 18 40 18H-40Q-62 14-66-12Z', c) + p('M-10 6L-42 52H-22L28 6Z', d) + dots([[-24, 0], [-4, 0], [16, 0], [36, 0]], 5, 5, '#5CC4E4') + p('M54-6Q70-4 74 2H54Z', '#5CC4E4'), WHT),
  rocket: T(([c, d]) => g('grow', '0px 44px', p('M-14 42Q0 92 14 42Z', '#FF8A1E') + p('M-7 42Q0 70 7 42Z', '#FFE27A')) + p('M-24 8L-44 44L-20 38ZM24 8L44 44L20 38Z', '#F0405A') + p('M0-74C28-48 30-6 20 42H-20C-30-6-28-48 0-74Z', c) + p('M0-74C-28-48-30-6-20 42H-8C-16-10-14-50 0-74Z', d) + el(0, -16, 12, 12, '#2F80E0') + el(0, -16, 7, 7, '#BFE6F7'), WHT),
  toyBall: T(([c, d]) => el(0, 0, 44, 44, c) + p('M0-44A44 44 0 0 0 0 44Q-26 24-26 0Q-26-24 0-44Z', d) + ink('M-42-8Q0 12 42-8M10-42Q30 0 8 43', 5, '#fff'), RED),
  football: T(([c, d]) => el(0, 0, 44, 44, c) + p(`M${ poly(0, 0, 16, 5).map(q => q.join(' ')).join('L') }Z`, d) + ink('M0-16V-42M15-5L39-14M9 13L25 34M-9 13L-25 34M-15-5L-39-14', 5, d) + `<circle cx="0" cy="0" r="42" fill="none" stroke="${ d }" stroke-width="4"/>`, ['#fff', INK]),
  balloon: T(([c, d]) => ink('M0 46Q-10 70 2 96', 4, '#8E9BB8') + el(0, 0, 38, 46, c) + p('M0-46A38 46 0 0 0 0 46Q-20 24-20 0Q-20-26 0-46Z', d) + p('M-7 52L0 42L7 52Z', d) + el(16, -18, 5, 10, '#fff', -20), RED),
  trophy: T(([c, d]) => ink('M-32-34H-50Q-52-4-24 2M32-34H50Q52-4 24 2', 8, d) + p('M-34-46H34C34 0 22 18 8 22V38H-8V22C-22 18-34 0-34-46Z', c) + p('M-34-46H-16C-16-6-10 14-2 22V38H-8V22C-22 18-34 0-34-46Z', d) + slab(-28, 36, 56, 18, 4, ...BRN) + starAt(4, -18, 11, '#fff'), YEL),
  medal: T(([c, d], n = '') => p('M-26-60H-4L6-14L-10-8ZM26-60H4L-6-14L10-8Z', '#2F80E0') + p('M-26-60H-14L-2-10L-10-8Z', '#1F5FB4') + el(0, 20, 32, 32, d) + el(2, 20, 29, 30, c) + (n ? digit(n, 1, 20, 1.9, d, 4) : starAt(1, 21, 14, d)), YEL),
  crown: T(([c, d]) => p('M-48 30L-56-30L-26-4L0-44L26-4L56-30L48 30Z', c, `stroke="${ c }" stroke-width="7" stroke-linejoin="round"`) + p('M-48 30L-56-30L-26-4L-18 30Z', d) + p(rr(-52, 24, 104, 16, 5), d) + el(0, -46, 7, 7, '#F0405A') + el(-56, -32, 6, 6, '#5CC4E4') + el(56, -32, 6, 6, '#5CC4E4') + el(0, 12, 8, 8, '#F0405A'), YEL),
  key: T(([c, d]) => `<circle cx="-30" cy="0" r="20" fill="none" stroke="${ c }" stroke-width="13"/>` + ink('M-10 0H52M34 0V20M50 0V16', 12, c) + ink('M-44-12A20 20 0 0 1-22-18', 4, d), YEL),
  lock: T(([c, d]) => ink('M-22-12V-32Q-22-54 0-54Q22-54 22-32V-12', 11, '#8E9BB8') + slab(-38, -16, 76, 64, 12, c, d) + el(0, 10, 8, 8, INK) + p('M-4 12H4L7 32H-7Z', INK), YEL),
  shield: T(([c, d], mark = '') => p('M0-56Q26-40 50-42Q54 22 0 58Q-54 22-50-42Q-26-40 0-56Z', c) + p('M0-56Q-26-40-50-42Q-54 22 0 58Z', d) + (mark || starAt(0, -2, 20, '#FFD426')), BLUE),
  lens: T(([c, d]) => ink('M26 26L58 58', 17, d) + `<circle cx="-4" cy="-4" r="38" fill="#D3F1FB" fill-opacity=".72" stroke="${ c }" stroke-width="11"/>` + ink('M-26-12Q-20-26-6-28', 5, '#fff'), PUR),
  scope: T(([c, d]) => ink('M-8 50Q44 40 36-6Q32-22 14-26', 12, d) + ink('M-44 52H46', 14, d) + turn(24, -4, -20, p(rr(-20, -66, 28, 74, 7), c) + p(rr(-15, -80, 18, 18, 4), d) + p(rr(-14, 6, 16, 16, 3), d)) + p(rr(-40, 22, 50, 9, 4), c), GRY),
  flask: T(([c, d]) => p('M-13-58H13V-18L46 42Q48 54 36 54H-36Q-48 54-46 42L-13-18Z', '#E4F4FB') + p('M-24 4H24L44 40Q46 50 36 50H-36Q-46 50-44 40Z', c) + p('M-24 4H-6L-20 50H-36Q-46 50-44 40Z', d) + p(rr(-18, -64, 36, 11, 5), '#8E9BB8') + dots([[8, 24], [20, 36], [-2, 38]], 5, 5, '#fff'), LIME),
  battery: T(([c, d], n = 3) => p(rr(-12, -58, 24, 14, 4), '#8E9BB8') + slab(-30, -48, 60, 100, 10, '#EEF3FB', '#C9D6EA', 8) + Array.from({ length: n }, (_, i) => p(rr(-20, 24 - i * 24, 40, 18, 4), i ? c : d)).join(''), GREEN),
  table: T(([c, d], w = 100) => ink(`M${ -w + 18 } 0V70M${ w - 18 } 0V70`, 13, d) + p(rr(-w, -10, w * 2, 20, 8), c) + p(rr(-w, 0, w * 2, 10, 5), d), WOOD),
  chair: T(([c, d]) => ink('M-28-60V56M-28 6V56M30 6V56', 10, d) + p(rr(-34, -64, 14, 72, 6), c) + p(rr(-36, 0, 74, 16, 7), c), WOOD),
  bed: T(([c, d]) => ink('M-88 30V52M88 30V52', 12, '#7A4A2A') + slab(-98, -52, 20, 90, 8, ...WOOD) + slab(80, -22, 18, 60, 8, ...WOOD) + p('M-80 0H82V34H-80Z', '#fff') + p('M-20-14Q30-24 82-10V34H-20Z', c) + p('M-20-14Q-4-18 8-18V34H-20Z', d) + p(rr(-78, -20, 54, 24, 11), '#EEF3FB'), BLUE),
  door: T(([c, d]) => slab(-40, -76, 80, 146, 8, c, d) + p(rr(-24, -60, 48, 46, 5), d) + p(rr(-24, 0, 48, 52, 5), d) + el(28, 0, 6, 6, '#FFD426'), BRN),
  pane: T(([c, d], sky = '#BFE6F7') => p(rr(-54, -54, 108, 108, 8), c) + p(rr(-44, -44, 88, 88, 4), sky) + ink('M0-44V44M-44 0H44', 8, c) + p(rr(-62, 48, 124, 14, 5), d), WHT),
  post: T(([c, d], pic = '') => ink('M0-10V66', 12, '#8A5A30') + slab(-60, -58, 120, 62, 10, c, d) + pic, WOOD),
  bars: T(([c, d], hs = [30, 52, 78]) => ink('M-54-54V46H58', 6, INK) + hs.map((h, i) => p(rr(-42 + i * 33, 43 - h, 24, h, 4), [c, '#FFC83D', '#45B04A', '#8A4CD0'][i % 4])).join(''), RED),
  graph: T(([c, d], line = 'M-44 26L-18 4L4 16L44-34') => p(rr(-62, -56, 124, 110, 8), '#fff') + ink('M-50-44V42H50', 5, '#8E9BB8') + ink(line, 8, c), RED),
  pie: T(([c, d]) => el(0, 0, 48, 48, c) + p('M0 0V-48A48 48 0 0 1 42 24Z', '#FFC83D') + p('M0 0L42 24A48 48 0 0 1-14 46Z', '#45B04A'), RED),
  scales: T(([c, d], tilt = 0) => ink('M0-52V50M-30 54H30', 10, d) + el(0, -56, 9, 9, c) + turn(tilt, 0, -44, ink('M-56-44H56', 8, c) + ink('M-56-44L-74 2M-56-44L-38 2M56-44L38 2M56-44L74 2', 3, d) + p('M-80 2H-32Q-38 20-56 20Q-74 20-80 2ZM80 2H32Q38 20 56 20Q74 20 80 2Z', c)), YEL),
  puzzle: T(([c, d]) => p('M-40-34H-14C-20-54 14-54 8-34H36V-10C56-16 56 18 36 12V40H10C16 58-18 58-12 40H-40V12C-58 18-58-16-40-10Z', c) + p('M-40-34H-22V40H-40V12C-58 18-58-16-40-10Z', d), LILAC),
  brush: T(([c, d]) => p('M-7-8H7L5 60H-5Z', c) + p(rr(-9, -18, 18, 14, 3), '#C9D6EA') + p('M-10-18C-14-38 2-44 2-62C14-46 14-30 9-18Z', d), [WOOD[0], '#F0405A']),
  palette: T(([c, d]) => p('M0-46C40-46 62-20 58 8C54 28 34 18 22 24C12 32 24 46 4 48C-36 50-62 26-60-2C-58-30-34-46 0-46Z', c) + el(-34, -4, 9, 9, '#F0405A') + el(-14, -26, 9, 9, '#FFC83D') + el(16, -26, 9, 9, '#45B04A') + el(38, -6, 9, 9, '#2F80E0') + el(-24, 24, 9, 9, '#8A4CD0'), WOOD),
  guitar: T(([c, d]) => turn(30, 0, 0, p(rr(-7, -88, 14, 76, 3), '#7A4A2A') + p(rr(-12, -102, 24, 20, 5), '#5A2A1C') + p('M0-16C18-18 28-6 24 8C22 18 38 22 38 42C38 62 20 70 0 70C-20 70-38 62-38 42C-38 22-22 18-24 8C-28-6-18-18 0-16Z', c) + el(0, 14, 11, 11, d) + ink('M-4-80V50M4-80V50', 2, '#FFF1D0') + ink('M-14 50H14', 6, '#5A2A1C')), WOOD),
  drum: T(([c, d]) => p('M-46-22V26Q0 52 46 26V-22Z', c) + p('M-46-22V26Q-34 34-22 37V-10Z', d) + ink('M-46-18L-24 34L0-4L24 34L46-18', 4, '#FFE27A') + el(0, -22, 46, 14, '#fff') + ink('M-46-22V26M46-22V26', 4, d), RED),
  hat: T(([c, d]) => p('M-34 6C-34-38 34-38 34 6Z', c) + p('M-34 6C-34-30 0-34-6-26C-18-18-18-4-18 6Z', d) + p('M-36 4H30Q58 2 62 14Q30 22-36 16Z', d) + el(0, -27, 6, 5, d), RED), // a cap
  strawHat: T(([c, d]) => p('M-78 12L0-44L78 12Q0 30-78 12Z', c) + p('M-78 12L0-44L-24 18Q-54 18-78 12Z', d) + ink('M-48-2Q0 10 48-2', 3, d), ['#F6DDA0', '#DDB868']), // the cone hat of Vietnam
  topHat: T(([c, d]) => slab(-34, -58, 68, 62, 6, c, d) + p('M-34-14H34V0H-34Z', '#F0405A') + p(rr(-58, 0, 116, 13, 6), c), BLK),
  chefHat: T(([c, d]) => p(leafy([[-32, 0], [-48, -24], [-26, -48], [0, -54], [28, -48], [48, -24], [32, 0]], [8, 14, 14, 14, 14, 14, 2]), c) + p(rr(-34, -8, 68, 26, 5), d), WHT),
  gradHat: T(([c, d]) => p('M-34-6V16Q0 34 34 16V-6Z', d) + p('M0-38L70-12L0 14L-70-12Z', c) + ink('M0-12L52-6V26', 4, '#FFC83D') + p('M46 24H58L60 44H44Z', '#FFC83D'), BLK),
  hardHat: T(([c, d]) => p('M-50 6C-50-52 50-52 50 6Z', c) + p('M-50 6C-50-40-10-44-18-36C-30-26-30-8-30 6Z', d) + p(rr(-8, -46, 16, 50, 6), d) + p(rr(-62, 2, 124, 13, 6), c), YEL),
  noteCard: T(([c, d], pic = '') => p(rr(-48, -36, 96, 72, 8), c) + p('M-48 20V-28Q-48-36-40-36H-30V36H-40Q-48 36-48 28Z', d) + pic, ['#FFF0A8', '#FFE27A']),
  letter: T(([c, d]) => p(rr(-54, -36, 108, 72, 7), c) + ink('M-50-31L0 10L50-31', 5, d) + p('M-8 4H8L0 12Z', '#F0405A'), WHT),
  tent: T(([c, d]) => p('M-70 44L0-52L70 44Z', c, `stroke="${ c }" stroke-width="6" stroke-linejoin="round"`) + p('M-70 44L0-52L-12 44Z', d) + p('M-16 44L4-14L30 44Z', '#5A2A1C'), ORG),
  bench: T(([c, d]) => ink('M-60 8V48M60 8V48', 10, '#5A5670') + p(rr(-80, -40, 160, 13, 5), c) + p(rr(-80, -20, 160, 13, 5), c) + p(rr(-84, 2, 168, 14, 5), d), WOOD),
  bird: T(([c, d]) => g('tail', '-20px 6px', p('M-18 8L-58-10L-52 18Z', d)) + el(0, 4, 32, 27, c) + el(24, -18, 19, 18, c) + p('M40-20L58-14L40-8Z', '#FF8A1E') + el(28, -21, 4, 4.6, INK) + g('fly', '-4px 0px', p('M-14 0Q-10-36 14-30Q14-4-2 10Z', d)) + ink('M-4 30v12M10 30v12', 4, '#FF8A1E'), SKY),
  fish: T(([c, d]) => g('tail', '-34px 0px', p('M-30 0L-64-26Q-54 0-64 26Z', d)) + p('M-38 0C-20-36 34-36 54 0C34 36-20 36-38 0Z', c) + p('M-4-26Q6-48 26-40L20-22Z', d) + el(34, -6, 7, 8, '#fff') + el(36, -6, 3.6, 4.4, INK) + ink('M12-20Q22 0 12 20', 4, d), ORG),
  bee: T(([c, d]) => g('fly', '0px -14px', el(-8, -30, 13, 22, '#DDF3FC', -24) + el(14, -30, 13, 22, '#EEF9FE', 20)) + el(0, 0, 36, 25, c) + p('M-12-24Q-20 0-12 24Q-4 27 2 25Q-6 0 2-25ZM14-23Q8 0 14 23Q22 20 26 17Q20 0 26-17Z', INK) + el(26, -5, 4.4, 5, INK) + p('M-34-4L-50 0L-34 6Z', INK), YEL),
  butterfly: T(([c, d]) => g('fly', '0px 0px', p('M0-4C-14-46-60-42-52-8C-48 8-20 8 0 2ZM0-4C14-46 60-42 52-8C48 8 20 8 0 2Z', c) + p('M0 2C-22 4-42 18-32 36C-20 48-2 28 0 8ZM0 2C22 4 42 18 32 36C20 48 2 28 0 8Z', d) + el(-32, -16, 8, 8, '#fff') + el(32, -16, 8, 8, '#fff')) + ink('M0-18V26', 8, INK) + ink('M0-20Q-6-38-16-40M0-20Q6-38 16-40', 3.4, INK), ORG),
  bone: T(([c, d]) => ink('M-30 0H30', 15, c) + dots([[-36, -9], [-36, 9], [36, -9], [36, 9]], 11, 11, c), ['#fff', '#DCE6F5']),
  rock: T(([c, d]) => p('M-54 34L-44-10L-14-34L26-28L52 2L56 34Z', c, `stroke="${ c }" stroke-width="8" stroke-linejoin="round"`) + p('M-54 34L-44-10L-14-34L-20 34Z', d), ['#A9B4CC', '#8089A8']),
  link: T(([c, d]) => `<g fill="none" stroke-width="12"><rect x="-50" y="-16" width="54" height="32" rx="16" stroke="${ d }"/><rect x="-4" y="-16" width="54" height="32" rx="16" stroke="${ c }"/></g>` + ink('M-20-16H-10', 12, d), GRY),
  target: T(([c]) => el(0, 0, 50, 50, c) + el(0, 0, 37, 37, '#fff') + el(0, 0, 25, 25, c) + el(0, 0, 11, 11, '#fff'), RED),
  hands: T(([a, b]) => ink('M-62 8L-18 0', 26, a) + ink('M62 8L18 0', 26, b) + p(rr(-24, -20, 48, 36, 14), '#FFDCC2') + ink('M-10-8L6 8M2-14L16 2', 4, '#F2BC9C'), [BLUE[0], RED[0]])
};

/* ---- Moves: written on a card as "sway smile look:9,-6" ---- */
const hold = (a, b) => ['none', a, b, a, 'none'];
const MOVES = {
  hop: () => ({ hop: [9, 3] }), bounce: () => ({ hop: [5, 5] }), leap: () => ({ hop: [20, 2] }),
  sway: () => ({ steps: ['none', 'rotate(-5deg)', 'rotate(5deg)', 'none'], ms: 1100, times: 2 }), rock: () => ({ steps: ['none', 'rotate(-4deg)', 'rotate(4deg)', 'none'], ms: 550, times: 4 }),
  shake: () => ({ steps: ['none', 'translateX(-1.4%) rotate(-1.2deg)', 'translateX(1.4%) rotate(1.2deg)', 'none'], ms: 170, times: 12 }), nod: () => ({ steps: ['none', 'translateY(2.5%) scale(1.02, 0.97)', 'none'], ms: 500, times: 4 }),
  grow: () => ({ steps: ['none', 'scale(1.07)', 'none', 'scale(1.05)', 'none'], ms: 1100, times: 2 }), shrink: () => ({ steps: ['none', 'scale(0.9)', 'scale(0.9)', 'none'], ms: 2100 }),
  lean: () => ({ steps: hold('rotate(5deg)', 'rotate(6deg) translateX(1%)'), ms: 2100 }), back: () => ({ steps: hold('rotate(-5deg)', 'rotate(-6deg) translateX(-1%)'), ms: 2100 }),
  slide: () => ({ steps: ['none', 'translateX(-6%)', 'translateX(6%)', 'none'], ms: 1100, times: 2 }), dash: () => ({ steps: ['none', 'translateX(-5%) skewX(6deg)', 'translateX(10%) skewX(-8deg)', 'none'], ms: 1000, times: 2 }),
  float: () => ({ steps: ['none', 'translateY(-5%) rotate(2deg)', 'translateY(-1%) rotate(-2deg)', 'none'], ms: 1150, times: 2 }), drop: () => ({ steps: ['none', 'translateY(-14%)', 'translateY(0) scale(1.06, 0.9)', 'none'], ms: 1000, times: 2 }),
  squash: () => ({ steps: ['none', 'scale(1.08, 0.9)', 'scale(0.95, 1.07)', 'none'], ms: 700, times: 3 }), turn: () => ({ steps: ['none', 'scaleX(0.2)', 'none'], ms: 700, times: 2 }), spin: () => ({ steps: ['none', 'rotate(180deg) scale(0.9)', 'rotate(360deg)'], ms: 1000, times: 1 })
};
/** [what it does when it is called by name, its small habit] */
function moves(text, i) {
  const [name, ...rest] = text.split(' ');
  const act = { lively: 2200, ...MOVES[name]() };
  const spot = rest.find(w => w.startsWith('look:'));
  if (rest.includes('smile')) act.smile = 1200;
  if (spot) act.look = spot.slice(5).split(',').map(Number);
  const [x, y] = act.look || [[9, -5], [-9, 3], [8, 6], [-8, -6]][i % 4];
  return [act, { look: [-x, y], [i % 3 ? 'lively' : 'smile']: 1100 }];
}

/* ---- More things: machines, papers, buildings and weather for the bigger words ---- */
const ring = (cx, cy, r, c, w) => `<circle cx="${ cx }" cy="${ cy }" r="${ r }" fill="none" stroke="${ c }" stroke-width="${ w }"/>`;
Object.assign(things, {
  robot: T(([c, d], face = '') => ink('M-17 66V88M17 66V88', 12, d) + p(rr(-32, 86, 28, 13, 6), d) + p(rr(4, 86, 28, 13, 6), d) + g('arml', '-34px 24px', ink('M-34 24Q-64 34-58 58', 11, d) + el(-57, 62, 10, 10, c)) + g('arm', '34px 24px', ink('M34 24Q66 14 60-14', 11, d) + el(60, -18, 10, 10, c)) + slab(-34, 6, 68, 64, 12, c, d) + dots([[-10, 32], [10, 32]], 6, 6, '#FFC83D') + ink('M-12 52H12', 5, '#fff') + ink('M0-76V-94', 6, d) + el(0, -98, 8, 8, '#F0405A') + slab(-48, -78, 96, 80, 22, c, d) + p(rr(-38, -66, 76, 54, 16), '#2B2B3E') + face, SKY),
  bike: T(([c]) => [-50, 50].map(x => g('roll', `${ x }px 30px`, ring(x, 30, 33, '#2B2B3E', 7) + ink(`M${ x } 0V60M${ x - 30 } 30H${ x + 30 }`, 2, '#8E9BB8'))).join('') + ink('M-50 30L-22-18H32L-4 30ZM-22-18L-4 30M28-40L50 30M16-44H36', 8, c) + ink('M-22-18L-26-32', 7, '#5A5670') + p(rr(-42, -40, 30, 9, 4), '#2B2B3E'), RED),
  planet: T(([c, d], r = '#FFC83D') => ink('M-66 20A70 18-17 0 1 66-20', 9, r) + el(0, 0, 40, 40, c) + p('M0-40A40 40 0 0 0 0 40Q-24 22-24 0Q-24-22 0-40Z', d) + el(16, -14, 9, 6, d) + ink('M-66 20A70 18-17 0 0 66-20', 9, r), PUR),
  atom: T(([c, d]) => g('spin', '0px 0px', [0, 60, 120].map(a => `<ellipse rx="56" ry="20" transform="rotate(${ a })" fill="none" stroke="${ d }" stroke-width="5"/>`).join('') + dots([[56, 0], [-28, -48], [-28, 48]], 9, 9, '#FFC83D')) + el(0, 0, 14, 14, c), BLUE),
  dna: T(([c, d]) => ink([-44, -30, -6, 6, 30, 44].map((y, i) => `M${ [-22, -16, -20, 20, 16, 22][i] } ${ y }H${ [22, 16, 20, -20, -16, -22][i] }`).join(''), 5, '#FFC83D') + ink('M-26-58C-26-24 26-26 26 0S-26 26-26 58', 10, c) + ink('M26-58C26-24-26-26-26 0S26 26 26 58', 10, d), PINK),
  magnet: T(([c, d]) => p('M-46 40V-8A46 46 0 0 1 46-8V40H18V-8A18 18 0 0 0-18-8V40Z', c) + p('M-46 40V-8A46 46 0 0 1 0-54V-26A18 18 0 0 0-18-8V40Z', d) + p('M-46 20H-18V42H-46ZM18 20H46V42H18Z', '#EEF3FB'), RED),
  satellite: T(([c, d]) => slab(-90, -20, 50, 40, 4, ...BLUE, 12) + slab(40, -20, 50, 40, 4, ...BLUE, 12) + ink('M-65-20V20M65-20V20M-90 0H-40M40 0H90', 3, '#9CCBF5') + ink('M-40 0H40', 7, '#8E9BB8') + slab(-24, -32, 48, 64, 10, c, d) + p('M-20 34H20Q14 56 0 56Q-14 56-20 34Z', '#C9D6EA') + ink('M0 56V70', 5, '#8E9BB8') + el(0, 72, 6, 6, '#F0405A'), GRY),
  dish: T(([c, d]) => ink('M-4 14L-20 56H26L4 14', 8, d) + turn(-34, 0, 0, p('M-52-6A52 40 0 0 0 52-6Z', c) + p('M-52-6A52 40 0 0 0-10 32Q-28 14-28-6Z', d) + ink('M0-6V-34', 6, d) + el(0, -38, 8, 8, '#F0405A')), GRY),
  turbine: T(([c, d]) => p('M-6-34H6L10 60H-10Z', c) + p('M-6-34H-1L-3 60H-10Z', d) + g('roll', '0px -36px', [0, 120, 240].map(a => turn(a, 0, -36, p('M-5-40Q-12-80 2-96Q12-70 5-40Z', c))).join('')) + el(0, -36, 9, 9, d), WHT),
  solar: T(([c, d]) => ink('M0 20V56M-24 56H24', 9, '#8E9BB8') + p('M-46-36H70L46 26H-70Z', c) + p('M-46-36H-8L-32 26H-70Z', d) + ink('M-8-36L-32 26M31-36L7 26M-58-5H58', 4, '#D3F1FB'), BLUE),
  syringe: T(([c, d]) => turn(40, 0, 0, ink('M0 34V62', 4, '#8E9BB8') + slab(-13, -34, 26, 66, 5, '#E4F4FB', '#C9E4F0', 8) + p('M-13-4H13V32H-13Z', c) + ink('M-13-16h12M-13-4h12M-13 8h12', 3, d) + ink('M0-36V-54M-14-56H14M-20-36H20', 7, '#8E9BB8')), SKY),
  pill: T(([c, d]) => turn(-32, 0, 0, p(rr(-46, -19, 92, 38, 19), c) + p('M0-19H27A19 19 0 0 1 27 19H0Z', '#fff') + ink('M-30-8H-10', 5, d)), RED),
  plus: T(([c, d]) => p(rr(-15, -46, 30, 92, 6), c) + p(rr(-46, -15, 92, 30, 6), c), RED),
  passport: T(([c, d]) => slab(-38, -52, 76, 104, 8, c, d) + ring(3, -10, 19, '#FFC83D', 5) + ink('M-16-10H22M3-29V9M-12 28H18', 4, '#FFC83D'), NVY),
  suitcase: T(([c, d]) => ink('M-16-34V-50H16V-34', 8, '#5A5670') + slab(-52, -36, 104, 84, 12, c, d) + ink('M-26-34V46M28-34V46', 5, d) + el(-32, 54, 7, 7, INK) + el(32, 54, 7, 7, INK), ORG),
  cert: T(([c, d], text = '') => slab(-66, -46, 132, 92, 6, '#FFF9EC', '#F2E4C8', 6) + p(rr(-54, -36, 108, 72, 3), 'none', `stroke="${ c }" stroke-width="4"`) + (text || ink('M-30-16H34M-40 2H20', 6, d)) + p('M30 24L24 56L38 48L52 56L46 24Z', '#F0405A') + el(38, 20, 16, 16, '#FFC83D'), YEL),
  news: T(([c, d], pic = '') => slab(-52, -58, 104, 116, 5, '#fff', '#E1E8F4', 8) + p(rr(-38, -48, 82, 18, 2), c) + (pic || p(rr(-38, -22, 40, 36, 2), '#BFE6F7')) + ink('M12-18H42M12-6H42M12 6H42M-36 26H42M-36 38H42M-36 49H20', 4, d), BLK),
  gavel: T(([c, d]) => p(rr(-44, 40, 78, 14, 5), d) + turn(-28, 0, 0, ink('M10 0H74', 13, c) + slab(-30, -26, 44, 52, 8, c, d) + p('M-30-14H14V-6H-30ZM-30 8H14V16H-30Z', '#FFC83D')), WOOD),
  briefcase: T(([c, d]) => ink('M-18-30V-46H18V-30', 8, d) + slab(-58, -32, 116, 80, 10, c, d) + p('M-58 0H58V9H-58Z', d) + p(rr(-9, -6, 18, 21, 4), '#FFC83D'), BRN),
  speaker: T(([c, d]) => slab(-40, -62, 80, 124, 12, c, d) + el(2, -30, 16, 16, '#8E9BB8') + el(2, -30, 8, 8, INK) + g('grow', '2px 22px', el(2, 22, 28, 28, '#8E9BB8') + el(2, 22, 15, 15, INK)), BLK),
  tv: T(([c, d], pic = '') => ink('M-20-50L-38-78M20-50L38-78', 6, d) + slab(-76, -52, 152, 104, 16, c, d) + p(rr(-62, -40, 104, 80, 10), '#D3F1FB') + dots([[59, -18], [59, 6]], 8, 8, '#FFC83D') + ink('M-46 52L-56 68M46 52L56 68', 8, d) + pic, PUR),
  pillar: T(([c, d]) => p('M-26-50H26L30 46H-30Z', c) + p('M-26-50H-10L-12 46H-30Z', d) + ink('M4-46V44M16-46V44', 4, d) + p(rr(-38, -64, 76, 16, 4), c) + p(rr(-40, 44, 80, 16, 4), c), WHT),
  temple: T(([c, d]) => p('M-76-22L0-62L76-22Z', c) + p('M-76-22L0-62L-34-22Z', d) + p(rr(-72, -22, 144, 12, 2), d) + [-60, -22, 16, 52].map(x => p(rr(x, -10, 14, 50, 2), c)).join('') + p(rr(-76, 40, 152, 11, 2), d) + p(rr(-86, 50, 172, 11, 2), c), CRM),
  pagoda: T(([c, d]) => [[0, 60, 56], [0, 22, 42], [0, -14, 28]].map(([x, y, w]) => p(rr(x - w * .62, y - 24, w * 1.24, 24, 2), '#FFE7C4') + p(`M${ -w - 14 } ${ y - 20 }Q${ -w } ${ y - 24 } ${ -w * .5 } ${ y - 38 }H${ w * .5 }Q${ w } ${ y - 24 } ${ w + 14 } ${ y - 20 }Q${ w } ${ y - 14 } 0 ${ y - 16 }T${ -w - 14 } ${ y - 20 }Z`, c)).join('') + p(rr(-9, 40, 18, 20, 3), d) + ink('M0-52V-72', 5, d), RED),
  volcano: T(([c, d]) => p('M-84 54L-26-34H26L84 54Z', c) + p('M-84 54L-26-34H-6L-34 54Z', d) + p('M-28-36H28L36-10Q24 6 16-12Q8 22-6-6Q-18 10-34-14Z', '#F0405A') + g('float', '0px -60px', el(-22, -62, 8, 8, '#FF8A1E') + el(4, -78, 10, 10, '#FFC83D') + el(28, -58, 7, 7, '#FF8A1E')), BRN),
  bin: T(([c, d]) => p('M-40-34H40L32 56H-32Z', c) + p('M-40-34H-20L-16 56H-32Z', d) + p(rr(-48, -48, 96, 17, 7), d) + ink('M-10 24L-18 12L-8-4M6-8L18 8L12 18M8 28H-4', 7, '#fff'), GREEN),
  jar: T(([c, d], fill = '') => p(rr(-36, -36, 72, 88, 14), '#E4F4FB') + p('M-36 6H36V38Q36 52 22 52H-22Q-36 52-36 38Z', c) + fill + ink('M24-22V30', 5, '#fff') + p(rr(-34, -52, 68, 18, 6), d), ORG),
  steps: T(([c, d], n = 4) => Array.from({ length: n }, (_, i) => p(rr(-20 * n + i * 40, 50 - (i + 1) * 28, 41, (i + 1) * 28, 3), i % 2 ? c : d)).join(''), BLUE),
  climbUp: T(([c], h = 120) => ink(`M-18 ${ h / 2 }V${ -h / 2 }M18 ${ h / 2 }V${ -h / 2 }${ Array.from({ length: Math.round(h / 24) }, (_, i) => `M-18 ${ h / 2 - 12 - i * 24 }H18`).join('') }`, 8, c), WOOD), // a ladder
  fence: T(([c], n = 5) => ink(`M${ -n * 18 } -6H${ n * 18 }M${ -n * 18 } 22H${ n * 18 }`, 8, c) + Array.from({ length: n }, (_, i) => p(`M${ -n * 18 + 8 + i * 36 } 44V-20L${ -n * 18 + 18 + i * 36 }-34L${ -n * 18 + 28 + i * 36 }-20V44Z`, c)).join(''), WHT),
  lectern: T(([c, d], mark = '') => ink('M-20-50Q-26-74-8-80', 5, INK) + el(-6, -82, 8, 6, INK) + p('M-52-48H52L44-28H-44Z', d) + p('M-44-28H44L36 64H-36Z', c) + p('M-44-28H-22L-20 64H-36Z', d) + mark, WOOD),
  wallet: T(([c, d]) => p(rr(-40, -44, 76, 40, 4), '#8ADB7C') + slab(-56, -30, 112, 78, 12, c, d) + p(rr(22, -6, 40, 28, 10), d) + el(36, 8, 6, 6, '#FFC83D'), BRN),
  tag: T(([c, d], text = '') => ink('M-52-8Q-80-30-92-14', 5, '#8E9BB8') + p('M-62 0L-36-32H56Q64-32 64-24V24Q64 32 56 32H-36Z', c) + el(-40, 0, 7, 7, '#fff') + (text && word(14, 13, 38, text, '#fff')), RED),
  cart: T(([c, d], load = '') => load + ink('M-74-46H-54L-34 26H44', 8, '#8E9BB8') + p('M-52-34H62L46 12H-40Z', c) + ink('M-46-12H54M-20-32L-14 10M12-32V10M40-32L34 10', 4, d) + el(-26, 44, 10, 10, INK) + el(36, 44, 10, 10, INK), RED),
  barcode: T(([c]) => p(rr(-58, -40, 116, 80, 6), '#fff') + [0, 9, 14, 24, 33, 38, 49, 58, 66, 72, 82, 90].map((x, i) => p(`M${ -46 + x }-30h${ 3 + i % 3 * 2 }v48h-${ 3 + i % 3 * 2 }z`, c)).join('') + ink('M-40 28H40', 4, c, 'stroke-dasharray="5 9"'), BLK),
  clapper: T(([c, d]) => slab(-58, -20, 116, 76, 8, c, d) + ink('M-40 10H40M-40 30H10', 5, '#8E88B8') + g('shake', '-52px -26px', turn(-12, -54, -26, p(rr(-58, -48, 116, 24, 5), '#fff') + p('M-44-48H-24L-36-24H-56ZM-8-48H12L0-24H-20ZM28-48H48L36-24H16Z', c))), BLK),
  maskOf: T(([c, d], sad) => p('M-42-44Q0-30 42-44Q50 44 0 56Q-50 44-42-44Z', c) + p('M-42-44Q-26-38-12-37Q-26 20 0 56Q-50 44-42-44Z', d) + ink(sad ? 'M-28-2Q-18-14-8-6M28-2Q18-14 8-6M-16 32Q0 14 16 32' : 'M-28-6Q-18-20-8-6M28-6Q18-20 8-6M-20 14Q0 42 20 14', 7, INK), YEL),
  horn: T(([c, d]) => p(rr(-50, 8, 14, 38, 6), d) + p('M-58-16H-22L46-46V40L-22 14H-58Q-68 14-68 0Q-68-16-58-16Z', c) + p('M-58 2H-22L46 20V40L-22 14H-58Q-68 14-68 0Z', d) + el(47, -3, 9, 45, '#fff') + g('spot', '66px 0px', ink('M72-24l20-10M76-2h24M72 20l20 10', 7, '#FFC83D')), RED), // a loudspeaker
  mapOf: T(() => p('M-66-40L-22-52L22-40L66-52V40L22 52L-22 40L-66 52Z', '#FFF1D0') + p('M-22-52L22-40V52L-22 40Z', '#F2DDB0') + p('M-58-20Q-40-30-26-14Q-34 14-58 10ZM30-10Q46-30 60-20V14Q40 20 30-10Z', '#8ADB5C') + ink('M-44 26Q-10 0 14 16T46 20', 5, '#F0405A', 'stroke-dasharray="3 11"') + ink('M40 14l12 12M52 14l-12 12', 6, '#F0405A')),
  ticket: T(([c, d], text = '') => p('M-62-32H62V-10A10 10 0 0 0 62 10V32H-62V10A10 10 0 0 0-62-10Z', c) + ink('M34-28V28', 4, d, 'stroke-dasharray="3 9"') + (text ? word(-14, 12, 34, text, '#fff') : starAt(-14, 0, 17, '#fff')), ORG),
  bricks: T(([c, d], w = 4, h = 3) => Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, i) => p(rr(-w * 20 + i * 40 + (r % 2 ? 0 : 6), h * 10 - (r + 1) * 20, 36, 17, 3), (i + r) % 3 ? c : d)).join('')).join(''), ORG),
  rain: T(([c, d], n = 4) => p(leafy([[-44, 6], [-52, -20], [-20, -44], [16, -40], [46, -18], [44, 6]], [12, 14, 16, 14, 12, 2]), c) + g('drip', '0px 20px', Array.from({ length: n }, (_, i) => drop(-36 + i * 72 / (n - 1 || 1), 30 + i % 2 * 18, .55)).join('')), GRY),
  thermo: T(([c, d], h = 50) => p(rr(-15, -66, 30, 104, 15), '#fff') + el(0, 42, 25, 25, '#fff') + el(0, 42, 17, 17, c) + p(rr(-6, 36 - h, 12, h + 8, 6), c) + ink('M18-44h12M18-26h8M18-8h12M18 10h8', 4, d), RED),
  iceberg: T(() => p('M-60 6L-30-44L-6-30L16-62L60 6Z', '#fff') + p('M-60 6L-30-44L-20 6Z', '#DCEBFB') + p('M-74 6H74L40 58L0 72L-44 54Z', '#A9DDF4') + p('M-74 6H-20L-30 58L-44 54Z', '#7CC4E8')),
  cactus: T(([c, d]) => ink('M0 56V-46M0 20H-32V-10M0 6H32V-26', 24, c) + ink('M-6 52V-44', 5, d) + flower(4, -60, 11, '#FF6B95'), GREEN),
  flame: T(([c, d]) => p('M4-64Q52-14 46 22Q42 58 0 58Q-42 58-46 20Q-44-10-20-26Q-18-6-6-4Q-14-36 4-64Z', c) + p('M6-14Q30 14 24 36Q18 58 0 58Q-20 58-24 34Q-24 18-10 8Q-4 20 0 20Q-2 0 6-14Z', d), [ORG[0], YEL[0]]),
  chest: T(([c, d], open = 0) => (open ? p('M-58-14L-48-64H48L58-14Z', d) + el(0, -8, 48, 20, '#FFC83D') + dots([[-30, -20], [0, -26], [28, -18]], 13, 13, '#FFE27A') : p('M-58-6Q-56-52 0-52Q56-52 58-6Z', c) + p('M-58-6Q-56-52 0-52Q-30-44-34-6Z', d)) + slab(-58, -6, 116, 58, 6, c, d) + p(rr(-13, -14, 26, 30, 6), '#FFC83D') + el(0, 0, 4, 6, INK), BRN),
  sword: T(([c, d]) => p('M-9 14V-62L0-80L9-62V14Z', '#EEF3FB') + p('M-9 14V-62L0-80V14Z', '#C9D6EA') + p(rr(-32, 12, 64, 13, 6), c) + ink('M0 28V52', 13, d) + el(0, 60, 9, 9, c), [YEL[0], BRN[0]]),
  wand: T(([c]) => ink('M-34 44L18-14', 10, '#5A2A1C') + starAt(30, -28, 28, c) + sparkle(-10, -44, 11, '#fff') + sparkle(56, 12, 10, '#fff'), YEL),
  ufo: T(([c, d]) => p('M-34-14Q-34-54 0-54Q34-54 34-14Z', '#D3F1FB') + el(0, 0, 76, 23, c) + p('M-76 0A76 23 0 0 0 0 23Q-34 16-38-18Q-76-12-76 0Z', d) + dots([[-44, 4], [-16, 10], [16, 10], [44, 4]], 6, 6, '#FFE27A'), GRY),
  twister: T(([c, d]) => g('sway', '0px 60px', [[-54, 58, 15], [-28, 46, 13], [-4, 34, 11], [18, 24, 9], [38, 15, 8], [56, 8, 6]].map(([y, rx, ry], i) => el(i % 2 ? 6 : -4, y, rx, ry, i % 2 ? d : c)).join('')), GRY),
  bigWave: T(([c, d]) => p('M-86 56C-80-20-40-66 20-62C66-58 78-20 58-4C56-26 34-30 22-14C10 10 40 44 86 56Z', c) + p('M-86 56C-80-20-40-66 20-62C-20-40-30 10-10 56Z', d) + ink('M-10-58Q40-76 66-34M66-34q8 14-4 26', 9, '#fff'), SKY),
  spyglass: T(([c, d]) => ink('M-4 10L-30 60M-4 10L22 60M-4 10V60', 7, d) + turn(-28, 0, 0, slab(-50, -13, 50, 26, 5, d, c, 10) + slab(-4, -18, 62, 36, 6, c, d) + p(rr(54, -22, 12, 44, 4), '#FFC83D')), BLUE), // a telescope
  sandglass: T(([c, d]) => p('M-30-48H30Q30-18 6 0Q30 18 30 48H-30Q-30 18-6 0Q-30-18-30-48Z', '#E4F4FB') + p('M-21-26H21Q16-12 0-2Q-16-12-21-26ZM-27 46Q-24 26 0 20Q24 26 27 46Z', '#F6C75A') + ink('M0 0V20', 3, '#F6C75A') + p(rr(-40, -60, 80, 14, 5), c) + p(rr(-40, 46, 80, 14, 5), d), WOOD),
  compass: T(([c, d]) => el(0, 0, 50, 50, c) + el(0, 0, 39, 39, '#fff') + g('rock', '0px 0px', turn(30, 0, 0, p('M0-32L9 0H-9Z', '#F0405A') + p('M0 32L9 0H-9Z', d))) + el(0, 0, 5, 5, INK), [YEL[0], '#5A6BA0']),
  anchor: T(([c]) => ring(0, -44, 11, c, 8) + ink('M0-32V46M-24-16H24M-42 14Q-38 48 0 48Q38 48 42 14', 11, c), ['#5A6BA0', NVY[0]]),
  bridge: T(([c, d]) => ink('M-90-6Q-66-10-44-56Q0 6 44-56Q66-10 90-6', 5, d) + ink('M-24-28V2M0-22V2M24-28V2M-64-22V2M64-22V2', 3, d) + p(rr(-50, -62, 13, 122, 3), c) + p(rr(37, -62, 13, 122, 3), c) + p(rr(-96, 0, 192, 13, 3), d), RED),
  mirror: T(([c, d]) => ink('M0 26V62', 13, d) + el(0, -16, 42, 46, c) + el(0, -16, 32, 36, '#D3F1FB') + ink('M-14-24L4-40M-12-6L16-32', 5, '#fff'), PINK),
  brainOf: T(([c, d]) => p(leafy([[-46, 18], [-52, -10], [-32, -34], [0, -42], [32, -34], [52, -10], [46, 18], [16, 34], [-16, 34]], 13), c) + ink('M0-46V40M-16-34Q-30-22-18-10M-42-10Q-26-4-28 12M-14 8Q-6 18-16 28M16-34Q30-22 18-10M42-10Q26-4 28 12M14 8Q6 18 16 28', 5, d), PINK),
  umbrella: T(([c, d]) => ink('M0-54V40Q0 58 16 58Q30 58 30 44', 7, d) + p('M-64 0Q-58-54 0-56Q58-54 64 0Q48-14 32 0Q16-14 0 0Q-16-14-32 0Q-48-14-64 0Z', c) + p('M-64 0Q-58-54 0-56Q-34-38-32 0Q-48-14-64 0Z', d), RED),
  kite: T(([c, d]) => ink('M0 50Q-20 70 0 84T-6 116', 4, '#8E9BB8') + p('M0-62L42-8L0 50L-42-8Z', c) + p('M0-62V50L-42-8Z', d) + ink('M0-62V50M-42-8H42', 4, '#fff') + bow(-4, 86, .34, ...YEL), RED),
  plug: T(([c, d]) => ink('M0 24Q0 60 40 60', 8, INK) + slab(-24, -20, 48, 46, 10, c, d) + ink('M-11-22V-42M11-22V-42', 8, '#8E9BB8'), YEL),
  deal: T((_, a = 'light', b = 'brown', ca = BLUE, cb = RED) => bare('M-50 12L-8 0', a, 30) + bare('M50 12L8 0', b, 30) + ink('M-92 26L-58 14', 36, ca[0]) + ink('M92 26L58 14', 36, cb[0]) + palm(4, -2, a, 21) + ink('M12-16L-14 2M18-6L-6 14M20 6L4 20', 11, SKIN[b][0])), // two hands shaking
  arch: T(([c, d]) => p('M-60 56V-6A60 60 0 0 1 60-6V56H32V-6A32 32 0 0 0-32-6V56Z', c) + p('M-60 56V-6A60 60 0 0 1-20-62L-14-36A32 32 0 0 0-32-6V56Z', d) + ink('M0-66V-38M-42-48L-24-30M42-48L24-30M-60-4H-32M60-4H32', 4, d), CRM),
  crane: T(([c, d]) => ink('M-30 60V-56M-10 60V-56M-30 40L-10 20M-30 10L-10-10M-30-20L-10-40', 6, d) + ink('M-60-56H76M-20-76V-56M-20-76L70-56M-20-76L-54-56', 7, c) + ink('M56-54V-14', 4, INK) + p(rr(-66, -56, 24, 24, 3), d) + ink('M56-14q12 10 0 18q-10 2-10-6', 5, INK), YEL),
  windmill: T(([c, d]) => p('M-28-14H28L38 60H-38Z', c) + p('M-28-14H-8L-14 60H-38Z', d) + p('M-32-12L0-48L32-12Z', '#F0405A') + p(rr(-9, 32, 20, 28, 9), '#8A5A30') + g('roll', '0px -18px', [0, 90, 180, 270].map(a => turn(a + 20, 0, -18, p('M-3-20H3V-84H20V-34H3Z', '#fff', 'stroke="#C9A06A" stroke-width="3"'))).join('')) + el(0, -18, 6, 6, d), CRM),
  engine: T(([c, d]) => g('steam', '34px -60px', puff(38, -66, .4, '#fff') + puff(56, -84, .3, '#fff')) + slab(-70, -44, 50, 74, 6, c, d) + p(rr(-60, -34, 30, 28, 4), '#D3F1FB') + slab(-24, -16, 84, 46, 16, c, d) + p('M26-16V-46H50V-16Z', INK) + p(rr(-78, -54, 66, 13, 4), d) + p('M58 20L84 40H52Z', '#8E9BB8') + [-50, -10, 32].map(x => g('roll', `${ x }px 36px`, el(x, 36, 17, 17, INK) + el(x, 36, 8, 8, '#FFC83D'))).join('') + ink('M-50 36H32', 5, '#C9D6EA'), RED), // a steam train
  windowOf: T((_, sky = '#BFE6F7') => p(rr(-54, -54, 108, 108, 8), '#fff') + p(rr(-44, -44, 88, 88, 4), sky)),
  stone: T(([c, d]) => p(leafy([[-44, 34], [-50, -4], [-20, -38], [22, -36], [50, -2], [44, 34]], 7), c) + p('M-44 38Q-60 0-20-40Q-26 0-16 40Z', d), GRY),
  cocoon: T(([c, d]) => ink('M0-66V-50', 5, BRN[1]) + p('M0-54C36-50 36 30 0 60C-36 30-36-50 0-54Z', c) + ink('M-24-22Q0-10 24-22M-27 0Q0 14 27 0M-22 24Q0 38 22 24', 6, d), [LIME[0], LIME[1]]),
  egg: T(([c, d]) => p('M0-54C34-54 46 0 42 18C38 44 20 52 0 52C-20 52-38 44-42 18C-46 0-34-54 0-54Z', c) + p('M0-54C-34-54-46 0-42 18C-38 44-20 52 0 52Q-22 30-20 0Q-18-34 0-54Z', d), CRM),
  germ: T(([c, d]) => zaps(0, 0, 38, d, 11, 9) + dots(poly(0, 0, 60, 11).map(q => q.map(Number)), 7, 7, d) + el(0, 0, 42, 42, c), LIME),
  chainOf: T(([c], n = 3) => Array.from({ length: n }, (_, i) => p(rr(-n * 22 + i * 44 - 6, -17, 56, 34, 17), 'none', `stroke="${ i % 2 ? '#8E9BB8' : c }" stroke-width="10"`)).join(''), BLUE),
});

/* ---- Grounds, waters and skies as wide as the picture ---- */
const lawn = (y, w = 560, c = '#8ADB5C', h = 50) => p(`M0 ${ y }Q${ w / 2 } ${ y - 26 } ${ w } ${ y }V${ y + h }H0Z`, c);
const ground = (y, w = 560, c = '#C9D6EA') => p(rr(16, y, w - 32, 14, 7), c);
const tide = (y, w = 560, h = 50, c = '#5CB8E4') => p(`M0 ${ y }Q${ w / 16 } ${ y - 16 } ${ w / 8 } ${ y }T${ w / 4 } ${ y }T${ w * 3 / 8 } ${ y }T${ w / 2 } ${ y }T${ w * 5 / 8 } ${ y }T${ w * .75 } ${ y }T${ w * 7 / 8 } ${ y }T${ w } ${ y }V${ y + h }H0Z`, c);
const soil = (y, w = 560, h = 70) => p(`M0 ${ y }Q${ w / 2 } ${ y - 26 } ${ w } ${ y }V${ y + h }H0Z`, '#8A5A38') + dots([[w * .1, y + h * .5], [w * .26, y + h * .3], [w * .44, y + h * .6], [w * .64, y + h * .4], [w * .82, y + h * .6], [w * .92, y + h * .3]], 8, 6, '#6B4226');
const road = (y, w = 560) => p(`M0 ${ y }H${ w }V${ y + 44 }H0Z`, '#8E9BB8') + ink(`M12 ${ y + 22 }H${ w }`, 6, '#fff', 'stroke-dasharray="34 24"');
const night = (w = 560, h = 260) => [[.12, .2, 11], [.3, .08, 8], [.52, .16, 9], [.72, .06, 8], [.9, .22, 11], [.8, .5, 7], [.06, .56, 7]].map(([x, y, r], i) => starAt(+(w * x).toFixed(0), +(h * y).toFixed(0), r, i % 3 ? '#fff' : '#FFE27A')).join('');
const bolt = (x, y, s, c = '#FFC83D') => at(x, y, s, p('M10-60L-34 10H-6L-18 64L36-14H6L26-60Z', c));
const flake = (x, y, r, c = '#fff', w = 6) => ink([0, 60, 120].map(a => { const [q, z] = poly(0, 0, r, 1, a)[0]; return `M${ x - q } ${ y - z }L${ x + +q } ${ y + +z }`; }).join(''), w, c);
/** Heads of a cat and a dog, ~210 wide, any colour pair; `o` as for a face. */
const catF = (x, y, s, c, o = {}) => at(x, y, s, p('M-92-40L-84-124L-24-88ZM92-40L84-124L24-88Z', c[1]) + p('M-78-60L-74-98L-44-84ZM78-60L74-98L44-84Z', PINK[0]) + Art.draw.ball(0, 0, 108, 94, ...c) + el(2, 40, 44, 30, '#fff') + ink('M-60 34L-118 24M-60 46L-116 54M64 34L122 24M64 46L120 54', 4, '#fff') + p('M-8 22H12L2 32Z', PINK[1]) + mug(2, -4, 1.12, { mouth: 'smile', brow: 'up', look: [5, 0], c: c[0], ...o }));
const dogF = (x, y, s, c, o = {}) => at(x, y, s, el(-100, -10, 28, 60, c[1], 12) + el(100, -10, 28, 60, c[1], -12) + Art.draw.ball(0, 0, 106, 96, ...c) + el(2, 46, 48, 36, '#fff') + mug(2, -4, 1.12, { mouth: 'smile', brow: 'up', look: [5, 0], c: c[0], ...o }) + el(3, 24, 17, 12, INK));
/** A face that stays still, so only the hero of the picture talks. */
const quiet = art => `<g class="sb-guest">${ art }</g>`;
/** Heads of a crowd seen from behind, over the whole width. */
const crowd = (y, w, n, k = 34) => Array.from({ length: n }, (_, i) => el((i + .5) * w / n, y + (i % 2) * 14, k, k, ['#2F2838', '#7A3E2A', '#E0742E', '#5A2A1C', '#FFC83D'][i % 5]) + p(rr((i + .5) * w / n - k * 1.2, y + (i % 2) * 14 + k * .8, k * 2.4, 60, k * .7), [RED, BLUE, GREEN, PUR, ORG][i % 5][0])).join('');
/** How the legs go: `stride: GO.run`. */
const GO = { run: [[-70, -120, -96, -34, 60], [80, -110, 66, -34, -10]], step: [[-30, -70, -46, -24, 14], [40, -80, 40, -24, -6]], wide: [[-50, -80, -70, -24, 0], [50, -80, 70, -24, 0]], kick: [[-20, -70, -24, -24, 0], [70, -140, 130, -150, -40]], leap: [[-80, -110, -60, -20, 10], [80, -110, 60, -20, -10]], climb: [[-50, -90, -40, -24, 0], [60, -160, 56, -100, 0]] };

/* ---- Colours of a card: soft one behind the picture, strong one for the word ---- */
const TINT = { sky: '#DCEFFB', mint: '#DDF1E4', peach: '#FFE8D6', lemon: '#FFF1CC', rose: '#FFE4EC', lilac: '#E8E2FA', sand: '#F6EBD8', ice: '#DDF3F4', night: '#D5DAF5', leaf: '#E6F3D4' };
const WORD = { red: '#C22240', blue: '#1F5FB4', green: '#1F7A2E', orange: '#B04E00', purple: '#6A34AC', teal: '#0B6A66', pink: '#C2356A', brown: '#7A4A18', navy: '#2C3A7A', gold: '#7F5600' };

/** `prefix` = how the card ids of the topic start, when that is not the topic id. */
Art.topic = (topicId, prefix = topicId) => {
  let i = 0;
  return (card, face, move, tint, colour, draw) => {
    const id = `${ prefix }_${ card }`;
    const [act, quirk] = moves(move, i++);
    Art.add(id, { draw, card: id, face, act, quirk, tint: TINT[tint], word: WORD[colour], topic: topicId });
  };
};

Object.assign(Art.draw, { RED, BLUE, SKY, GREEN, LIME, YEL, ORG, PUR, LILAC, TEAL, PINK, BRN, WOOD, GRY, WHT, BLK, NVY, CRM, MINT, NAM, MAI, BI, SU, TOM, ANA, KEN, ZOE, DAD, MUM, ONG, BA, MAN, LADY, BOSS, SH,
  stand, cheer, akimbo, fluff, person, faceOf: face, guest, word, says, thinks, disc, tick, nope, asks, wow, arrow, zaps, zed, tune, puff, speed, ...things, things,
  ring, lawn, ground, tide, soil, road, night, bolt, flake, crowd, quiet, catF, dogF, GO });
if (typeof module !== 'undefined') module.exports = Art;
})();
