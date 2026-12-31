/**
 * English4Kids - What a picture means: moving strokes over the drawings of words that are hard to guess
 *
 * A side, a spiral or a radius is only one part of its picture. MEANING draws that part again, in time: first the
 * character fades back, then the part is traced, counted or filled. The strokes use the coordinates of the drawing
 * itself. StoryLook.figure() lays them over the picture; the movement is in storybook.css under "What a picture means".
 * With "prefers-reduced-motion" the finished strokes simply stay on the picture.
 */
(function () {
  'use strict';

  const Art = typeof window !== 'undefined' && window.StorybookArt;
  if (!Art) return;

  const RED = '#F0303A', BLUE = '#1D4ED8', GREEN = '#0E9F6E', NAVY = '#28366B', PINK = '#DB2777';

  /* `i` is the moment a part appears, counted in steps */
  const line = (d, i = 0, c = RED, w = 20) => ['sb-mean-halo', 'sb-mean-line'].map((cls, k) =>
    `<path class="${ cls }" style="--i:${ i }" pathLength="1" d="${ d }" fill="none" stroke="${ k ? c : '#fff' }" stroke-width="${ k ? w : w + 12 }" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const as = (kind, strokes) => strokes.replace(/class="sb-mean-(halo|line)"/g, `class="sb-mean-$1 ${ kind }"`); // 'is-long' or 'is-alone'
  const area = (d, i = 0, c = RED) => `<path class="sb-mean-area" style="--i:${ i }" d="${ d }" fill="${ c }"/>`;
  const chip = (x, y, text, i = 0, c = NAVY, r = 27) =>
    `<g class="sb-mean-chip" style="--i:${ i };transform-origin:${ x }px ${ y }px"><circle cx="${ x }" cy="${ y }" r="${ r }" fill="#fff" stroke="${ c }" stroke-width="6"/><text x="${ x }" y="${ y + r * 0.42 }" text-anchor="middle" font-family="'Baloo 2', Nunito, sans-serif" font-size="${ r * 1.25 }" font-weight="800" fill="${ c }">${ text }</text></g>`;
  const ring = (x, y, r = 34, i = 0, c = RED) =>
    `<circle class="sb-mean-ring" style="--i:${ i };transform-origin:${ x }px ${ y }px" cx="${ x }" cy="${ y }" r="${ r }" fill="none" stroke="${ c }" stroke-width="12"/>`;

  /** The sides of a figure one after the other, each with its number. */
  const sides = (points, c = RED) => points.map(([x, y], i) => {
    const [a, b] = points[(i + 1) % points.length];
    return line(`M${ x } ${ y }L${ a } ${ b }`, i, c);
  }).join('') + points.map(([x, y], i) => {
    const [a, b] = points[(i + 1) % points.length];
    return chip((x + a) / 2, (y + b) / 2, i + 1, i + 0.6);
  }).join('');
  const circle = (x, y, rx, ry = rx) => `M${ x } ${ y - ry }A${ rx } ${ ry } 0 1 1 ${ x - 0.1 } ${ y - ry }Z`;
  const heads = (x1, y1, x2, y2, s = 22) => { // the two heads of an arrow from one point to the other
    const a = Math.atan2(y2 - y1, x2 - x1);
    const wing = (x, y, t) => `${ (x + Math.cos(t) * s).toFixed(0) } ${ (y + Math.sin(t) * s).toFixed(0) }`;
    return `M${ wing(x1, y1, a + 0.75) }L${ x1 } ${ y1 }L${ wing(x1, y1, a - 0.75) }M${ wing(x2, y2, a + Math.PI + 0.75) }L${ x2 } ${ y2 }L${ wing(x2, y2, a + Math.PI - 0.75) }`;
  };
  /** From here to there: the measure of something. */
  const span = (x1, y1, x2, y2, c = RED) => line(`M${ x1 } ${ y1 }L${ x2 } ${ y2 }`, 0.4, c) + line(heads(x1, y1, x2, y2), 1.6, c, 16);

  const MEANING = {
    /* ---- Colours & Shapes ---- */
    circle: line(circle(280, 240, 166), 0, BLUE),
    square: sides([[81, 121], [379, 121], [379, 419], [81, 419]]),
    triangle: sides([[230, 74], [424, 430], [44, 430]]),
    rectangle: line('M95 85V537', 0, RED) + line('M363 85V537', 1, RED) + line('M95 85H363', 2.2, BLUE) + line('M95 537H363', 3.2, BLUE),
    oval: line(circle(230, 290, 146, 204), 0, RED),
    diamond: sides([[230, 46], [386, 280], [230, 514], [72, 280]], BLUE),
    heart: line('M280 146C270 118 244 98 208 98C160 98 104 134 98 216C92 300 130 390 280 490C430 390 468 300 462 216C456 134 400 98 352 98C316 98 290 118 280 146', 0, BLUE),
    cube: line('M92 196H342V456H92Z', 0) + line('M92 196L170 116H420L342 196', 1.6) + line('M420 116V372L342 456', 2.6),
    sphere: line(circle(247, 270, 172), 0, NAVY) + line('M75 270A172 52 0 0 0 419 270', 1.6, NAVY, 14) + line('M247 98A60 172 0 0 1 247 442', 2.6, NAVY, 14),
    cone: line('M96 246A134 32 0 1 0 364 246A134 32 0 1 0 96 246', 0, BLUE) + line('M96 250L230 574L364 250', 1.6, BLUE) + ring(230, 574, 26, 2.8, BLUE),
    cylinder: line(circle(222, 146, 126, 38), 0, BLUE) + line('M96 146V482', 1.4, BLUE) + line('M348 146V482', 1.4, BLUE) + line('M96 482C96 506 152 526 222 526C292 526 348 506 348 482', 2.4, BLUE),
    pyramid: line('M72 464L300 516L500 470', 0) + line('M72 464L300 60', 1.2) + line('M300 516V60', 1.8) + line('M500 470L300 60', 2.4) + ring(300, 60, 28, 3.2),
    pentagon: sides([[230, 100], [408, 228], [343, 438], [118, 438], [52, 228]]),
    hexagon: sides([[222, 92], [383, 185], [383, 370], [222, 465], [60, 370], [60, 185]]),
    octagon: sides([[155, 121], [287, 121], [383, 215], [383, 345], [287, 442], [155, 442], [60, 345], [60, 215]], BLUE),
    crescent: line('M330 84C200 40 56 140 56 290C56 440 200 548 340 494', 0, BLUE) + line('M340 494C258 480 212 396 212 290C212 190 250 104 330 84', 1.4, BLUE),
    cross: line('M220 104V454', 0, BLUE, 30) + line('M52 280H392', 1.3, BLUE, 30),
    arrow: line('M96 256H440', 0, RED, 26) + line('M290 112L452 256L290 400', 1.3, RED, 26),
    line: line('M221 34V562', 0, RED, 28),
    dot: ring(250, 270, 104, 0, NAVY) + [[120, 440], [250, 460], [390, 440]].map(([x, y], i) => `<circle class="sb-mean-chip" style="--i:${ i + 1 };transform-origin:${ x }px ${ y }px" cx="${ x }" cy="${ y }" r="20" fill="${ RED }"/>`).join(''),
    curve: line('M118 500C70 150 214 96 270 96C326 96 470 150 422 500', 0, '#FFB800', 32),
    spiral: as('is-long', line('M214 278C214 262 238 262 238 282C238 312 186 314 182 276C178 226 254 216 270 270C288 340 200 382 148 334C92 278 128 176 216 172C314 170 362 266 324 346', 0, BLUE, 24)),
    stripe: line('M112 332H328', 0, RED, 36) + line('M112 404H328', 1.1, RED, 36),
    pattern: [95, 164, 231, 300, 368].map((x, i) => ring(x, 479, 28, i * 0.8, i % 2 ? '#5CC4E4' : '#FFC83D')).join(''),
    angle: line('M92 420H462', 0, BLUE, 26) + line('M92 420L396 166', 1, BLUE, 26) + line('M250 420A158 158 0 0 0 213 319', 2.2, RED, 22),
    corner: line('M250 96V350', 0) + line('M64 468L250 356', 0.7) + line('M516 468L250 356', 1.4) + ring(250, 356, 40, 2.4),
    // One side at a time: this is a side, and this is another one
    side: as('is-alone', ['M410 122V424', 'M410 424H130', 'M130 424V122', 'M130 122H410'].map((d, i) => line(d, i * 3.2, RED, 30)).join('')),

    /* ---- Math & Geometry ---- */
    a2_math_geometry_01_rhombus: sides([[270, 84], [404, 276], [270, 468], [136, 276]], BLUE),
    a2_math_geometry_02_trapezoid: line('M190 86H410', 0, BLUE, 24) + line('M68 374H532', 1, BLUE, 24) + line('M190 86L68 374', 2.2, RED, 14) + line('M410 86L532 374', 2.2, RED, 14),
    a2_math_geometry_03_parallelogram: line('M200 86H554', 0, RED) + line('M66 354H422', 0, RED) + line('M200 86L66 354', 1.6, NAVY) + line('M554 86L422 354', 1.6, NAVY),
    a2_math_geometry_04_rightangle: line('M150 66V390', 0, RED) + line('M150 390H480', 1, RED) + line('M150 320H220V390', 2.2, '#FFB800', 18),
    a2_math_geometry_05_prism: line('M310 66L456 374H164Z', 0, '#FFB800'),
    a2_math_geometry_06_acuteangle: line('M260 516L96 118', 0, BLUE) + line('M260 516L424 118', 0.9, BLUE) + line('M206 386Q260 356 314 386', 2, RED, 20),
    a2_math_geometry_07_obtuseangle: line('M260 380H566', 0, RED) + line('M260 380L110 100', 0.9, RED) + line('M390 380A130 130 0 0 0 199 265', 2, '#FFB800', 20),
    a2_math_geometry_08_radius: ring(280, 320, 28, 0, NAVY) + line('M280 320L494 352', 0.8, RED, 24),
    a2_math_geometry_09_semicircle: line('M80 330A230 230 0 0 1 540 330', 0, BLUE) + line('M540 330H80', 1.6, BLUE),
    a2_math_geometry_10_diameter: ring(66, 326, 24, 0) + line('M66 326H494', 0.6, RED, 24) + ring(494, 326, 24, 2),
    a2_math_geometry_11_diagonal: ring(80, 380, 26, 0, BLUE) + line('M80 380L500 80', 0.6, BLUE, 26) + ring(500, 80, 26, 2, BLUE),
    a2_math_geometry_12_parallel: line('M193 500V14', 0, RED, 28) + line('M427 500V14', 0, RED, 28),
    a2_math_geometry_13_symmetry: line('M310 24V496', 0, RED, 14) + [[140, 150], [480, 150], [180, 350], [440, 350]].map(([x, y], i) => ring(x, y, 48, 1.4 + (i >> 1) * 1.2, BLUE)).join(''),
    a2_math_geometry_14_perimeter: as('is-long', line('M90 100H530V400H90Z', 0, BLUE, 26)),
    a2_math_geometry_15_area: Array.from({ length: 20 }, (_, i) => area(`M${ 82 + i % 5 * 90 } ${ 62 + Math.floor(i / 5) * 90 }h82v82h-82Z`, i * 0.22, '#FFB800')).join(''),
    a2_math_geometry_16_volume: [356, 264, 170].map((y, i) => area(`M90 ${ y }H390L490 ${ y - 90 }V${ y + 4 }L390 ${ y + 94 }H90Z`, i * 1.1, '#5CC4E4')).join(''),
    a2_math_geometry_17_length: span(54, 150, 586, 150, BLUE),
    a2_math_geometry_18_width: span(100, 466, 460, 466, BLUE),
    a2_math_geometry_19_height: span(86, 556, 86, 122),
    a2_math_geometry_20_depth: span(470, 176, 470, 462),
    a2_math_geometry_21_weight: line('M270 512L316 452', 0.4, BLUE, 16) + ring(270, 480, 76, 1.2, BLUE),
    a2_math_geometry_22_distance: ring(120, 330, 32, 0) + line('M120 330Q320 260 540 330', 0.6, RED, 26) + ring(540, 330, 32, 2),
    a2_math_geometry_27_fraction: line('M220 62V418', 0, BLUE, 16) + area('M222 64A178 178 0 0 1 222 416Z', 1, BLUE),
    a2_math_geometry_29_percentage: area('M228 276V110A168 168 0 0 1 396 276Z', 0.4, '#FFB800') + ring(478, 140, 116, 1.6, BLUE),
    a2_math_geometry_32_average: line('M46 254H570', 0, RED, 18),
    a2_math_geometry_33_evennumber: [310, 420].map((y, i) => line(`M222 ${ y }H398`, i * 1.4, BLUE, 26)).join(''),
    a2_math_geometry_34_oddnumber: [90, 220, 350].map((x, i) => line(`M${ x } 270V390`, i * 0.8, GREEN, 26)).join('') + ring(510, 325, 82, 2.8),
    a2_math_geometry_35_dozen: Array.from({ length: 12 }, (_, i) => (i < 6 ? chip(88 + i * 84, 150, i + 1, i * 0.45, NAVY, 24) : chip(130 + (i - 6) * 84, 226, i + 1, i * 0.45, NAVY, 24))).join(''),
    a2_math_geometry_36_pair: chip(180, 262, 1, 0, NAVY, 40) + chip(440, 262, 2, 1.2, NAVY, 40),
    a2_math_geometry_37_half: chip(160, 340, '½', 0, RED, 44) + chip(462, 340, '½', 1.2, RED, 44),
    a2_math_geometry_38_quarter: area('M306 250V50A200 200 0 0 1 506 250Z', 0.4, BLUE) + chip(410, 130, '¼', 1.4, BLUE, 44),

    /* ---- Opposites ---- */
    oppo_03_tall: span(96, 552, 96, 62),
    oppo_05_long: span(440, 170, 440, 540),
    oppo_06_wide: span(36, 78, 602, 78, RED),
    oppo_07_narrow: line('M166 20L188 500', 0, BLUE) + line('M396 20L378 500', 0, BLUE) + line('M196 470H370', 1.4, RED, 24),
    oppo_09_thin: line('M30 262H570', 0, RED, 14) + line('M50 304H556', 0, RED, 14),
    oppo_33_sharp: line('M236 260L334 48L392 180', 0, RED, 14) + ring(334, 48, 30, 1.4),
    oppo_34_round: line(circle(288, 220, 170), 0, BLUE),
    oppo_35_flat: line('M10 229H630', 0, RED, 18),
    oppo_49_near: span(236, 452, 344, 452, BLUE),
    oppo_50_far: as('is-long', line('M190 440L352 212', 0, RED, 18)) + ring(430, 130, 108, 2.4),

    /* ---- Montessori: touch and look ---- */
    pre_a1_montessori_sensory_42_spotted: [[160, 290], [340, 290], [130, 380], [370, 380], [196, 420], [304, 420]].map(([x, y], i) => ring(x, y, 36, i * 0.6, '#FFC83D')).join(''),
    pre_a1_montessori_sensory_43_curved: line('M118 60C108 280 210 410 456 402', 0, BLUE, 26),
    pre_a1_montessori_sensory_44_pointed: line('M124 214L210 44L296 214', 0, RED, 16) + ring(210, 46, 30, 1.4),
    pre_a1_montessori_sensory_45_hollow: line(circle(160, 265, 84, 112), 0, '#FFC83D', 18)
  };

  Art.meaning = id => MEANING[id] || '';
  Art.meanings = Object.keys(MEANING);
  if (typeof module !== 'undefined') module.exports = Art;
})();
