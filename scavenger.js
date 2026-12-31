/**
 * English4Kids — Real-World Scavenger Hunt & Gemini Vision Camera (scavenger.js)
 * ------------------------------------------------------------------------------
 * Connects English vocabulary directly to real objects around the child's home:
 *  - Tab 1 (0đ Offline): 42 real-world missions across Pre-A1, A1, A2–B2.
 *    5 missions per round, gentle speed timer, mic read-aloud check, +3 ⭐/item + +5 ⭐ bonus.
 *  - Tab 2 (Optional Camera AI): <input type="file" accept="image/*" capture="environment">,
 *    client-side <canvas> resize (<=768px JPEG 0.78), Gemini Vision API reusing
 *    e4k_talk_prefs_v1 API key & model fallback chain, saves to child's "My Discovered Words".
 *
 * Security: All AI-returned & user strings are escaped via escapeHtml before rendering.
 */
(function () {
  'use strict';

  const TALK_PREFS_KEY = 'e4k_talk_prefs_v1';
  const $ = id => document.getElementById(id);

  const SCAVENGER_MISSIONS = [
    // --- Pre-A1 (14 missions: colors, everyday objects, basic textures) ---
    { id: 'sc_red',     tier: 'Pre-A1', word: 'Red',        ipa: '/red/',        vi: 'Màu đỏ',            icon: '🔴', promptEn: 'Find something RED! Can you bring a red object?',            hintVi: 'Tìm một đồ vật có màu đỏ quanh nhà!' },
    { id: 'sc_blue',    tier: 'Pre-A1', word: 'Blue',       ipa: '/bluː/',       vi: 'Màu xanh dương',    icon: '🔵', promptEn: 'Find something BLUE! Look around for blue!',                 hintVi: 'Tìm một đồ vật màu xanh nước biển!' },
    { id: 'sc_yellow',  tier: 'Pre-A1', word: 'Yellow',     ipa: '/ˈjel.oʊ/',    vi: 'Màu vàng',          icon: '🟡', promptEn: 'Find something YELLOW like the bright sun!',                 hintVi: 'Tìm một đồ vật có màu vàng tươi!' },
    { id: 'sc_green',   tier: 'Pre-A1', word: 'Green',      ipa: '/ɡriːn/',      vi: 'Màu xanh lá',       icon: '🟢', promptEn: 'Find something GREEN like a leaf!',                          hintVi: 'Tìm một đồ vật màu xanh lá cây!' },
    { id: 'sc_cup',     tier: 'Pre-A1', word: 'Cup',        ipa: '/kʌp/',        vi: 'Cái cốc / ly',      icon: '🥤', promptEn: 'Bring a CUP! Can you find a cup?',                           hintVi: 'Tìm một chiếc cốc hoặc ly uống nước!' },
    { id: 'sc_spoon',   tier: 'Pre-A1', word: 'Spoon',      ipa: '/spuːn/',      vi: 'Cái thìa / muỗng',  icon: '🥄', promptEn: 'Bring a SPOON from the table or kitchen!',                   hintVi: 'Tìm một chiếc thìa sạch quanh nhà!' },
    { id: 'sc_book',    tier: 'Pre-A1', word: 'Book',       ipa: '/bʊk/',        vi: 'Quyển sách',        icon: '📖', promptEn: 'Find a BOOK! Bring your favorite book!',                     hintVi: 'Tìm một quyển sách hoặc truyện tranh!' },
    { id: 'sc_pillow',  tier: 'Pre-A1', word: 'Pillow',     ipa: '/ˈpɪl.oʊ/',    vi: 'Cái gối',           icon: '🛏️', promptEn: 'Touch a soft PILLOW! Can you find a pillow?',                hintVi: 'Chạm vào một chiếc gối êm trên giường hoặc ghế!' },
    { id: 'sc_shoe',    tier: 'Pre-A1', word: 'Shoe',       ipa: '/ʃuː/',        vi: 'Chiếc giày / dép',  icon: '👟', promptEn: 'Find a SHOE near the door!',                                 hintVi: 'Tìm một chiếc giày hoặc dép của bé!' },
    { id: 'sc_ball',    tier: 'Pre-A1', word: 'Ball',       ipa: '/bɔːl/',       vi: 'Quả bóng',          icon: '⚽', promptEn: 'Find a BALL or something round you can roll!',               hintVi: 'Tìm một quả bóng hoặc đồ chơi tròn!' },
    { id: 'sc_soft',    tier: 'Pre-A1', word: 'Soft',       ipa: '/sɒft/',       vi: 'Mềm mại',           icon: '🧸', promptEn: 'Touch something SOFT! Like a teddy bear or blanket!',        hintVi: 'Chạm vào một thứ thật mềm mại (gấu bông, chăn)!' },
    { id: 'sc_big',     tier: 'Pre-A1', word: 'Big',        ipa: '/bɪɡ/',        vi: 'To lớn',            icon: '📦', promptEn: 'Point to something BIG in your room!',                       hintVi: 'Chỉ vào một đồ vật thật TO trong phòng!' },
    { id: 'sc_small',   tier: 'Pre-A1', word: 'Small',      ipa: '/smɔːl/',      vi: 'Nhỏ bé',            icon: '🔘', promptEn: 'Find something SMALL that fits in your hand!',               hintVi: 'Tìm một đồ vật NHỎ gọn vừa lòng bàn tay!' },
    { id: 'sc_pencil',  tier: 'Pre-A1', word: 'Pencil',     ipa: '/ˈpen.səl/',   vi: 'Bút chì / bút vẽ',  icon: '✏️', promptEn: 'Find a PENCIL or crayon for drawing!',                       hintVi: 'Tìm một cây bút chì hoặc bút màu!' },

    // --- A1 (14 missions: household items & sensory properties) ---
    { id: 'sc_clock',      tier: 'A1', word: 'Clock',      ipa: '/klɒk/',         vi: 'Đồng hồ',          icon: '⏰', promptEn: 'Find a CLOCK! What time does it show?',                   hintVi: 'Tìm một chiếc đồng hồ treo tường hoặc để bàn!' },
    { id: 'sc_toothbrush', tier: 'A1', word: 'Toothbrush', ipa: '/ˈtuːθ.brʌʃ/',   vi: 'Bàn chải đánh răng',icon: '🪥', promptEn: 'Point to a TOOTHBRUSH! We brush our teeth twice a day.',  hintVi: 'Tìm chiếc bàn chải đánh răng của bé!' },
    { id: 'sc_mirror',     tier: 'A1', word: 'Mirror',     ipa: '/ˈmɪr.ər/',      vi: 'Cái gương',        icon: '🪞', promptEn: 'Look in a MIRROR and give a big smile!',                  hintVi: 'Tìm một chiếc gương và mỉm cười thật tươi!' },
    { id: 'sc_towel',      tier: 'A1', word: 'Towel',      ipa: '/ˈtaʊ.əl/',      vi: 'Khăn lau',         icon: '🧻', promptEn: 'Find a clean TOWEL in your home!',                        hintVi: 'Tìm một chiếc khăn mặt hoặc khăn tay!' },
    { id: 'sc_bottle',     tier: 'A1', word: 'Bottle',     ipa: '/ˈbɒt.əl/',      vi: 'Chai / bình nước', icon: '🍼', promptEn: 'Find a water BOTTLE! Stay hydrated!',                     hintVi: 'Tìm một bình nước hoặc chai nước!' },
    { id: 'sc_key',        tier: 'A1', word: 'Key',        ipa: '/kiː/',          vi: 'Chìa khóa',        icon: '🔑', promptEn: 'Spot a KEY on a table or hook!',                          hintVi: 'Tìm thấy một chiếc chìa khóa trong nhà!' },
    { id: 'sc_bag',        tier: 'A1', word: 'Backpack',   ipa: '/ˈbæk.pæk/',     vi: 'Ba lô / cặp sách', icon: '🎒', promptEn: 'Find your BACKPACK or school bag!',                       hintVi: 'Tìm chiếc ba lô hoặc cặp đi học của bé!' },
    { id: 'sc_hat',        tier: 'A1', word: 'Hat',        ipa: '/hæt/',          vi: 'Cái mũ / nón',     icon: '🧢', promptEn: 'Find a HAT and put it on your head!',                     hintVi: 'Tìm một chiếc mũ và đội thử lên đầu!' },
    { id: 'sc_chair',      tier: 'A1', word: 'Chair',      ipa: '/tʃeər/',        vi: 'Cái ghế',          icon: '🪑', promptEn: 'Touch a CHAIR! How many legs does it have?',              hintVi: 'Chạm vào một chiếc ghế và đếm chân ghế!' },
    { id: 'sc_round',      tier: 'A1', word: 'Round',      ipa: '/raʊnd/',        vi: 'Hình tròn',        icon: '⚪', promptEn: 'Find something ROUND like a plate or coin!',              hintVi: 'Tìm một vật có hình tròn (đĩa, nắp hộp, đồng xu)!' },
    { id: 'sc_cold',       tier: 'A1', word: 'Cold',       ipa: '/koʊld/',        vi: 'Lạnh mát',         icon: '🧊', promptEn: 'Find something COLD in the kitchen or fridge!',           hintVi: 'Tìm một thứ mát lạnh (ly nước mát, hộp sữa)!' },
    { id: 'sc_heavy',      tier: 'A1', word: 'Heavy',      ipa: '/ˈhev.i/',       vi: 'Nặng',             icon: '🪨', promptEn: 'Point to something HEAVY that you should not lift alone!',hintVi: 'Chỉ vào một đồ vật NẶNG trong nhà!' },
    { id: 'sc_light',      tier: 'A1', word: 'Light',      ipa: '/laɪt/',         vi: 'Nhẹ tênh',         icon: '🪶', promptEn: 'Find something very LIGHT like a piece of paper!',        hintVi: 'Tìm một đồ vật thật NHẸ (tờ giấy, khăn giấy)!' },
    { id: 'sc_shiny',      tier: 'A1', word: 'Shiny',      ipa: '/ˈʃaɪ.ni/',      vi: 'Sáng bóng',        icon: '✨', promptEn: 'Find something SHINY that reflects light!',               hintVi: 'Tìm một đồ vật SÁNG BÓNG phản chiếu ánh sáng!' },

    // --- A2-B2 (14 missions: materials, categories, critical thinking) ---
    { id: 'sc_wood',       tier: 'A2-B2', word: 'Wooden',      ipa: '/ˈwʊd.ən/',      vi: 'Làm bằng gỗ',          icon: '🪵', promptEn: 'Find something MADE OF WOOD in your house!',                   hintVi: 'Tìm một vật làm bằng GỖ (bàn, ghế, đũa, thước)!' },
    { id: 'sc_plastic',    tier: 'A2-B2', word: 'Plastic',     ipa: '/ˈplæs.tɪk/',    vi: 'Làm bằng nhựa',        icon: '🧴', promptEn: 'Find something MADE OF PLASTIC!',                              hintVi: 'Tìm một đồ dùng làm bằng NHỰA!' },
    { id: 'sc_metal',      tier: 'A2-B2', word: 'Metal',       ipa: '/ˈmet.əl/',      vi: 'Làm bằng kim loại',    icon: '🔩', promptEn: 'Find something MADE OF METAL that feels cool to touch!',       hintVi: 'Tìm một vật làm bằng KIM LOẠI!' },
    { id: 'sc_recycle',    tier: 'A2-B2', word: 'Recyclable',  ipa: '/ˌriːˈsaɪ.klə.bəl/', vi: 'Có thể tái chế',   icon: '♻️', promptEn: 'Find something RECYCLABLE like paper, cardboard, or a bottle!',hintVi: 'Tìm một vật có thể TÁI CHẾ (giấy, bìa, chai nhựa)!' },
    { id: 'sc_numbers',    tier: 'A2-B2', word: 'Numbers',     ipa: '/ˈnʌm.bərz/',    vi: 'Vật có chữ số',        icon: '🔢', promptEn: 'Find an object WITH NUMBERS printed on it!',                   hintVi: 'Tìm một đồ vật có in CHỮ SỐ trên đó (lịch, điều khiển, thước)!' },
    { id: 'sc_letters',    tier: 'A2-B2', word: 'Alphabet',    ipa: '/ˈæl.fə.bet/',   vi: 'Vật có chữ tiếng Anh', icon: '🔤', promptEn: 'Find an item with ENGLISH LETTERS written on it!',             hintVi: 'Tìm một món đồ trong nhà có in chữ TIẾNG ANH!' },
    { id: 'sc_triangle',   tier: 'A2-B2', word: 'Triangle',    ipa: '/ˈtraɪ.æŋ.ɡəl/', vi: 'Hình tam giác',        icon: '🔺', promptEn: 'Spot a TRIANGLE shape somewhere around you!',                  hintVi: 'Tìm một vật có hình TAM GIÁC (móc áo, thước ê-ke, họa tiết)!' },
    { id: 'sc_electronic', tier: 'A2-B2', word: 'Electronic',  ipa: '/ɪˌlekˈtrɒn.ɪk/',vi: 'Thiết bị điện tử',     icon: '🔌', promptEn: 'Point to an ELECTRONIC device in your room!',                  hintVi: 'Chỉ vào một thiết bị ĐIỆN TỬ (quạt, đèn, tivi, đồng hồ)!' },
    { id: 'sc_transparent',tier: 'A2-B2', word: 'Transparent', ipa: '/trænˈspær.ənt/',vi: 'Trong suốt',           icon: '🥛', promptEn: 'Find something TRANSPARENT that you can see right through!',   hintVi: 'Tìm một vật TRONG SUỐT nhìn xuyên qua được (ly thủy tinh, cửa kính)!' },
    { id: 'sc_fragrant',   tier: 'A2-B2', word: 'Fragrant',    ipa: '/ˈfreɪ.ɡrənt/',  vi: 'Có mùi thơm',          icon: '🌸', promptEn: 'Find something FRAGRANT that smells nice, like soap or flowers!', hintVi: 'Tìm một vật có MÙI THƠM dễ chịu (hoa, xà phòng, trái cây)!' },
    { id: 'sc_kitchen',    tier: 'A2-B2', word: 'Utensil',     ipa: '/juːˈten.səl/',  vi: 'Dụng cụ nhà bếp',      icon: '🍳', promptEn: 'Name and find a useful kitchen UTENSIL!',                      hintVi: 'Tìm một dụng cụ dùng trong nhà bếp!' },
    { id: 'sc_weather',    tier: 'A2-B2', word: 'Umbrella',    ipa: '/ʌmˈbrel.ə/',    vi: 'Đồ che mưa / nắng',    icon: '☂️', promptEn: 'Find something that protects you from rain or sun!',           hintVi: 'Tìm một vật giúp che mưa hoặc che nắng (ô, áo mưa, mũ)!' },
    { id: 'sc_story',      tier: 'A2-B2', word: 'Storybook',   ipa: '/ˈstɔːr.i.bʊk/', vi: 'Sách kể chuyện',       icon: '📚', promptEn: 'Find a STORYBOOK or comic that tells a great story!',          hintVi: 'Tìm một cuốn sách hoặc truyện có câu chuyện thú vị!' },
    { id: 'sc_organizer',  tier: 'A2-B2', word: 'Container',   ipa: '/kənˈteɪ.nər/',  vi: 'Hộp / giỏ đựng đồ',    icon: '🧺', promptEn: 'Find a CONTAINER or basket that keeps things neat and tidy!',  hintVi: 'Tìm một chiếc hộp, giỏ hoặc ngăn đựng đồ gọn gàng!' }
  ];

  const DEFAULT_VISION_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash',
    'gemini-3.8-flash',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash'
  ];

  let activeTab = 'offline';  // 'offline' | 'camera'
  let activeTier = 'age';     // 'age' | 'Pre-A1' | 'A1' | 'A2-B2' | 'all'
  let roundMissions = [];
  let roundIdx = 0;
  let roundStep = 'find';     // 'find' | 'speak' | 'done'
  let roundElapsedSec = 0;
  let roundTimerId = null;
  let scavRec = null;

  let visionResult = null;
  let visionPreviewUrl = '';
  let visionBusy = false;

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function ensureScavengerState() {
    if (typeof state === 'undefined') {
      return { completedOffline: [], capturedWords: [] };
    }
    if (!state.scavenger || typeof state.scavenger !== 'object') {
      state.scavenger = { completedOffline: [], capturedWords: [] };
    }
    if (!Array.isArray(state.scavenger.completedOffline)) state.scavenger.completedOffline = [];
    if (!Array.isArray(state.scavenger.capturedWords)) state.scavenger.capturedWords = [];
    return state.scavenger;
  }

  function awardScavengerStars(amount) {
    if (typeof state !== 'undefined' && amount > 0) {
      state.stars = (state.stars || 0) + amount;
      if (typeof saveProgress === 'function') saveProgress();
      if (typeof updateHeaderAndMissionUI === 'function') updateHeaderAndMissionUI();
    }
  }

  function stopScavMic() {
    if (window.SpeechCoach && (window.SpeechCoach.isActive('scav-offline') || window.SpeechCoach.isActive('scav-vision'))) {
      window.SpeechCoach.stopAll();
    }
    if (scavRec) {
      try { scavRec.onresult = null; scavRec.onerror = null; scavRec.onend = null; scavRec.stop(); } catch { /* ignore */ }
      scavRec = null;
    }
  }

  function stopRoundTimer() {
    if (roundTimerId) {
      clearInterval(roundTimerId);
      roundTimerId = null;
    }
  }

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${ String(m).padStart(2, '0') }:${ String(s).padStart(2, '0') }`;
  }

  function getAgeRecommendedTier() {
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    if (!ag) return 'Pre-A1';
    if (ag.id === 'age_4_5' || ag.id === 'age_6_7') return 'Pre-A1';
    if (ag.id === 'age_8_10') return 'A1';
    return 'A2-B2';
  }

  function shuffleCopy(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /* ==========================================================================
     1. TAB 1: OFFLINE REAL-WORLD SCAVENGER HUNT (42 MISSIONS • 0đ)
     ========================================================================== */
  function startNewOfflineRound() {
    stopScavMic();
    stopRoundTimer();

    const tier = activeTier === 'age' ? getAgeRecommendedTier() : activeTier;
    const pool = tier === 'all'
      ? SCAVENGER_MISSIONS
      : SCAVENGER_MISSIONS.filter(m => m.tier === tier);

    const sc = ensureScavengerState();
    const unseen = pool.filter(m => !sc.completedOffline.includes(m.id));
    const seen = pool.filter(m => sc.completedOffline.includes(m.id));
    const picked = [...shuffleCopy(unseen), ...shuffleCopy(seen)].slice(0, 5);

    roundMissions = picked;
    roundIdx = 0;
    roundStep = 'find';
    roundElapsedSec = 0;

    roundTimerId = setInterval(() => {
      const view = $('view-scavenger');
      if (!view || !view.classList.contains('active') || activeTab !== 'offline' || roundStep === 'done') return;
      roundElapsedSec += 1;
      const tEl = $('scav-round-timer');
      if (tEl) tEl.textContent = `⏱️ ${ formatTimer(roundElapsedSec) }`;
    }, 1000);

    renderOfflineStage(true);
  }

  function completeCurrentOfflineItem(praiseMsg = '') {
    stopScavMic();
    const m = roundMissions[roundIdx];
    if (!m) return;

    const sc = ensureScavengerState();
    if (!sc.completedOffline.includes(m.id)) {
      sc.completedOffline.push(m.id);
    }
    if (typeof window.findVocabCardByEnglish === 'function' && typeof window.enrollCardInSrs === 'function') {
      const matched = window.findVocabCardByEnglish(m.word);
      if (matched && matched.id) window.enrollCardInSrs(matched.id);
    }
    awardScavengerStars(3);
    if (typeof playSoundEffect === 'function') playSoundEffect('star');

    if (roundIdx < roundMissions.length - 1) {
      roundIdx += 1;
      roundStep = 'find';
      renderOfflineStage(true, praiseMsg || `🎉 Tuyệt vời! +3 ⭐ cho từ "${ m.word }"!`);
    } else {
      roundStep = 'done';
      stopRoundTimer();
      awardScavengerStars(5);
      if (typeof launchConfettiBurst === 'function') launchConfettiBurst();
      renderOfflineStage(false);
    }
    refreshScavengerHubBadges();
  }

  function startOfflineMicCheck(targetWord) {
    const fb = $('scav-mic-feedback');
    const btn = $('btn-scav-mic');
    const coach = window.SpeechCoach;
    if (!coach) return;

    if (coach.isActive('scav-offline')) {
      coach.finishActive();
      return;
    }

    stopScavMic();
    const myRoundIdx = roundIdx;
    const retry = () => startOfflineMicCheck(targetWord);

    coach.startSession({
      id: 'scav-offline',
      targetText: targetWord,
      passThreshold: 60,
      onStateChange(st) {
        if (!btn) return;
        const active = st === 'listening';
        btn.classList.toggle('is-listening', active);
        btn.textContent = active ? '🔴 Đang nghe... (Bấm chấm)' : `🎙️ Đọc to "${ targetWord }"`;
      },
      onLevel(lv) {
        coach.updateMeter(fb, lv);
      },
      onInterim(live) {
        coach.renderFeedback(fb, {
          mode: 'listening',
          targetText: targetWord,
          liveText: live,
          baseClass: 'scav-mic-feedback'
        }, { onFinish: () => coach.finishActive() });
      },
      onResult(res, media) {
        if (roundIdx !== myRoundIdx || roundStep !== 'speak') return;
        if (res.passed) {
          playSoundEffect(res.stars === 3 ? 'star' : 'correct');
          if (res.stars === 3 && typeof launchConfettiBurst === 'function') launchConfettiBurst();
          coach.renderFeedback(fb, {
            mode: 'result',
            targetText: targetWord,
            result: res,
            media,
            bonusStars: 3,
            baseClass: 'scav-mic-feedback',
            praiseOverride: `Phát âm chuẩn "${ res.heard }"! Bấm nút Xác nhận để qua thử thách tiếp hoặc nghe lại giọng bé nhé!`
          }, { onRetry: retry });
        } else {
          playSoundEffect('pop');
          coach.renderFeedback(fb, {
            mode: 'result',
            targetText: targetWord,
            result: res,
            media,
            baseClass: 'scav-mic-feedback'
          }, { onRetry: retry });
        }
      },
      onEmpty(info) {
        coach.renderFeedback(fb, {
          mode: info && info.fallbackRecordOnly ? 'record_only' : 'empty',
          targetText: targetWord,
          baseClass: 'scav-mic-feedback',
          media: info && info.audioUrl ? { audioUrl: info.audioUrl, audioBlob: info.audioBlob, mimeType: info.mimeType } : null,
          message: info && info.fallbackRecordOnly
            ? `🎙️ Đã ghi âm! Bé nghe lại giọng mình rồi bấm Xác nhận nhận +3 ⭐ nhé!`
            : '🎙️ Chưa nghe rõ — bé thử đọc lại hoặc bấm nút Xác nhận để nhận +3 ⭐ nhé!'
        }, { onRetry: retry });
      },
      onError(code, msg, media) {
        coach.renderFeedback(fb, {
          mode: 'error',
          code,
          message: msg,
          targetText: targetWord,
          baseClass: 'scav-mic-feedback',
          media
        }, { onRetry: retry });
      }
    });

    coach.renderFeedback(fb, {
      mode: 'listening',
      targetText: targetWord,
      baseClass: 'scav-mic-feedback',
      promptVi: `Đang nghe bé đọc to "${ targetWord }"…`
    }, { onFinish: () => coach.finishActive() });
  }

  /* ---------- Animals that come to cheer: other ones each time ---------- */
  let lastGuests = [];

  function inviteGuests(count) {
    // characters that are always loaded (the other topics have to be fetched first) and have a call
    const all = Object.keys(window.AnimalSounds?.CLIPS || {}).filter(id => !id.includes('_') && !lastGuests.includes(id));
    if (!window.StoryLook || !all.length) return [];
    lastGuests = Array.from({ length: count }, () => all.splice(Math.floor(Math.random() * all.length), 1)[0]);
    return lastGuests;
  }

  const guestHtml = id => `<span class="scav-guest" aria-hidden="true">${ window.StoryLook.figure(id) }</span>`;

  /** They perform one after another; the last one gives its call. */
  function greetGuests(stage) {
    const guests = [...stage.querySelectorAll('.scav-guest')];
    guests.forEach((el, i) => setTimeout(() => {
      if (el.isConnected) window.CardLife?.cheer(el, { call: i === guests.length - 1 });
    }, i * 450));
  }

  function renderOfflineStage(autoSpeak = false, toastMsg = '') {
    const stage = $('scav-offline-stage');
    if (!stage) return;
    const sc = ensureScavengerState();

    // Sync tier pills
    document.querySelectorAll('#scav-tier-pills [data-scav-tier]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.scavTier === activeTier);
    });

    if (roundStep === 'done') {
      stage.innerHTML = `
        <div class="scav-done-card">
          <div class="scav-guests">${ inviteGuests(3).map(guestHtml).join('') }</div>
          <div class="scav-done-emoji" aria-hidden="true">🏆🎉</div>
          <h3>Xuất sắc! Bé hoàn thành cả 5 thử thách Săn Đồ Vật!</h3>
          <p>Thời gian vui vẻ: <strong>${ formatTimer(roundElapsedSec) }</strong> • Thưởng hoàn thành vòng: <strong>+5 ⭐</strong> (Tổng đã săn: ${ sc.completedOffline.length }/${ SCAVENGER_MISSIONS.length } nhiệm vụ)</p>
          <button type="button" class="btn-action-mastered" id="btn-scav-new-round">🔄 Chơi vòng 5 thử thách mới</button>
        </div>
      `;
      greetGuests(stage);
      $('btn-scav-new-round')?.addEventListener('click', () => {
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        startNewOfflineRound();
      });
      return;
    }

    const m = roundMissions[roundIdx];
    if (!m) return;

    stage.innerHTML = `
      <div class="scav-round-head">
        <span class="scav-step-pill">🎯 Thử thách ${ roundIdx + 1 } / ${ roundMissions.length } • ${ escapeHtml(m.tier) }</span>
        <span class="scav-timer-pill" id="scav-round-timer">⏱️ ${ formatTimer(roundElapsedSec) }</span>
        <span class="scav-done-count">✅ Đã săn: ${ sc.completedOffline.length }/${ SCAVENGER_MISSIONS.length }</span>
      </div>
      ${ toastMsg ? `<div class="scav-toast-ok">${ escapeHtml(toastMsg) }</div>` : '' }
      <div class="scav-mission-card">
        <div class="scav-mission-top">
          <div class="scav-mission-icon" aria-hidden="true">${ m.icon }</div>
          ${ roundStep === 'speak' ? inviteGuests(1).map(guestHtml).join('') : '' }
        </div>
        <h3 class="scav-mission-prompt">${ escapeHtml(m.promptEn) }</h3>
        <div class="scav-word-line">
          <strong>${ escapeHtml(m.word) }</strong>
          <span>${ escapeHtml(m.ipa) }</span>
          <em>— ${ escapeHtml(m.vi) }</em>
        </div>
        <p class="scav-mission-hint">💡 ${ escapeHtml(m.hintVi) }</p>

        <div class="scav-mission-actions">
          <button type="button" class="btn-secondary-pill" id="btn-scav-replay">🔊 Nghe Leo đọc nhiệm vụ</button>
          ${ roundStep === 'find'
            ? `<button type="button" class="btn-action-mastered scav-found-btn" id="btn-scav-found">🎉 Bé tìm thấy rồi!</button>`
            : `
              <button type="button" class="btn-speak-primary" id="btn-scav-mic">🎙️ Đọc to "${ escapeHtml(m.word) }"</button>
              <button type="button" class="btn-action-mastered" id="btn-scav-confirm">✅ Xác nhận &amp; Nhận +3 ⭐</button>
            ` }
        </div>
        <div class="scav-mic-feedback hidden" id="scav-mic-feedback" role="status"></div>
      </div>
    `;

    $('btn-scav-replay')?.addEventListener('click', () => {
      if (typeof window.speakEnglish === 'function') window.speakEnglish(m.promptEn, 0.9);
    });

    $('btn-scav-found')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('correct');
      roundStep = 'speak';
      renderOfflineStage(false);
      if (typeof window.speakEnglish === 'function') {
        window.speakEnglish(`Awesome! Now say: ${ m.word }!`, 0.9);
      }
      greetGuests(stage);
    });

    $('btn-scav-mic')?.addEventListener('click', () => startOfflineMicCheck(m.word));
    $('btn-scav-confirm')?.addEventListener('click', () => completeCurrentOfflineItem());

    if (autoSpeak && typeof window.speakEnglish === 'function') {
      window.speakEnglish(m.promptEn, 0.9);
    }
  }

  /* ==========================================================================
     2. TAB 2: OPTIONAL GEMINI VISION CAMERA AI (REUSES e4k_talk_prefs_v1)
     ========================================================================== */
  function getGeminiVisionConfig() {
    if (typeof window.getTalkGeminiConfig === 'function') {
      return window.getTalkGeminiConfig();
    }
    try {
      const raw = localStorage.getItem(TALK_PREFS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        apiKey: (parsed.geminiKey || '').trim(),
        model: parsed.geminiModel || 'gemini-3.5-flash-lite',
        discoveredModels: [],
        fallbackModels: DEFAULT_VISION_MODELS
      };
    } catch {
      return { apiKey: '', model: 'gemini-3.5-flash-lite', discoveredModels: [], fallbackModels: DEFAULT_VISION_MODELS };
    }
  }

  function resizeImageToJpegBase64(file, maxDim = 768, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được ảnh đã chọn.'));
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        const img = new Image();
        img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
        img.onload = () => {
          let w = img.naturalWidth || img.width || 512;
          let h = img.naturalHeight || img.height || 512;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const outUrl = canvas.toDataURL('image/jpeg', quality);
          const base64 = outUrl.replace(/^data:image\/\w+;base64,/, '');
          resolve({ dataUrl: outUrl, base64, mimeType: 'image/jpeg' });
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function parseVisionJson(rawText) {
    const cleaned = String(rawText || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed && parsed.wordEn) return parsed;
    } catch {
      const m = cleaned.match(/\{[\s\S]*\}/);
      if (m) {
        try {
          const parsed = JSON.parse(m[0]);
          if (parsed && parsed.wordEn) return parsed;
        } catch { /* ignore */ }
      }
    }
    throw new Error('Phản hồi từ Gemini Vision không đúng định dạng JSON.');
  }

  async function callGeminiVisionForObject(base64Data, mimeType) {
    const cfg = getGeminiVisionConfig();
    if (!cfg.apiKey) throw new Error('NO_KEY');

    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    const cefr = ag && Array.isArray(ag.levels) ? ag.levels.join('–') : 'Pre-A1–A1';

    const prompt = [
      `Identify the main everyday child-safe object in this photo for a Vietnamese child learning English (CEFR level: ${ cefr }).`,
      'Return ONLY valid JSON with these exact keys:',
      '{"wordEn":"English noun (1-3 words)","ipa":"/IPA/","wordVi":"Nghĩa tiếng Việt ngắn gọn","exampleEn":"1 fun child-friendly English sentence using the word","exampleVi":"Dịch tiếng Việt câu ví dụ","emoji":"1 matching emoji"}',
      'Keep everything warm, educational, and 100% kid-safe.'
    ].join('\n');

    const candidates = [cfg.model];
    [...(cfg.discoveredModels || []), ...(cfg.fallbackModels || []), ...DEFAULT_VISION_MODELS].forEach(id => {
      if (id && !candidates.includes(id)) candidates.push(id);
    });

    let lastErr = null;
    for (let i = 0; i < Math.min(candidates.length, 5); i += 1) {
      const modelId = candidates[i];
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${ encodeURIComponent(modelId) }:generateContent?key=${ encodeURIComponent(cfg.apiKey) }`;
      const payload = {
        contents: [{
          role: 'user',
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64Data } }
          ]
        }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1024,
          responseMimeType: 'application/json'
        }
      };

      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          const err = new Error(errText.slice(0, 140) || `HTTP ${ res.status }`);
          err.httpStatus = res.status;
          throw err;
        }
        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts || [];
        const raw = parts.map(p => (p && typeof p.text === 'string' ? p.text : '')).join('\n').trim();
        if (!raw) {
          const reason = data?.candidates?.[0]?.finishReason || 'EMPTY';
          const err = new Error(`Phản hồi trống (${ reason })`);
          err.finishReason = reason;
          throw err;
        }
        return parseVisionJson(raw);
      } catch (err) {
        lastErr = err;
        const status = err?.httpStatus || 0;
        if (status === 401 || status === 403) throw new Error('BAD_KEY');
        if (status === 404 || status === 429 || err?.finishReason === 'MAX_TOKENS') {
          continue;
        }
        break;
      }
    }
    throw lastErr || new Error('Không thể nhận diện ảnh lúc này.');
  }

  async function handleCameraFileSelected(file) {
    if (!file || visionBusy) return;
    const cfg = getGeminiVisionConfig();
    if (!cfg.apiKey) {
      renderCameraPane('🔑 Bạn cần dán Gemini API Key miễn phí trước khi dùng Camera AI!');
      return;
    }

    visionBusy = true;
    visionResult = null;
    renderCameraPane('⏳ Đang thu nhỏ ảnh & nhờ Sư tử Leo nhận diện đồ vật…');

    try {
      const { dataUrl, base64, mimeType } = await resizeImageToJpegBase64(file, 768, 0.78);
      visionPreviewUrl = dataUrl;
      const resObj = await callGeminiVisionForObject(base64, mimeType);
      visionResult = {
        wordEn: String(resObj.wordEn || '').trim(),
        ipa: String(resObj.ipa || '').trim(),
        wordVi: String(resObj.wordVi || '').trim(),
        exampleEn: String(resObj.exampleEn || '').trim(),
        exampleVi: String(resObj.exampleVi || '').trim(),
        emoji: String(resObj.emoji || '✨').trim().slice(0, 8),
        saved: false
      };
      visionBusy = false;
      if (typeof playSoundEffect === 'function') playSoundEffect('star');
      renderCameraPane('');
      if (visionResult.wordEn && typeof window.speakEnglish === 'function') {
        window.speakEnglish(`${ visionResult.wordEn }. ${ visionResult.exampleEn }`, 0.9);
      }
    } catch (err) {
      visionBusy = false;
      const msg = err?.message === 'BAD_KEY'
        ? '❌ Gemini API Key chưa đúng hoặc đã hết hạn. Bố mẹ kiểm tra lại trong Phòng Trò Chuyện AI nhé!'
        : `⚠️ Chưa nhận diện được ảnh (${ err?.message || 'kiểm tra kết nối mạng' }). Bé thử chụp rõ sáng hơn hoặc chơi Tab Săn Đồ Vật 0đ nhé!`;
      renderCameraPane(msg);
    }
  }

  function saveCurrentVisionWord() {
    if (!visionResult || visionResult.saved || !visionResult.wordEn) return;
    const sc = ensureScavengerState();
    const entry = {
      id: `cap_${ Date.now() }_${ Math.floor(Math.random() * 1000) }`,
      wordEn: visionResult.wordEn,
      ipa: visionResult.ipa,
      wordVi: visionResult.wordVi,
      exampleEn: visionResult.exampleEn,
      exampleVi: visionResult.exampleVi,
      emoji: visionResult.emoji || '✨',
      savedAt: new Date().toISOString()
    };
    sc.capturedWords.unshift(entry);
    if (sc.capturedWords.length > 60) sc.capturedWords = sc.capturedWords.slice(0, 60);
    visionResult.saved = true;

    if (typeof window.flagWordForSrs === 'function') {
      window.flagWordForSrs(entry.id, { dueNow: true, isMistake: false });
    }
    awardScavengerStars(3);
    if (typeof playSoundEffect === 'function') playSoundEffect('star');
    if (typeof launchConfettiBurst === 'function') launchConfettiBurst();
    renderCameraPane('🎉 Đã lưu vào Bộ Sưu Tập & thêm vào Ôn SRS (+3 ⭐)!');
    refreshScavengerHubBadges();
  }

  function renderCameraPane(statusMsg = '') {
    const box = $('scav-camera-stage');
    if (!box) return;
    const cfg = getGeminiVisionConfig();
    const sc = ensureScavengerState();

    if (!cfg.apiKey) {
      box.innerHTML = `
        <div class="scav-nokey-card">
          <div class="scav-nokey-icon" aria-hidden="true">📷✨</div>
          <h3>Camera AI — Chụp Ảnh Đồ Vật Học Từ Mới (Tùy chọn)</h3>
          <p>Chế độ này tái sử dụng <strong>Gemini API Key miễn phí</strong> từ Phòng Trò Chuyện AI để nhận diện đồ vật thật quanh nhà (ảnh chỉ gửi trực tiếp từ máy bạn tới Google, không qua máy chủ trung gian).</p>
          <div class="scav-nokey-actions">
            <button type="button" class="btn-action-mastered" id="btn-scav-open-key">🔑 Mở cài đặt Gemini API Key</button>
            <button type="button" class="btn-secondary-pill" id="btn-scav-go-offline">🎯 Chơi Săn Đồ Vật 0đ Offline</button>
          </div>
        </div>
        ${ renderCollectionHtml(sc.capturedWords) }
      `;

      $('btn-scav-open-key')?.addEventListener('click', () => {
        if (typeof window.openTalkAiKeyConfig === 'function') {
          window.openTalkAiKeyConfig();
        } else if (typeof window.openTalkStudio === 'function') {
          window.openTalkStudio('ai');
        }
      });
      $('btn-scav-go-offline')?.addEventListener('click', () => switchScavengerTab('offline'));
      bindCollectionEvents(box);
      return;
    }

    const resultCardHtml = visionResult ? `
      <div class="scav-vision-result" id="scav-vision-result">
        ${ visionPreviewUrl ? `<img class="scav-vision-thumb" src="${ visionPreviewUrl }" alt="Ảnh đồ vật bé chụp" />` : '' }
        <div class="scav-vision-copy">
          <div class="scav-vision-head">
            <span class="scav-vision-emoji" aria-hidden="true">${ escapeHtml(visionResult.emoji) }</span>
            <div>
              <h3>${ escapeHtml(visionResult.wordEn) }</h3>
              <span class="scav-vision-ipa">${ escapeHtml(visionResult.ipa) }</span>
            </div>
          </div>
          <p class="scav-vision-vi">🇻🇳 ${ escapeHtml(visionResult.wordVi) }</p>
          <p class="scav-vision-ex-en">“${ escapeHtml(visionResult.exampleEn) }”</p>
          <p class="scav-vision-ex-vi">${ escapeHtml(visionResult.exampleVi) }</p>
          <div class="scav-vision-actions">
            <button type="button" class="btn-speak-primary" id="btn-scav-vis-speak">🔊 Nghe phát âm</button>
            <button type="button" class="btn-secondary-pill" id="btn-scav-vis-mic">🎙️ Bé đọc thử</button>
            <button type="button" class="btn-action-mastered" id="btn-scav-vis-save" ${ visionResult.saved ? 'disabled' : '' }>
              ${ visionResult.saved ? '✅ Đã lưu vào Bộ Sưu Tập' : '💾 Lưu vào Bộ Sưu Tập (+3 ⭐)' }
            </button>
          </div>
          <div class="scav-mic-feedback hidden" id="scav-vis-mic-fb" role="status"></div>
        </div>
      </div>
    ` : '';

    box.innerHTML = `
      <div class="scav-camera-launcher">
        <div class="scav-cam-meta">✅ Đã kết nối Gemini Vision (${ escapeHtml(cfg.model) }) • Ảnh tự nén nhỏ ≤768px trước khi gửi</div>
        <div class="scav-cam-buttons">
          <label class="btn-action-mastered scav-cam-pick-btn" for="scav-camera-input">
            📸 Chụp Ảnh Đồ Vật Ngay
          </label>
          <input type="file" id="scav-camera-input" class="sr-only-file" accept="image/*" capture="environment" />

          <label class="btn-secondary-pill scav-cam-pick-btn" for="scav-gallery-input">
            🖼️ Chọn Ảnh Từ Máy
          </label>
          <input type="file" id="scav-gallery-input" class="sr-only-file" accept="image/*" />
        </div>
        ${ statusMsg ? `<div class="scav-cam-status" id="scav-cam-status" role="status">${ escapeHtml(statusMsg) }</div>` : '' }
      </div>
      ${ resultCardHtml }
      ${ renderCollectionHtml(sc.capturedWords) }
    `;

    $('scav-camera-input')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) handleCameraFileSelected(f);
    });
    $('scav-gallery-input')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) handleCameraFileSelected(f);
    });

    $('btn-scav-vis-speak')?.addEventListener('click', () => {
      if (visionResult && typeof window.speakEnglish === 'function') {
        window.speakEnglish(`${ visionResult.wordEn }. ${ visionResult.exampleEn }`, 0.9);
      }
    });
    $('btn-scav-vis-mic')?.addEventListener('click', () => {
      if (!visionResult) return;
      const coach = window.SpeechCoach;
      const fb = $('scav-vis-mic-fb');
      const btn = $('btn-scav-vis-mic');
      if (!coach) return;

      if (coach.isActive('scav-vision')) {
        coach.finishActive();
        return;
      }

      stopScavMic();
      const targetWord = visionResult.wordEn;
      const myResultObj = visionResult;
      const retry = () => $('btn-scav-vis-mic')?.click();

      coach.startSession({
        id: 'scav-vision',
        targetText: targetWord,
        passThreshold: 60,
        onStateChange(st) {
          if (!btn) return;
          const active = st === 'listening';
          btn.classList.toggle('is-listening', active);
          btn.textContent = active ? '🔴 Đang nghe... (Bấm chấm)' : '🎙️ Bé đọc thử';
        },
        onLevel(lv) {
          coach.updateMeter(fb, lv);
        },
        onInterim(live) {
          coach.renderFeedback(fb, {
            mode: 'listening',
            targetText: targetWord,
            liveText: live,
            baseClass: 'scav-mic-feedback'
          }, { onFinish: () => coach.finishActive() });
        },
        onResult(res, media) {
          let bonus = 0;
          if (res.passed) {
            if (!myResultObj.micRewarded) {
              myResultObj.micRewarded = true;
              awardScavengerStars(1);
              bonus = 1;
            }
            if (typeof playSoundEffect === 'function') playSoundEffect(res.stars === 3 ? 'star' : 'correct');
            if (res.stars === 3 && typeof launchConfettiBurst === 'function') launchConfettiBurst();
          } else if (typeof playSoundEffect === 'function') {
            playSoundEffect('pop');
          }
          coach.renderFeedback(fb, {
            mode: 'result',
            targetText: targetWord,
            result: res,
            media,
            bonusStars: bonus,
            baseClass: 'scav-mic-feedback'
          }, { onRetry: retry });
        },
        onEmpty(info) {
          coach.renderFeedback(fb, {
            mode: info && info.fallbackRecordOnly ? 'record_only' : 'empty',
            targetText: targetWord,
            baseClass: 'scav-mic-feedback',
            media: info && info.audioUrl ? { audioUrl: info.audioUrl, audioBlob: info.audioBlob, mimeType: info.mimeType } : null
          }, { onRetry: retry });
        },
        onError(code, msg, media) {
          coach.renderFeedback(fb, {
            mode: 'error',
            code,
            message: msg,
            targetText: targetWord,
            baseClass: 'scav-mic-feedback',
            media
          }, { onRetry: retry });
        }
      });

      coach.renderFeedback(fb, {
        mode: 'listening',
        targetText: targetWord,
        baseClass: 'scav-mic-feedback',
        promptVi: `Đang nghe bé đọc "${ targetWord }"…`
      }, { onFinish: () => coach.finishActive() });
    });
    $('btn-scav-vis-save')?.addEventListener('click', saveCurrentVisionWord);
    bindCollectionEvents(box);
  }

  function renderCollectionHtml(words) {
    const list = Array.isArray(words) ? words : [];
    return `
      <div class="scav-collection-panel">
        <div class="scav-col-head">
          <h3>🌟 Bộ Sưu Tập Đồ Vật Của Bé (${ list.length } từ)</h3>
        </div>
        ${ list.length === 0
          ? '<p class="scav-col-empty">Chưa có từ nào được chụp lưu. Hãy chụp thử 1 đồ vật trên bàn để thêm vào bộ sưu tập riêng của bé!</p>'
          : `<div class="scav-col-grid">
              ${ list.map(w => `
                <div class="scav-col-card" data-cap-id="${ escapeHtml(w.id) }">
                  <div class="scav-col-top">
                    <span class="scav-col-emoji" aria-hidden="true">${ escapeHtml(w.emoji || '✨') }</span>
                    <button type="button" class="btn-scav-col-speak" data-col-speak="${ escapeHtml(w.wordEn) }" title="Nghe phát âm">🔊</button>
                  </div>
                  <strong>${ escapeHtml(w.wordEn) }</strong>
                  <span class="scav-col-ipa">${ escapeHtml(w.ipa || '') }</span>
                  <span class="scav-col-vi">${ escapeHtml(w.wordVi || '') }</span>
                  ${ w.exampleEn ? `<p class="scav-col-ex">${ escapeHtml(w.exampleEn) }</p>` : '' }
                  <button type="button" class="btn-scav-col-del" data-col-del="${ escapeHtml(w.id) }" title="Xóa khỏi bộ sưu tập">✕ Xóa</button>
                </div>
              `).join('') }
            </div>` }
      </div>
    `;
  }

  function bindCollectionEvents(container) {
    container.querySelectorAll('[data-col-speak]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof window.speakEnglish === 'function') window.speakEnglish(btn.dataset.colSpeak, 0.9);
      });
    });
    container.querySelectorAll('[data-col-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sc = ensureScavengerState();
        sc.capturedWords = sc.capturedWords.filter(w => w.id !== btn.dataset.colDel);
        if (typeof saveProgress === 'function') saveProgress();
        renderCameraPane('');
        refreshScavengerHubBadges();
      });
    });
  }

  /* ==========================================================================
     3. NAVIGATION & WIRING
     ========================================================================== */
  function switchScavengerTab(tab) {
    stopScavMic();
    activeTab = tab === 'camera' ? 'camera' : 'offline';
    document.querySelectorAll('#scav-mode-tabs [data-scav-tab]').forEach(btn => {
      const on = btn.dataset.scavTab === activeTab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    $('scav-pane-offline')?.classList.toggle('hidden', activeTab !== 'offline');
    $('scav-pane-camera')?.classList.toggle('hidden', activeTab !== 'camera');

    if (activeTab === 'camera') {
      renderCameraPane('');
    } else if (!roundMissions.length) {
      startNewOfflineRound();
    } else {
      renderOfflineStage(false);
    }
  }

  function refreshScavengerHubBadges() {
    const sc = ensureScavengerState();
    const hubSub = $('hub-scavenger-sub');
    if (hubSub) {
      hubSub.textContent = `🎯 ${ sc.completedOffline.length }/${ SCAVENGER_MISSIONS.length } nhiệm vụ • 📸 ${ sc.capturedWords.length } từ đã chụp`;
    }
  }

  function openScavengerView(initialTab = 'offline') {
    if (window.FocusMode?.stops('play')) return;
    if (typeof playSoundEffect === 'function') playSoundEffect('pop');
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    if (typeof openView === 'function') openView('view-scavenger');
    ensureScavengerState();
    switchScavengerTab(initialTab);
    if (initialTab === 'offline') {
      startNewOfflineRound();
    }
  }

  function bindEvents() {
    $('hub-btn-scavenger')?.addEventListener('click', () => openScavengerView('offline'));

    $('btn-scavenger-back')?.addEventListener('click', () => {
      stopScavMic();
      stopRoundTimer();
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
      if (typeof openView === 'function') openView('view-home');
    });

    document.querySelectorAll('#scav-mode-tabs [data-scav-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        switchScavengerTab(btn.dataset.scavTab);
      });
    });

    document.querySelectorAll('#scav-tier-pills [data-scav-tier]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        activeTier = btn.dataset.scavTier || 'age';
        startNewOfflineRound();
      });
    });

    refreshScavengerHubBadges();
  }

  window.SCAVENGER_MISSIONS_DATA = SCAVENGER_MISSIONS;
  window.openScavengerView = openScavengerView;
  window.stopScavenger = function () {
    stopScavMic();
    stopRoundTimer();
  };
  window.refreshScavengerUI = function () {
    ensureScavengerState();
    refreshScavengerHubBadges();
    const view = $('view-scavenger');
    if (view && view.classList.contains('active')) {
      if (activeTab === 'camera') renderCameraPane('');
      else renderOfflineStage(false);
    }
  };

  document.addEventListener('DOMContentLoaded', bindEvents);
})();
