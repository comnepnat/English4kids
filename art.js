/**
 * English4Kids — Picture engine (art.js)
 * ---------------------------------------------------------------------------------
 * 1. Drawings for Geometry, Sensory Textures & Opposites in the Montessori lessons.
 * 2. One place that picks the picture of a card or an emoji: storybook character, sign, then the emoji itself.
 *
 * The characters, places and signs themselves are drawn in the storybook-*.js files.
 */
(function () {
  'use strict';

  /* ==========================================================================
     1. PICTURE OF AN EMOJI
     ========================================================================== */
  /** The drawn sign of an emoji, or the emoji itself when nobody drew one. */
  function buildArtImg(emoji, imgClass = 'card-vector-img', fallbackClass = 'art-emoji-giant') {
    const sign = window.StorybookArt?.sign?.(emoji);
    if (sign) return `<span class="${ imgClass } sb-sg">${ sign }</span>`;
    return `<span class="${ fallbackClass }">${ String(emoji || '✨') }</span>`;
  }

  /* ==========================================================================
     2. FRIENDS (Leo, Mimi, Toby, Lulu)
        Full-body transparent watercolor/gouache characters standing freely on
        meadow & stage, plus crisp zoomed face portraits for circular badges!
     ========================================================================== */
  /** A friend standing still, or only the head (`compact`). Moving friends come from StoryLook.mountActor. */
  window.renderMascotSvg = function (hostId = 'leo', mood = 'wave', compact = false) {
    const id = ['leo', 'mimi', 'toby', 'lulu'].includes(hostId) ? hostId : 'leo';
    return compact ? `<span class="sb-face">${ window.StorybookArt.face(id) }</span>` : window.StoryLook.figure(id, { still: true });
  };

  /* ==========================================================================
     3. PLUSH 3D-SHADED PEDAGOGICAL MONTESSORI SVGS
        Only used for Geometry Solids/Angles, Tactile Textures & Opposites where
        purpose-built visual diagrams teach much clearer than any emoji!
     ========================================================================== */
  const PEDAGOGICAL_3D_SVGS = {
    circle: `<circle cx="60" cy="60" r="40" fill="#3B82F6" stroke="#1D4ED8" stroke-width="4"/><circle cx="56" cy="54" r="32" fill="#60A5FA" opacity="0.55"/><ellipse cx="44" cy="40" rx="12" ry="7" transform="rotate(-28 44 40)" fill="#FFFFFF" opacity="0.55"/>`,
    square: `<rect x="20" y="20" width="80" height="80" rx="16" fill="#F97316" stroke="#C2410C" stroke-width="4"/><rect x="26" y="25" width="68" height="32" rx="10" fill="#FDBA74" opacity="0.45"/><rect x="30" y="29" width="28" height="9" rx="4.5" fill="#FFFFFF" opacity="0.6"/>`,
    triangle: `<polygon points="60,16 104,96 16,96" fill="#22C55E" stroke="#15803D" stroke-width="4.5" stroke-linejoin="round"/><polygon points="60,26 84,74 36,74" fill="#86EFAC" opacity="0.45"/>`,
    rectangle: `<rect x="12" y="30" width="96" height="60" rx="12" fill="#8B5CF6" stroke="#6D28D9" stroke-width="4"/><rect x="20" y="36" width="80" height="22" rx="8" fill="#C4B5FD" opacity="0.45"/>`,
    oval: `<ellipse cx="60" cy="60" rx="46" ry="31" fill="#EC4899" stroke="#BE185D" stroke-width="4"/><ellipse cx="46" cy="46" rx="15" ry="7" transform="rotate(-14 46 46)" fill="#FFFFFF" opacity="0.48"/>`,
    diamond: `<polygon points="60,12 104,60 60,108 16,60" fill="#06B6D4" stroke="#0E7490" stroke-width="4" stroke-linejoin="round"/><polygon points="60,18 86,58 60,58" fill="#A5F3FC" opacity="0.55"/>`,
    rhombus: `<polygon points="60,14 98,60 60,106 22,60" fill="#0EA5E9" stroke="#0369A1" stroke-width="4.5" stroke-linejoin="round"/><polygon points="60,20 88,60 60,60" fill="#7DD3FC" opacity="0.45"/><line x1="60" y1="22" x2="60" y2="98" stroke="#E0F2FE" stroke-width="2.5" stroke-dasharray="5 5"/>`,
    trapezoid: `<polygon points="34,26 86,26 106,94 14,94" fill="#F59E0B" stroke="#B45309" stroke-width="4.5" stroke-linejoin="round"/><polygon points="38,32 82,32 90,56 30,56" fill="#FDE68A" opacity="0.45"/>`,
    parallelogram: `<polygon points="34,26 106,26 86,94 14,94" fill="#10B981" stroke="#047857" stroke-width="4.5" stroke-linejoin="round"/><polygon points="38,32 96,32 88,54 32,54" fill="#6EE7B7" opacity="0.42"/>`,
    pentagon: `<polygon points="60,14 104,46 87,98 33,98 16,46" fill="#6366F1" stroke="#4338CA" stroke-width="4.5" stroke-linejoin="round"/><polygon points="60,22 90,46 60,64 30,46" fill="#A5B4FC" opacity="0.42"/>`,
    hexagon: `<polygon points="60,14 100,37 100,83 60,106 20,83 20,37" fill="#14B8A6" stroke="#0F766E" stroke-width="4.5" stroke-linejoin="round"/><polygon points="60,20 92,39 60,58 28,39" fill="#99F6E4" opacity="0.45"/>`,
    octagon: `<polygon points="41,14 79,14 106,41 106,79 79,106 41,106 14,79 14,41" fill="#EF4444" stroke="#B91C1C" stroke-width="4.5" stroke-linejoin="round"/><rect x="34" y="24" width="52" height="18" rx="8" fill="#FCA5A5" opacity="0.4"/>`,
    cube: `<polygon points="60,14 102,35 60,56 18,35" fill="#93C5FD" stroke="#1D4ED8" stroke-width="3.8" stroke-linejoin="round"/><polygon points="18,35 60,56 60,105 18,84" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3.8" stroke-linejoin="round"/><polygon points="102,35 60,56 60,105 102,84" fill="#2563EB" stroke="#1D4ED8" stroke-width="3.8" stroke-linejoin="round"/>`,
    sphere: `<circle cx="60" cy="60" r="40" fill="#2563EB" stroke="#1D4ED8" stroke-width="3.8"/><circle cx="52" cy="50" r="28" fill="#60A5FA" opacity="0.65"/><ellipse cx="60" cy="60" rx="40" ry="14" fill="none" stroke="#BFDBFE" stroke-width="3" stroke-dasharray="5 5"/><ellipse cx="42" cy="38" rx="11" ry="7" transform="rotate(-30 42 38)" fill="#FFFFFF" opacity="0.65"/>`,
    cone: `<polygon points="60,14 100,90 20,90" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3.8" stroke-linejoin="round"/><polygon points="60,18 78,88 32,88" fill="#93C5FD" opacity="0.48"/><ellipse cx="60" cy="90" rx="40" ry="12" fill="#2563EB" stroke="#1D4ED8" stroke-width="3.8"/>`,
    cylinder: `<path d="M24 32 L24 88 A36 12 0 0 0 96 88 L96 32 Z" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3.8"/><rect x="34" y="38" width="16" height="52" rx="8" fill="#93C5FD" opacity="0.48"/><ellipse cx="60" cy="32" rx="36" ry="12" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="3.8"/>`,
    pyramid: `<polygon points="60,14 18,88 62,104" fill="#60A5FA" stroke="#1D4ED8" stroke-width="3.8" stroke-linejoin="round"/><polygon points="60,14 62,104 102,84" fill="#2563EB" stroke="#1D4ED8" stroke-width="3.8" stroke-linejoin="round"/>`,
    prism: `<polygon points="22,88 52,22 82,88" fill="#93C5FD" stroke="#1D4ED8" stroke-width="3.8" stroke-linejoin="round"/><polygon points="52,22 94,30 106,82 82,88" fill="#2563EB" stroke="#1D4ED8" stroke-width="3.8" stroke-linejoin="round"/>`,
    'right angle': `<path d="M28 24 L28 92 L96 92" fill="none" stroke="#1D4ED8" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="28" y="68" width="24" height="24" fill="#FEF08A" stroke="#F59E0B" stroke-width="3.5"/><text x="66" y="62" font-size="19" font-weight="900" fill="#D97706">90°</text>`,
    'acute angle': `<path d="M88 30 L28 90 L96 90" fill="none" stroke="#16A34A" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 90 A24 24 0 0 0 46 72" fill="none" stroke="#F59E0B" stroke-width="5"/>`,
    'obtuse angle': `<path d="M20 34 L54 90 L102 90" fill="none" stroke="#9333EA" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M78 90 A24 24 0 0 0 42 70" fill="none" stroke="#F59E0B" stroke-width="5"/>`,
    radius: `<circle cx="60" cy="60" r="39" fill="#EFF6FF" stroke="#3B82F6" stroke-width="5"/><line x1="60" y1="60" x2="99" y2="60" stroke="#EF4444" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="60" r="6" fill="#1E293B"/>`,
    diameter: `<circle cx="60" cy="60" r="39" fill="#EFF6FF" stroke="#3B82F6" stroke-width="5"/><line x1="21" y1="60" x2="99" y2="60" stroke="#EF4444" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="60" r="5.5" fill="#1E293B"/>`,
    semicircle: `<path d="M18 76 A42 42 0 0 1 102 76 Z" fill="#F59E0B" stroke="#B45309" stroke-width="4.5" stroke-linejoin="round"/><path d="M30 68 A30 30 0 0 1 78 52" fill="none" stroke="#FEF3C7" stroke-width="6" stroke-linecap="round" opacity="0.65"/>`,
    parallel: `<line x1="20" y1="42" x2="100" y2="42" stroke="#2563EB" stroke-width="9" stroke-linecap="round"/><line x1="20" y1="78" x2="100" y2="78" stroke="#2563EB" stroke-width="9" stroke-linecap="round"/>`,
    symmetry: `<path d="M60 22 C34 14 14 38 26 58 C16 76 34 98 60 84 Z" fill="#EC4899"/><path d="M60 22 C86 14 106 38 94 58 C104 76 86 98 60 84 Z" fill="#F472B6"/><line x1="60" y1="12" x2="60" y2="108" stroke="#1E293B" stroke-width="3.5" stroke-dasharray="6 5"/>`,
    fraction: `<circle cx="60" cy="60" r="39" fill="#FEF3C7" stroke="#D97706" stroke-width="4.5"/><path d="M60 60 L60 21 A39 39 0 0 1 99 60 Z" fill="#F97316"/><line x1="60" y1="21" x2="60" y2="99" stroke="#D97706" stroke-width="3.5"/><line x1="21" y1="60" x2="99" y2="60" stroke="#D97706" stroke-width="3.5"/>`,
    half: `<circle cx="60" cy="60" r="39" fill="#E0F2FE" stroke="#0284C7" stroke-width="4.5"/><path d="M60 21 A39 39 0 0 1 60 99 Z" fill="#0EA5E9"/>`,
    quarter: `<circle cx="60" cy="60" r="39" fill="#DCFCE7" stroke="#16A34A" stroke-width="4.5"/><path d="M60 60 L60 21 A39 39 0 0 1 99 60 Z" fill="#22C55E"/>`,
    line: `<line x1="16" y1="60" x2="104" y2="60" stroke="#2563EB" stroke-width="8.5" stroke-linecap="round"/><circle cx="16" cy="60" r="7" fill="#EF4444"/><circle cx="104" cy="60" r="7" fill="#EF4444"/>`,
    dot: `<circle cx="60" cy="60" r="22" fill="#1E293B"/><circle cx="53" cy="53" r="6" fill="#64748B"/><circle cx="60" cy="60" r="38" fill="none" stroke="#94A3B8" stroke-width="3" stroke-dasharray="6 6"/>`,
    curve: `<path d="M16 84 Q42 18 66 60 T104 34" fill="none" stroke="#EC4899" stroke-width="9.5" stroke-linecap="round"/>`,
    spiral: `<path d="M60 60 C60 52 70 52 70 60 C70 72 48 72 48 58 C48 40 82 40 82 60 C82 86 34 86 34 56 C34 26 94 26 94 62" fill="none" stroke="#8B5CF6" stroke-width="7" stroke-linecap="round"/>`,
    velvety: `<rect x="16" y="22" width="88" height="76" rx="20" fill="#9333EA" stroke="#6B21A8" stroke-width="4"/><path d="M22 46 Q48 32 72 48 T98 44" fill="none" stroke="#E9D5FF" stroke-width="8" stroke-linecap="round" opacity="0.8"/><path d="M22 72 Q50 58 76 74 T98 68" fill="none" stroke="#D8B4FE" stroke-width="8" stroke-linecap="round" opacity="0.72"/>`,
    glossy: `<circle cx="60" cy="60" r="39" fill="#EF4444" stroke="#B91C1C" stroke-width="4"/><circle cx="54" cy="54" r="28" fill="#F87171" opacity="0.5"/><ellipse cx="43" cy="39" rx="14" ry="8" transform="rotate(-32 43 39)" fill="#FFFFFF" opacity="0.92"/><circle cx="34" cy="54" r="4.5" fill="#FFFFFF" opacity="0.8"/><path d="M92 20 L95 11 L98 20 L107 23 L98 26 L95 35 L92 26 L83 23 Z" fill="#FACC15"/>`,
    bumpy: `<path d="M12 78 C20 42 36 42 42 66 C48 34 68 34 74 66 C80 40 98 40 108 78 L108 98 L12 98 Z" fill="#F97316" stroke="#C2410C" stroke-width="4.5" stroke-linejoin="round"/><circle cx="28" cy="60" r="4.5" fill="#FFEDD5"/><circle cx="58" cy="52" r="5" fill="#FFEDD5"/><circle cx="90" cy="60" r="4.5" fill="#FFEDD5"/>`,
    fluffy: `<g fill="#FFFFFF" stroke="#93C5FD" stroke-width="4"><circle cx="36" cy="66" r="21"/><circle cx="58" cy="48" r="25"/><circle cx="82" cy="64" r="21"/><circle cx="60" cy="72" r="21"/></g><circle cx="52" cy="40" r="7" fill="#E0F2FE"/>`,
    sticky: `<path d="M20 26 L100 26 L100 44 C84 44 82 78 72 78 C62 78 62 48 52 48 C42 48 44 94 34 94 C24 94 24 44 20 44 Z" fill="#F59E0B" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/><circle cx="34" cy="82" r="4" fill="#FEF3C7"/><circle cx="72" cy="68" r="3.5" fill="#FEF3C7"/>`,
    slippery: `<rect x="34" y="24" width="50" height="46" rx="12" transform="rotate(-12 58 48)" fill="#BAE6FD" stroke="#0284C7" stroke-width="4"/><path d="M20 92 Q60 80 100 92" fill="none" stroke="#38BDF8" stroke-width="6.5" stroke-linecap="round"/><path d="M22 44 L10 48 M24 56 L12 60" stroke="#0EA5E9" stroke-width="4" stroke-linecap="round"/>`,
    prickly: `<rect x="44" y="22" width="32" height="76" rx="16" fill="#22C55E" stroke="#15803D" stroke-width="4"/><path d="M44 46 L26 46 L26 62 L44 62 M76 38 L94 38 L94 56 L76 56" fill="none" stroke="#16A34A" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><g stroke="#FACC15" stroke-width="3.5" stroke-linecap="round"><line x1="40" y1="34" x2="32" y2="28"/><line x1="80" y1="30" x2="88" y2="24"/><line x1="40" y1="74" x2="32" y2="74"/><line x1="80" y1="72" x2="88" y2="72"/></g>`,
    sandpaper: `<rect x="16" y="20" width="88" height="80" rx="12" fill="#FDE68A" stroke="#B45309" stroke-width="5"/><rect x="26" y="30" width="68" height="60" rx="6" fill="#D97706" opacity="0.52"/><g fill="#78350F"><circle cx="38" cy="44" r="3"/><circle cx="54" cy="40" r="2.6"/><circle cx="72" cy="46" r="3"/><circle cx="44" cy="60" r="2.8"/><circle cx="62" cy="58" r="3"/><circle cx="80" cy="62" r="2.6"/><circle cx="38" cy="76" r="3"/><circle cx="58" cy="74" r="2.6"/><circle cx="76" cy="78" r="3"/></g>`,
    transparent: `<rect x="20" y="22" width="54" height="58" rx="12" fill="#F59E0B"/><rect x="44" y="36" width="56" height="60" rx="12" fill="rgba(186,230,253,0.62)" stroke="#0284C7" stroke-width="4"/><line x1="54" y1="48" x2="70" y2="64" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>`,
    striped: `<rect x="16" y="20" width="88" height="80" rx="16" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/><rect x="21" y="31" width="78" height="12" rx="4" fill="#3B82F6"/><rect x="21" y="54" width="78" height="12" rx="4" fill="#F97316"/><rect x="21" y="77" width="78" height="12" rx="4" fill="#22C55E"/>`,
    spotted: `<rect x="16" y="20" width="88" height="80" rx="16" fill="#FEF3C7" stroke="#D97706" stroke-width="4"/><circle cx="38" cy="42" r="10" fill="#EF4444"/><circle cx="74" cy="44" r="12" fill="#3B82F6"/><circle cx="54" cy="74" r="11" fill="#22C55E"/><circle cx="84" cy="76" r="8" fill="#EC4899"/>`,
    hollow: `<circle cx="60" cy="60" r="38" fill="none" stroke="#F97316" stroke-width="15"/><circle cx="60" cy="60" r="24" fill="none" stroke="#C2410C" stroke-width="3" stroke-dasharray="5 5"/>`,
    solid: `<circle cx="60" cy="60" r="39" fill="#475569" stroke="#1E293B" stroke-width="5"/><ellipse cx="46" cy="44" rx="13" ry="8" transform="rotate(-25 46 44)" fill="#94A3B8" opacity="0.6"/>`,
    'work mat': `<rect x="14" y="28" width="92" height="64" rx="10" fill="#DCFCE7" stroke="#16A34A" stroke-width="4.5"/><rect x="24" y="38" width="72" height="44" rx="5" fill="none" stroke="#4ADE80" stroke-width="3" stroke-dasharray="6 4"/>`,
    'roll mat': `<ellipse cx="32" cy="60" rx="14" ry="28" fill="#86EFAC" stroke="#16A34A" stroke-width="4"/><path d="M32 32 L88 32 A14 28 0 0 1 88 88 L32 88" fill="#22C55E" stroke="#16A34A" stroke-width="4"/><ellipse cx="32" cy="60" rx="5" ry="12" fill="#15803D"/>`,
    'pour water': `<path d="M22 30 L56 26 L62 66 L30 70 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="4" stroke-linejoin="round"/><path d="M62 42 Q82 44 82 88" fill="none" stroke="#0EA5E9" stroke-width="7.5" stroke-linecap="round"/><rect x="64" y="74" width="36" height="28" rx="6" fill="#BAE6FD" stroke="#0284C7" stroke-width="3.5"/>`,
    stack: `<rect x="18" y="76" width="84" height="22" rx="7" fill="#EF4444" stroke="#B91C1C" stroke-width="3.5"/><rect x="28" y="52" width="64" height="22" rx="7" fill="#FACC15" stroke="#CA8A04" stroke-width="3.5"/><rect x="40" y="28" width="40" height="22" rx="7" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3.5"/>`,
    wooden: `<rect x="16" y="26" width="88" height="68" rx="14" fill="#D97706" stroke="#92400E" stroke-width="4.5"/><path d="M22 46 Q56 38 98 48 M22 64 Q64 72 98 62 M22 80 Q50 74 98 82" fill="none" stroke="#92400E" stroke-width="3" opacity="0.55"/>`,
    metallic: `<rect x="18" y="24" width="84" height="72" rx="16" fill="#94A3B8" stroke="#475569" stroke-width="4.5"/><polygon points="34,26 54,26 32,94 20,94" fill="#FFFFFF" opacity="0.5"/><circle cx="32" cy="38" r="4" fill="#475569"/><circle cx="88" cy="38" r="4" fill="#475569"/><circle cx="32" cy="82" r="4" fill="#475569"/><circle cx="88" cy="82" r="4" fill="#475569"/>`,
    big: `<circle cx="48" cy="60" r="35" fill="#F97316" stroke="#C2410C" stroke-width="4.5"/><ellipse cx="38" cy="44" rx="11" ry="6" transform="rotate(-25 38 44)" fill="#FFEDD5" opacity="0.6"/><circle cx="96" cy="82" r="11" fill="#CBD5E1" stroke="#64748B" stroke-width="3"/>`,
    small: `<circle cx="44" cy="60" r="30" fill="#E2E8F0" stroke="#94A3B8" stroke-width="3.5" stroke-dasharray="5 5"/><circle cx="88" cy="78" r="14" fill="#22C55E" stroke="#15803D" stroke-width="4"/>`,
    tall: `<rect x="28" y="16" width="28" height="86" rx="9" fill="#3B82F6" stroke="#1D4ED8" stroke-width="4"/><rect x="68" y="68" width="24" height="34" rx="6" fill="#CBD5E1"/>`,
    short: `<rect x="28" y="18" width="24" height="84" rx="8" fill="#E2E8F0"/><rect x="66" y="68" width="28" height="34" rx="9" fill="#F43F5E" stroke="#BE123C" stroke-width="4"/>`,
    long: `<rect x="12" y="34" width="96" height="20" rx="10" fill="#10B981" stroke="#047857" stroke-width="4"/><rect x="12" y="68" width="36" height="18" rx="9" fill="#CBD5E1"/>`,
    wide: `<rect x="12" y="34" width="96" height="52" rx="12" fill="#0EA5E9" stroke="#0369A1" stroke-width="4"/><path d="M24 60 L96 60 M32 52 L24 60 L32 68 M88 52 L96 60 L88 68" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
    narrow: `<rect x="45" y="18" width="30" height="84" rx="9" fill="#A855F7" stroke="#6B21A8" stroke-width="4"/><path d="M18 60 L38 60 M102 60 L82 60" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>`,
    empty: `<path d="M34 24 L42 96 L78 96 L86 24 Z" fill="#F8FAFC" stroke="#64748B" stroke-width="4.5" stroke-linejoin="round"/><line x1="38" y1="42" x2="82" y2="42" stroke="#CBD5E1" stroke-width="3" stroke-dasharray="5 5"/>`,
    full: `<path d="M34 24 L42 96 L78 96 L86 24 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="4.5" stroke-linejoin="round"/><ellipse cx="60" cy="28" rx="24" ry="6" fill="#BAE6FD"/>`,
    rough: `<path d="M14 74 L28 44 L40 72 L54 40 L68 72 L82 42 L94 74 L106 52 L106 96 L14 96 Z" fill="#78716C" stroke="#44403C" stroke-width="4" stroke-linejoin="round"/>`,
    smooth: `<path d="M14 76 Q60 34 106 76 L106 96 L14 96 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="4"/><path d="M32 62 Q60 44 88 62" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>`,
    bright: `<circle cx="60" cy="60" r="25" fill="#FACC15" stroke="#D97706" stroke-width="4"/><g stroke="#F59E0B" stroke-width="5.5" stroke-linecap="round"><line x1="60" y1="12" x2="60" y2="24"/><line x1="60" y1="96" x2="60" y2="108"/><line x1="12" y1="60" x2="24" y2="60"/><line x1="96" y1="60" x2="108" y2="60"/><line x1="26" y1="26" x2="35" y2="35"/><line x1="85" y1="85" x2="94" y2="94"/><line x1="94" y1="26" x2="85" y2="35"/><line x1="35" y1="85" x2="26" y2="94"/></g>`,
    dark: `<rect x="14" y="14" width="92" height="92" rx="24" fill="#1E1B4B"/><path d="M68 32 A25 25 0 1 0 84 74 A18 18 0 1 1 68 32 Z" fill="#FDE047"/><circle cx="36" cy="38" r="3.2" fill="#FFFFFF"/><circle cx="84" cy="40" r="2.8" fill="#FFFFFF"/>`,
    soft: `<ellipse cx="60" cy="64" rx="42" ry="27" fill="#FCE7F3" stroke="#F472B6" stroke-width="4.5"/><path d="M30 62 Q60 72 90 62" fill="none" stroke="#F9A8D4" stroke-width="5" stroke-linecap="round"/>`,
    hard: `<polygon points="20,88 30,32 64,22 96,42 100,88" fill="#64748B" stroke="#334155" stroke-width="4.5" stroke-linejoin="round"/><polygon points="36,40 62,30 78,46 48,54" fill="#94A3B8" opacity="0.65"/>`,

    // Storybook custom illustrated elements (Three Little Pigs houses, Jack's beanstalk & harp, Lion's net, Clock tower)
    'svg:straw_house': `<g>
      <ellipse cx="60" cy="108" rx="46" ry="7" fill="rgba(15,23,42,0.18)"/>
      <rect x="24" y="54" width="72" height="52" rx="6" fill="#FDE68A" stroke="#D97706" stroke-width="3.5"/>
      <path d="M28 66 H92 M28 78 H92 M28 90 H92" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 4"/>
      <polygon points="12,58 60,16 108,58" fill="#FBBF24" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M60 18 L30 56 M60 18 L48 56 M60 18 L72 56 M60 18 L90 56" stroke="#D97706" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="49" y="72" width="22" height="34" rx="10" fill="#B45309" stroke="#78350F" stroke-width="3"/>
      <circle cx="65" cy="89" r="2.3" fill="#FEF08A"/>
    </g>`,
    'svg:stick_house': `<g>
      <ellipse cx="60" cy="108" rx="46" ry="7" fill="rgba(15,23,42,0.18)"/>
      <rect x="22" y="52" width="76" height="54" rx="5" fill="#A16207" stroke="#451A03" stroke-width="3.5"/>
      <g stroke="#78350F" stroke-width="4" stroke-linecap="round">
        <line x1="25" y1="62" x2="95" y2="62"/><line x1="25" y1="73" x2="95" y2="73"/><line x1="25" y1="84" x2="95" y2="84"/><line x1="25" y1="95" x2="95" y2="95"/>
      </g>
      <polygon points="12,56 60,16 108,56" fill="#854D0E" stroke="#451A03" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M26 48 L60 22 L94 48" fill="none" stroke="#CA8A04" stroke-width="3" stroke-linecap="round"/>
      <rect x="49" y="72" width="22" height="34" rx="4" fill="#713F12" stroke="#451A03" stroke-width="3"/>
      <rect x="30" y="66" width="13" height="13" rx="2" fill="#FEF08A" stroke="#451A03" stroke-width="2.5"/>
    </g>`,
    'svg:brick_house': `<g>
      <ellipse cx="60" cy="108" rx="48" ry="7" fill="rgba(15,23,42,0.22)"/>
      <rect x="76" y="16" width="16" height="28" rx="2" fill="#B91C1C" stroke="#7F1D1D" stroke-width="3"/>
      <rect x="20" y="50" width="80" height="56" rx="5" fill="#DC2626" stroke="#7F1D1D" stroke-width="3.5"/>
      <g stroke="#FCA5A5" stroke-width="2" opacity="0.85">
        <line x1="22" y1="62" x2="98" y2="62"/><line x1="22" y1="74" x2="98" y2="74"/><line x1="22" y1="86" x2="98" y2="86"/><line x1="22" y1="98" x2="98" y2="98"/>
        <line x1="42" y1="50" x2="42" y2="62"/><line x1="74" y1="50" x2="74" y2="62"/>
        <line x1="32" y1="62" x2="32" y2="74"/><line x1="60" y1="62" x2="60" y2="74"/><line x1="86" y1="62" x2="86" y2="74"/>
        <line x1="40" y1="74" x2="40" y2="86"/><line x1="78" y1="74" x2="78" y2="86"/>
      </g>
      <polygon points="10,54 60,16 110,54" fill="#991B1B" stroke="#450A0A" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="48" y="70" width="24" height="36" rx="11" fill="#78350F" stroke="#451A03" stroke-width="3.5"/>
      <circle cx="66" cy="88" r="2.6" fill="#FACC15"/>
      <rect x="27" y="64" width="15" height="15" rx="3" fill="#FEF08A" stroke="#7F1D1D" stroke-width="2.5"/>
      <rect x="78" y="64" width="15" height="15" rx="3" fill="#FEF08A" stroke="#7F1D1D" stroke-width="2.5"/>
    </g>`,
    'svg:beanstalk': `<g>
      <ellipse cx="60" cy="264" rx="34" ry="6" fill="rgba(20,83,45,0.28)"/>
      <path d="M54 264 C26 226, 86 192, 48 152 C24 122, 84 88, 52 46 C38 26, 68 12, 58 2" fill="none" stroke="#166534" stroke-width="15" stroke-linecap="round"/>
      <path d="M54 264 C26 226, 86 192, 48 152 C24 122, 84 88, 52 46 C38 26, 68 12, 58 2" fill="none" stroke="#22C55E" stroke-width="9" stroke-linecap="round"/>
      <path d="M66 264 C92 224, 32 188, 70 148 C94 118, 34 84, 68 44 C82 26, 52 10, 62 2" fill="none" stroke="#15803D" stroke-width="12" stroke-linecap="round"/>
      <path d="M66 264 C92 224, 32 188, 70 148 C94 118, 34 84, 68 44 C82 26, 52 10, 62 2" fill="none" stroke="#4ADE80" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M40 218 C14 210, 12 194, 24 196 C30 198, 28 206, 20 205" fill="none" stroke="#16A34A" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M78 134 C104 126, 108 110, 94 112 C88 114, 90 122, 98 120" fill="none" stroke="#16A34A" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M48 242 C16 238, 10 214, 38 210 C48 209, 52 226, 48 242 Z" fill="#4ADE80" stroke="#14532D" stroke-width="2.6"/>
      <path d="M46 236 L26 220" stroke="#15803D" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M70 212 C104 206, 110 182, 80 180 C70 180, 66 196, 70 212 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.6"/>
      <path d="M72 204 L94 190" stroke="#14532D" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M46 176 C12 170, 8 144, 38 142 C48 142, 52 160, 46 176 Z" fill="#4ADE80" stroke="#14532D" stroke-width="2.6"/>
      <path d="M44 168 L22 152" stroke="#15803D" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M72 146 C106 140, 110 116, 80 114 C70 114, 66 130, 72 146 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.6"/>
      <path d="M74 138 L94 124" stroke="#14532D" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M46 110 C14 104, 10 80, 38 78 C48 78, 52 94, 46 110 Z" fill="#4ADE80" stroke="#14532D" stroke-width="2.6"/>
      <path d="M44 102 L24 88" stroke="#15803D" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M70 76 C102 70, 106 48, 78 46 C68 46, 64 62, 70 76 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.6"/>
      <path d="M48 44 C20 38, 16 18, 42 16 C50 16, 54 30, 48 44 Z" fill="#86EFAC" stroke="#14532D" stroke-width="2.4"/>
      <path d="M68 26 C92 22, 96 6, 74 6 C66 6, 64 16, 68 26 Z" fill="#86EFAC" stroke="#14532D" stroke-width="2.2"/>
      <circle cx="38" cy="182" r="4.5" fill="#FEF9C3" stroke="#CA8A04" stroke-width="1.5"/>
      <circle cx="82" cy="96" r="4.5" fill="#FEF9C3" stroke="#CA8A04" stroke-width="1.5"/>
      <circle cx="44" cy="54" r="4" fill="#FEF9C3" stroke="#CA8A04" stroke-width="1.5"/>
    </g>`,
    'svg:golden_harp': `<g>
      <ellipse cx="58" cy="108" rx="32" ry="6" fill="rgba(15,23,42,0.18)"/>
      <g stroke="#FEF08A" stroke-width="2">
        <line x1="42" y1="26" x2="42" y2="94"/><line x1="50" y1="30" x2="50" y2="94"/><line x1="58" y1="32" x2="58" y2="92"/><line x1="66" y1="32" x2="66" y2="88"/><line x1="74" y1="32" x2="74" y2="80"/>
      </g>
      <path d="M32 100 L32 20 C48 16, 66 32, 88 22 C92 52, 76 88, 56 100 Z" fill="none" stroke="#D97706" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M32 100 L32 20 C48 16, 66 32, 88 22 C92 52, 76 88, 56 100 Z" fill="none" stroke="#FDE047" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      <rect x="24" y="96" width="44" height="10" rx="5" fill="#D97706" stroke="#78350F" stroke-width="2.2"/>
      <circle cx="32" cy="19" r="5" fill="#FEF08A" stroke="#B45309" stroke-width="1.8"/>
    </g>`,
    'svg:rope_net': `<g>
      <rect x="14" y="18" width="92" height="84" rx="14" fill="rgba(180,83,9,0.12)" stroke="#B45309" stroke-width="5" stroke-dasharray="10 6"/>
      <g stroke="#D97706" stroke-width="3.5" stroke-linecap="round">
        <line x1="22" y1="26" x2="98" y2="94"/><line x1="46" y1="20" x2="102" y2="72"/><line x1="18" y1="50" x2="74" y2="100"/>
        <line x1="98" y1="26" x2="22" y2="94"/><line x1="74" y1="20" x2="18" y2="72"/><line x1="102" y1="50" x2="46" y2="100"/>
      </g>
      <g fill="#F59E0B" stroke="#78350F" stroke-width="2">
        <circle cx="60" cy="60" r="5"/><circle cx="42" cy="44" r="4.5"/><circle cx="78" cy="44" r="4.5"/><circle cx="42" cy="76" r="4.5"/><circle cx="78" cy="76" r="4.5"/>
      </g>
    </g>`,
    'svg:red_hood_girl': `<g>
      <ellipse cx="60" cy="112" rx="26" ry="5.5" fill="rgba(30,27,75,0.20)"/>
      <rect x="47" y="94" width="9" height="14" rx="4.5" fill="#7C2D12"/><rect x="64" y="94" width="9" height="14" rx="4.5" fill="#7C2D12"/>
      <ellipse cx="51" cy="108" rx="7" ry="4" fill="#5C2D18"/><ellipse cx="69" cy="108" rx="7" ry="4" fill="#5C2D18"/>
      <path d="M27 98 C29 66, 40 53, 60 53 C80 53, 91 66, 93 98 Q60 104 27 98 Z" fill="#DC2626" stroke="#881337" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M35 97 C38 72, 46 60, 60 60 C74 60, 82 72, 85 97 Z" fill="#B91C1C" opacity="0.35"/>
      <path d="M46 66 L39 98 Q60 102 81 98 L74 66 Z" fill="#FFFDF7" stroke="#A16207" stroke-width="1.8"/>
      <path d="M44 65 Q60 72 76 65" fill="none" stroke="#991B1B" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M60 68 L54 78 M60 68 L66 78" stroke="#991B1B" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="38" cy="79" r="5" fill="#FDE3C3" stroke="#9A5B36" stroke-width="1.8"/>
      <circle cx="82" cy="79" r="5" fill="#FDE3C3" stroke="#9A5B36" stroke-width="1.8"/>
      <path d="M34 44 C34 20, 48 12, 60 12 C72 12, 86 20, 86 44 C86 58, 76 64, 60 64 C44 64, 34 58, 34 44 Z" fill="#EF4444" stroke="#881337" stroke-width="2.4"/>
      <ellipse cx="44" cy="54" rx="5" ry="9" fill="#854D27" stroke="#5C3116" stroke-width="1.6"/>
      <ellipse cx="76" cy="54" rx="5" ry="9" fill="#854D27" stroke="#5C3116" stroke-width="1.6"/>
      <circle cx="60" cy="41" r="17.5" fill="#FDE6C9" stroke="#9A5B36" stroke-width="2"/>
      <path d="M43 37 C46 25, 55 24, 60 31 C65 24, 74 25, 77 37 C72 30, 48 30, 43 37 Z" fill="#7C4321"/>
      <ellipse cx="53" cy="41" rx="2.4" ry="2.8" fill="#291B12"/><ellipse cx="67" cy="41" rx="2.4" ry="2.8" fill="#291B12"/>
      <circle cx="52.2" cy="39.8" r="0.9" fill="#FFF"/><circle cx="66.2" cy="39.8" r="0.9" fill="#FFF"/>
      <ellipse cx="47.5" cy="46.5" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.78"/>
      <ellipse cx="72.5" cy="46.5" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.78"/>
      <path d="M55 49 Q60 53.5 65 49" fill="none" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
    </g>`,
    'svg:jack_boy': `<g>
      <ellipse cx="60" cy="112" rx="25" ry="5.5" fill="rgba(30,27,75,0.20)"/>
      <rect x="46" y="84" width="11" height="22" rx="5" fill="#2563EB" stroke="#1E3A8A" stroke-width="2.1"/>
      <rect x="63" y="84" width="11" height="22" rx="5" fill="#2563EB" stroke="#1E3A8A" stroke-width="2.1"/>
      <ellipse cx="51" cy="107" rx="7.5" ry="4.2" fill="#78350F" stroke="#451A03" stroke-width="1.6"/>
      <ellipse cx="69" cy="107" rx="7.5" ry="4.2" fill="#78350F" stroke="#451A03" stroke-width="1.6"/>
      <path d="M38 60 C38 54, 82 54, 82 60 L84 86 Q60 90 36 86 Z" fill="#22C55E" stroke="#166534" stroke-width="2.2"/>
      <path d="M47 55 L60 66 L73 55" fill="#FEF3C7" stroke="#166534" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="37" y="76" width="46" height="5.5" rx="2" fill="#854D27"/>
      <rect x="55" y="74.5" width="10" height="8.5" rx="2" fill="#FACC15" stroke="#92400E" stroke-width="1.5"/>
      <path d="M38 62 L28 73" stroke="#16A34A" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M82 62 L92 73" stroke="#16A34A" stroke-width="7.5" stroke-linecap="round"/>
      <circle cx="27" cy="75" r="5" fill="#FDE3C3" stroke="#9A5B36" stroke-width="1.8"/>
      <circle cx="93" cy="75" r="5" fill="#FDE3C3" stroke="#9A5B36" stroke-width="1.8"/>
      <circle cx="60" cy="36" r="19" fill="#FDE6C9" stroke="#9A5B36" stroke-width="2"/>
      <path d="M40 34 C38 15, 54 11, 63 14 C76 11, 83 22, 80 35 C74 25, 65 28, 59 24 C53 28, 45 25, 40 34 Z" fill="#B45309" stroke="#78350F" stroke-width="2"/>
      <ellipse cx="53" cy="37" rx="2.5" ry="2.9" fill="#291B12"/><ellipse cx="67" cy="37" rx="2.5" ry="2.9" fill="#291B12"/>
      <circle cx="52.2" cy="35.8" r="0.9" fill="#FFF"/><circle cx="66.2" cy="35.8" r="0.9" fill="#FFF"/>
      <ellipse cx="47.5" cy="42.5" rx="3.3" ry="2" fill="#FDA4AF" opacity="0.75"/>
      <ellipse cx="72.5" cy="42.5" rx="3.3" ry="2" fill="#FDA4AF" opacity="0.75"/>
      <path d="M54 45.5 Q60 50 66 45.5" fill="none" stroke="#9A3412" stroke-width="2.1" stroke-linecap="round"/>
    </g>`,
    'svg:big_wolf': `<g>
      <ellipse cx="60" cy="112" rx="32" ry="5.5" fill="rgba(15,23,42,0.22)"/>
      <path d="M80 86 Q106 68 102 94 Q93 105 78 96 Z" fill="#64748B" stroke="#334155" stroke-width="2.4"/>
      <path d="M96 80 Q101 86 96 94" fill="none" stroke="#E2E8F0" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="43" y="85" width="11" height="22" rx="5" fill="#475569" stroke="#1E293B" stroke-width="2.2"/>
      <rect x="66" y="85" width="11" height="22" rx="5" fill="#475569" stroke="#1E293B" stroke-width="2.2"/>
      <path d="M36 90 C34 58, 44 50, 60 50 C76 50, 86 58, 84 90 Q60 95 36 90 Z" fill="#64748B" stroke="#334155" stroke-width="2.4"/>
      <ellipse cx="60" cy="72" rx="14" ry="16" fill="#E2E8F0"/>
      <polygon points="36,36 41,11 54,28" fill="#64748B" stroke="#334155" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="41,31 43,18 50,28" fill="#FDA4AF" opacity="0.7"/>
      <polygon points="84,36 79,11 66,28" fill="#64748B" stroke="#334155" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="79,31 77,18 70,28" fill="#FDA4AF" opacity="0.7"/>
      <path d="M37 40 C37 22, 83 22, 83 40 C83 54, 72 58, 60 58 C48 58, 37 54, 37 40 Z" fill="#64748B" stroke="#334155" stroke-width="2.4"/>
      <ellipse cx="60" cy="46" rx="14" ry="9.5" fill="#F1F5F9" stroke="#475569" stroke-width="1.8"/>
      <path d="M46 30 L56 33 M74 30 L64 33" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="52" cy="36" r="3.4" fill="#FDE047" stroke="#1E293B" stroke-width="1.4"/>
      <circle cx="68" cy="36" r="3.4" fill="#FDE047" stroke="#1E293B" stroke-width="1.4"/>
      <circle cx="52" cy="36" r="1.6" fill="#0F172A"/><circle cx="68" cy="36" r="1.6" fill="#0F172A"/>
      <ellipse cx="60" cy="43" rx="4.8" ry="3.2" fill="#1E293B"/>
      <path d="M51 50 Q60 54 69 50" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
    </g>`,
    'svg:wolf_in_bed': `<g>
      <ellipse cx="70" cy="112" rx="58" ry="6" fill="rgba(15,23,42,0.24)"/>
      <rect x="10" y="48" width="12" height="60" rx="5" fill="#854D27" stroke="#451A03" stroke-width="2.4"/>
      <rect x="118" y="68" width="12" height="40" rx="5" fill="#854D27" stroke="#451A03" stroke-width="2.4"/>
      <rect x="18" y="76" width="104" height="28" rx="6" fill="#92400E" stroke="#451A03" stroke-width="2.4"/>
      <ellipse cx="42" cy="66" rx="22" ry="13" fill="#FFFDF7" stroke="#CBD5E1" stroke-width="2.2"/>
      <path d="M26 42 C24 20, 72 18, 70 42 Q48 47 26 42 Z" fill="#FCE7F3" stroke="#F472B6" stroke-width="2.4"/>
      <circle cx="30" cy="40" r="4" fill="#FCE7F3" stroke="#F472B6" stroke-width="1.6"/>
      <circle cx="66" cy="40" r="4" fill="#FCE7F3" stroke="#F472B6" stroke-width="1.6"/>
      <polygon points="34,36 31,12 46,27" fill="#64748B" stroke="#334155" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="60,34 66,12 50,26" fill="#64748B" stroke="#334155" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="49" cy="48" r="18" fill="#64748B" stroke="#334155" stroke-width="2.4"/>
      <ellipse cx="56" cy="54" rx="13" ry="8.5" fill="#F1F5F9" stroke="#475569" stroke-width="1.8"/>
      <circle cx="44" cy="44" r="5.2" fill="#FEF9C3" stroke="#334155" stroke-width="1.8"/>
      <circle cx="57" cy="44" r="5.2" fill="#FEF9C3" stroke="#334155" stroke-width="1.8"/>
      <line x1="49.2" y1="44" x2="51.8" y2="44" stroke="#334155" stroke-width="1.8"/>
      <circle cx="44" cy="44" r="2.2" fill="#0F172A"/><circle cx="57" cy="44" r="2.2" fill="#0F172A"/>
      <ellipse cx="63" cy="52" rx="4.2" ry="2.8" fill="#1E293B"/>
      <path d="M28 70 Q72 55 120 72 L120 98 L28 98 Z" fill="#F43F5E" stroke="#9F1239" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M36 74 H114 M36 86 H114 M54 66 V98 M78 65 V98 M100 68 V98" stroke="#FECDD3" stroke-width="2" opacity="0.82"/>
      <rect x="55" y="74" width="22" height="12" fill="#FBBF24" opacity="0.72"/>
      <rect x="79" y="86" width="20" height="10" fill="#60A5FA" opacity="0.65"/>
    </g>`,
    'svg:brown_puppy': `<g>
      <ellipse cx="60" cy="110" rx="34" ry="5.5" fill="rgba(30,27,75,0.20)"/>
      <path d="M84 74 C98 62, 108 66, 98 80" fill="none" stroke="#B45309" stroke-width="7.5" stroke-linecap="round"/>
      <rect x="35" y="82" width="11" height="23" rx="5.5" fill="#D97706" stroke="#78350F" stroke-width="2.2"/>
      <rect x="70" y="82" width="11" height="23" rx="5.5" fill="#D97706" stroke="#78350F" stroke-width="2.2"/>
      <ellipse cx="40.5" cy="105" rx="6.5" ry="3.5" fill="#FEF3C7" stroke="#78350F" stroke-width="1.6"/>
      <ellipse cx="75.5" cy="105" rx="6.5" ry="3.5" fill="#FEF3C7" stroke="#78350F" stroke-width="1.6"/>
      <ellipse cx="60" cy="76" rx="28" ry="18" fill="#F59E0B" stroke="#78350F" stroke-width="2.4"/>
      <ellipse cx="56" cy="81" rx="14" ry="9" fill="#FEF3C7" opacity="0.72"/>
      <rect x="38" y="54" width="26" height="8" rx="4" fill="#EF4444" stroke="#991B1B" stroke-width="1.8"/>
      <circle cx="51" cy="64" r="4.2" fill="#FACC15" stroke="#92400E" stroke-width="1.6"/>
      <ellipse cx="26" cy="45" rx="8.5" ry="17" fill="#92400E" stroke="#5C2D18" stroke-width="2" transform="rotate(14 26 45)"/>
      <ellipse cx="64" cy="45" rx="8.5" ry="17" fill="#92400E" stroke="#5C2D18" stroke-width="2" transform="rotate(-14 64 45)"/>
      <circle cx="45" cy="41" r="19" fill="#F59E0B" stroke="#78350F" stroke-width="2.4"/>
      <ellipse cx="45" cy="48.5" rx="12" ry="8.5" fill="#FFFBEB"/>
      <ellipse cx="38" cy="38.5" rx="2.8" ry="3.2" fill="#291B12"/><ellipse cx="52" cy="38.5" rx="2.8" ry="3.2" fill="#291B12"/>
      <circle cx="37.2" cy="37.2" r="1.1" fill="#FFF"/><circle cx="51.2" cy="37.2" r="1.1" fill="#FFF"/>
      <ellipse cx="33" cy="44" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.72"/><ellipse cx="57" cy="44" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.72"/>
      <ellipse cx="45" cy="45.5" rx="4.2" ry="2.9" fill="#291B12"/>
      <path d="M40 51.5 Q45 55.5 50 51.5" fill="none" stroke="#78350F" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="45" cy="55.5" rx="3.2" ry="3.8" fill="#FB7185"/>
    </g>`,
    'svg:giant_ogre': `<g>
      <ellipse cx="60" cy="112" rx="36" ry="6" fill="rgba(15,23,42,0.24)"/>
      <rect x="38" y="84" width="15" height="24" rx="6" fill="#78350F" stroke="#451A03" stroke-width="2.4"/>
      <rect x="67" y="84" width="15" height="24" rx="6" fill="#78350F" stroke="#451A03" stroke-width="2.4"/>
      <path d="M26 56 C26 46, 94 46, 94 56 L92 86 Q60 92 28 86 Z" fill="#B45309" stroke="#5C2D18" stroke-width="2.6"/>
      <path d="M44 48 L60 64 L76 48" fill="#FEF3C7" stroke="#5C2D18" stroke-width="2" stroke-linejoin="round"/>
      <rect x="27" y="75" width="66" height="7" rx="2" fill="#451A03"/>
      <rect x="53" y="72.5" width="14" height="12" rx="2.5" fill="#FACC15" stroke="#92400E" stroke-width="1.6"/>
      <circle cx="22" cy="68" r="7.5" fill="#FDBA74" stroke="#9A3412" stroke-width="2.1"/>
      <circle cx="98" cy="68" r="7.5" fill="#FDBA74" stroke="#9A3412" stroke-width="2.1"/>
      <circle cx="60" cy="31" r="20.5" fill="#FDBA74" stroke="#9A3412" stroke-width="2.4"/>
      <path d="M40 34 C40 53, 80 53, 80 34 C74 39, 46 39, 40 34 Z" fill="#78350F"/>
      <path d="M45 21 L56 26 M75 21 L64 26" stroke="#451A03" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="52" cy="29.5" r="2.8" fill="#1E293B"/><circle cx="68" cy="29.5" r="2.8" fill="#1E293B"/>
      <path d="M52 40 Q60 36 68 40" fill="none" stroke="#FFFBEB" stroke-width="2.5" stroke-linecap="round"/>
    </g>`,
    'svg:woodcutter': `<g>
      <ellipse cx="60" cy="112" rx="26" ry="5.5" fill="rgba(30,27,75,0.20)"/>
      <rect x="45" y="84" width="11" height="23" rx="5" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="2.1"/>
      <rect x="64" y="84" width="11" height="23" rx="5" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="2.1"/>
      <ellipse cx="50" cy="107" rx="7.5" ry="4" fill="#5C2D18"/><ellipse cx="70" cy="107" rx="7.5" ry="4" fill="#5C2D18"/>
      <rect x="35" y="53" width="50" height="35" rx="11" fill="#DC2626" stroke="#881337" stroke-width="2.3"/>
      <path d="M48 53 V88 M72 53 V88 M35 67 H85 M35 78 H85" stroke="#991B1B" stroke-width="2" opacity="0.72"/>
      <circle cx="31" cy="72" r="5.2" fill="#FDE3C3" stroke="#9A5B36" stroke-width="1.8"/>
      <circle cx="89" cy="72" r="5.2" fill="#FDE3C3" stroke="#9A5B36" stroke-width="1.8"/>
      <circle cx="60" cy="35" r="18.5" fill="#FDE6C9" stroke="#9A5B36" stroke-width="2"/>
      <path d="M42 38 C43 54, 77 54, 78 38 C72 43, 48 43, 42 38 Z" fill="#78350F"/>
      <path d="M38 25 C43 11, 77 11, 82 25 Q60 29 38 25 Z" fill="#D97706" stroke="#78350F" stroke-width="2.2"/>
      <ellipse cx="53" cy="33" rx="2.4" ry="2.8" fill="#291B12"/><ellipse cx="67" cy="33" rx="2.4" ry="2.8" fill="#291B12"/>
      <circle cx="52.2" cy="31.8" r="0.9" fill="#FFF"/><circle cx="66.2" cy="31.8" r="0.9" fill="#FFF"/>
      <path d="M54 42 Q60 46 66 42" fill="none" stroke="#FFFBEB" stroke-width="2.1" stroke-linecap="round"/>
    </g>`,
    'svg:grandmother': `<g>
      <ellipse cx="60" cy="112" rx="27" ry="5.5" fill="rgba(30,27,75,0.20)"/>
      <path d="M30 104 C33 64, 43 54, 60 54 C77 54, 87 64, 90 104 Q60 109 30 104 Z" fill="#4F7CAC" stroke="#2C4C73" stroke-width="2.3"/>
      <path d="M46 68 L40 104 Q60 107 80 104 L74 68 Z" fill="#EFF6FF" stroke="#3B6998" stroke-width="1.6"/>
      <path d="M45 57 Q60 70 75 57" fill="#FFFDF7" stroke="#3B6998" stroke-width="2"/>
      <circle cx="36" cy="79" r="5" fill="#FDE3C3" stroke="#9A5B36" stroke-width="1.8"/>
      <circle cx="84" cy="79" r="5" fill="#FDE3C3" stroke="#9A5B36" stroke-width="1.8"/>
      <circle cx="60" cy="18" r="9.5" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
      <circle cx="60" cy="38" r="18.5" fill="#FDE6C9" stroke="#9A5B36" stroke-width="2"/>
      <path d="M41 37 C41 19, 79 19, 79 37 C72 28, 48 28, 41 37 Z" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.8"/>
      <circle cx="53" cy="39" r="5.5" fill="rgba(255,255,255,0.45)" stroke="#64748B" stroke-width="1.8"/>
      <circle cx="67" cy="39" r="5.5" fill="rgba(255,255,255,0.45)" stroke="#64748B" stroke-width="1.8"/>
      <line x1="58.5" y1="39" x2="61.5" y2="39" stroke="#64748B" stroke-width="1.8"/>
      <circle cx="53" cy="39" r="2.2" fill="#291B12"/><circle cx="67" cy="39" r="2.2" fill="#291B12"/>
      <ellipse cx="46.5" cy="45" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.72"/><ellipse cx="73.5" cy="45" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.72"/>
      <path d="M54 48 Q60 52.5 66 48" fill="none" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
    </g>`,
    'svg:mother_woman': `<g>
      <ellipse cx="60" cy="112" rx="27" ry="5.5" fill="rgba(30,27,75,0.20)"/>
      <path d="M31 104 C34 64, 44 54, 60 54 C76 54, 86 64, 89 104 Q60 109 31 104 Z" fill="#0EA5E9" stroke="#0369A1" stroke-width="2.3"/>
      <path d="M46 68 L41 104 Q60 107 79 104 L74 68 Z" fill="#FFFDF7" stroke="#0284C7" stroke-width="1.7"/>
      <circle cx="36" cy="79" r="5" fill="#FDE3C3" stroke="#9A5B36" stroke-width="1.8"/>
      <circle cx="84" cy="79" r="5" fill="#FDE3C3" stroke="#9A5B36" stroke-width="1.8"/>
      <ellipse cx="60" cy="37" rx="22" ry="20" fill="#7C4321" stroke="#5C2D18" stroke-width="2"/>
      <circle cx="60" cy="37" r="18" fill="#FDE6C9" stroke="#9A5B36" stroke-width="2"/>
      <path d="M42 35 C44 19, 76 19, 78 35 C71 26, 49 26, 42 35 Z" fill="#7C4321"/>
      <ellipse cx="53" cy="38" rx="2.4" ry="2.8" fill="#291B12"/><ellipse cx="67" cy="38" rx="2.4" ry="2.8" fill="#291B12"/>
      <circle cx="52.2" cy="36.8" r="0.9" fill="#FFF"/><circle cx="66.2" cy="36.8" r="0.9" fill="#FFF"/>
      <ellipse cx="47.5" cy="43.5" rx="3.2" ry="1.9" fill="#FDA4AF" opacity="0.78"/>
      <ellipse cx="72.5" cy="43.5" rx="3.2" ry="1.9" fill="#FDA4AF" opacity="0.78"/>
      <path d="M54 46.5 Q60 51 66 46.5" fill="none" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
    </g>`,
    'svg:clock_tower': `<g>
      <ellipse cx="60" cy="180" rx="42" ry="5" fill="rgba(15,23,42,0.25)"/>
      <rect x="24" y="138" width="72" height="40" rx="4" fill="#E7E5E4" stroke="#78716C" stroke-width="2.5"/>
      <path d="M26 150 H94 M26 164 H94 M48 138 V150 M72 138 V150 M38 150 V164 M82 150 V164" stroke="#A8A29E" stroke-width="1.5" opacity="0.7"/>
      <rect x="48" y="148" width="24" height="30" rx="12" fill="#854D27" stroke="#451A03" stroke-width="2.2"/>
      <circle cx="66" cy="164" r="2.2" fill="#FACC15"/>
      <rect x="32" y="54" width="56" height="86" rx="3" fill="#FDE68A" stroke="#92400E" stroke-width="2.6"/>
      <rect x="36" y="54" width="48" height="86" fill="#F59E0B" opacity="0.24"/>
      <rect x="26" y="50" width="68" height="9" rx="3" fill="#D97706" stroke="#78350F" stroke-width="2.2"/>
      <polygon points="22,52 60,12 98,52" fill="#B45309" stroke="#5C2D18" stroke-width="2.8" stroke-linejoin="round"/>
      <line x1="60" y1="2" x2="60" y2="14" stroke="#78350F" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="60" cy="9" r="4" fill="#FACC15" stroke="#78350F" stroke-width="1.8"/>
      <circle cx="60" cy="86" r="21" fill="#FFFDF7" stroke="#92400E" stroke-width="3.2"/>
      <circle cx="60" cy="86" r="17" fill="none" stroke="#F59E0B" stroke-width="1.6" stroke-dasharray="2 4.2"/>
      <line x1="60" y1="86" x2="60" y2="73" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
      <line x1="60" y1="86" x2="71" y2="86" stroke="#DC2626" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="60" cy="86" r="3" fill="#78350F"/>
      <rect x="46" y="114" width="11" height="17" rx="5.5" fill="#78350F" stroke="#451A03" stroke-width="1.8"/>
      <rect x="63" y="114" width="11" height="17" rx="5.5" fill="#78350F" stroke="#451A03" stroke-width="1.8"/>
    </g>`,
    'svg:galaxy_swirl': `<g>
      <circle cx="60" cy="60" r="44" fill="rgba(167,139,250,0.18)"/>
      <circle cx="60" cy="60" r="30" fill="rgba(251,191,36,0.18)"/>
      <path d="M60 60 C72 44, 96 48, 94 68 C92 92, 54 102, 34 86 C16 70, 22 36, 46 24 C68 14, 94 24, 102 42" fill="none" stroke="#C4B5FD" stroke-width="5.5" stroke-linecap="round" opacity="0.85"/>
      <path d="M60 60 C48 76, 24 72, 26 52 C28 28, 66 18, 86 34 C104 50, 98 84, 74 96" fill="none" stroke="#93C5FD" stroke-width="4.5" stroke-linecap="round" opacity="0.8"/>
      <circle cx="60" cy="60" r="10" fill="#FEF08A"/>
      <circle cx="60" cy="60" r="5" fill="#FFFFFF"/>
      <path d="M30 34 L34 34 M32 32 L32 36" stroke="#FEF08A" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M88 80 L94 80 M91 77 L91 83" stroke="#FEF08A" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="84" cy="36" r="2.6" fill="#FDE047"/>
      <circle cx="38" cy="84" r="2.4" fill="#E0E7FF"/>
      <circle cx="96" cy="58" r="2" fill="#FFFFFF"/>
    </g>`
  };

  const SVG_VIEWBOXES = {
    'svg:beanstalk': '0 0 120 270',
    'svg:clock_tower': '0 0 120 185',
    'svg:wolf_in_bed': '0 0 140 120'
  };

  /* ==========================================================================
     4. UNIFIED ARTWORK RENDERERS (Flashcards, Montessori, Stories, Games)
     ========================================================================== */
  window.renderEmojiArt = function (emoji, wordHint = '', sizeClass = 'md') {
    const key = String(wordHint || '').toLowerCase().trim();
    if (key && PEDAGOGICAL_3D_SVGS[key]) {
      const vb = SVG_VIEWBOXES[key] || '0 0 120 120';
      return `<svg class="custom-card-svg size-${ sizeClass }" viewBox="${ vb }" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${ PEDAGOGICAL_3D_SVGS[key] }</svg>`;
    }
    return sizeClass === 'sm' ? buildArtImg(emoji, 'card-vector-img is-sm', 'pic-emoji') : buildArtImg(emoji, 'card-vector-img', 'art-emoji-giant');
  };

  window.renderCardArtHTML = function (card, mode = 'card') {
    if (!card) return '';

    // 0. The storybook character of the word
    const drawn = window.StoryLook?.picture?.(card);
    if (drawn) return drawn;

    // 1. Glossy Montessori Color Tablet
    if (card.colorHex) {
      if (mode === 'compact') {
        return `<span class="pic-swatch" style="background:${ card.colorHex }"></span>`;
      }
      return `
        <div class="color-swatch-giant montessori-tablet" style="background: ${ card.colorHex };">
          <div class="swatch-gloss" aria-hidden="true"></div>
          <span class="swatch-emblem">${ buildArtImg(card.emoji, 'swatch-vector-img', 'swatch-emoji-fb') }</span>
        </div>
      `;
    }

    // 2. Montessori Number Counter
    if (typeof card.numberVal === 'number') {
      if (mode === 'compact') {
        return `<span class="pic-number">${ card.numberVal }</span>`;
      }
      const isLarge = card.numberVal > 10;
      const repeatedIcons = Array.from({ length: card.numberVal }, () => card.countIcon).join('');
      return `
        <div class="number-badge-giant ${ isLarge ? 'is-large' : '' }">
          <span>${ card.numberVal }</span>
          <div class="number-dots-row ${ isLarge ? 'compact' : '' }">${ repeatedIcons }</div>
        </div>
      `;
    }

    // 3. Plush 3D-Shaded Pedagogical Montessori Diagrams (Geometry / Textures / Opposites)
    const key = String(card.en || '').toLowerCase().trim();
    if (PEDAGOGICAL_3D_SVGS[key]) {
      const sizeCls = mode === 'compact' ? 'sm' : 'lg';
      return `
        <div class="storybook-art-wrap is-custom-svg size-${ sizeCls }">
          <svg class="custom-card-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            ${ PEDAGOGICAL_3D_SVGS[key] }
          </svg>
          ${ mode === 'compact' ? '' : '<span class="art-ground-shadow" aria-hidden="true"></span>' }
        </div>
      `;
    }

    // 4. The picture of its emoji
    if (mode === 'compact') {
      return buildArtImg(card.emoji, 'card-vector-img is-sm', 'pic-emoji');
    }
    return `
      <div class="storybook-art-wrap is-vector">
        <span class="art-vignette-halo" aria-hidden="true"></span>
        ${ buildArtImg(card.emoji, 'card-vector-img', 'art-emoji-giant') }
        <span class="art-ground-shadow" aria-hidden="true"></span>
      </div>
    `;
  };

  /* ==========================================================================
     5. HOME: HUB CARD FRAMES, GAME COVERS AND LEO'S GREETING
     ========================================================================== */
  const HERO_GREETINGS = [
    ['Hi', "Let's play and learn!", 'Cùng các bạn thú vừa chơi vừa học nhé!'],
    ['Hello', 'Ready for new words?', 'Sẵn sàng khám phá từ vựng mới chưa nào?'],
    ['Yay', 'You are doing great!', 'Bé đang học giỏi lắm đấy!']
  ];

  function hydrateStorybookUI() {
    // 1. Header badge and hub cards: storybook.js draws their pictures, these classes shape the frames
    const headerMascot = document.querySelector('#btn-home-logo .mascot-badge');
    if (headerMascot) {
      headerMascot.classList.add('is-svg-mascot');
      headerMascot.textContent = '';
    }
    ['vocab', 'srs', 'milestones', 'stories', 'games', 'phonics', 'writing', 'boardgames', 'treehouse', 'bedtime', 'scavenger'].forEach(key => {
      const btn = document.getElementById(`hub-btn-${ key }`);
      const iconWrap = btn && btn.querySelector('.hub-icon-wrap');
      if (!iconWrap) return;
      btn.classList.add('is-scenic-hub');
      iconWrap.classList.add('is-svg-hub', 'is-scenic-banner');
    });

    // 2. Game tiles -> a small drawn scene for each game
    document.querySelectorAll('#games-grid .game-tile').forEach(tile => {
      const cover = window.StorybookArt?.cover?.(tile.dataset.game || tile.dataset.boardgame);
      const iconBox = tile.querySelector('.game-tile-icon');
      if (!cover || !iconBox) return;
      tile.classList.add('is-scenic-game');
      iconBox.classList.add('is-scenic-banner');
      iconBox.innerHTML = cover;
    });

    document.querySelector('#view-home .home-dashboard-grid')?.classList.add('is-storybook-world');
  }

  window.refreshHomeHero = function () {
    const card = document.getElementById('recent-activity-card');
    if (!card) return;
    let hero = document.getElementById('home-hero-mascot');
    if (!hero) {
      card.classList.add('has-hero');
      hero = document.createElement('div');
      hero.className = 'home-hero';
      hero.id = 'home-hero-mascot';
      hero.innerHTML = `
        <button type="button" class="home-hero-leo" aria-label="Sư tử Leo">${ window.renderMascotSvg('leo', 'wave', false) }</button>
        <div class="home-hero-bubble">
          <strong class="hero-line-en"></strong>
          <span class="hero-line-vi"></span>
        </div>`;
      card.insertBefore(hero, card.querySelector('.recent-body'));
      hero.querySelector('.home-hero-leo').addEventListener('click', () => {
        const en = hero.querySelector('.hero-line-en').textContent;
        const leo = hero.querySelector('.home-hero-leo');
        leo.classList.remove('is-jumping');
        void leo.offsetWidth;
        leo.classList.add('is-jumping');
        if (typeof window.speakEnglish === 'function') window.speakEnglish(en, 0.92);
      });
    }
    const prof = typeof window.getActiveProfile === 'function' ? window.getActiveProfile() : null;
    const name = prof && prof.name ? prof.name : 'friend';
    const [hi, en, vi] = HERO_GREETINGS[new Date().getDate() % HERO_GREETINGS.length];
    hero.querySelector('.hero-line-en').textContent = `${ hi }, ${ name }! ${ en }`;
    hero.querySelector('.hero-line-vi').textContent = vi;
  };

  /* Montessori colors for the big flashcard word: vowels blue, consonants red */
  window.renderColorfulWord = function (word) {
    const esc = ch => ch.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return Array.from(String(word || '')).map((ch, i) => {
      if (!/[a-z]/i.test(ch)) return `<span class="cw-gap">${ esc(ch) }</span>`;
      const cls = /[aeiou]/i.test(ch) ? 'cw-vowel' : 'cw-consonant';
      return `<span class="cw-letter ${ cls }" style="animation-delay:${ Math.min(i * 22, 180) }ms">${ ch }</span>`;
    }).join('');
  };

  document.addEventListener('DOMContentLoaded', () => {
    hydrateStorybookUI();
    window.refreshHomeHero();
  });
})();
