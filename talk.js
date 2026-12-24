/**
 * English4Kids — Interactive Speaking & Conversation Studio (talk.js)
 * -------------------------------------------------------------------
 * Dual-Mode Speaking Companion ("🎙️ Trò Chuyện Cùng Leo"):
 *  1. Roleplay Mode (100% Free, No API Key): 8 branching conversations (Pre-A1 -> B1)
 *     with real Microphone SpeechRecognition, friendly pronunciation scoring,
 *     listen-first suggestion chips, typing input, and +15 ⭐ rewards.
 *  2. AI Free Chat Mode (Optional Gemini Free Tier BYO API Key):
 *     Age/CEFR-adapted child-safe English conversation with Leo/Mimi/Toby/Lulu,
 *     automatic spoken audio, toggleable Vietnamese subtitles, and 3 smart reply chips.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);

  const TALK_PREFS_KEY = 'e4k_talk_prefs_v1';
  const TALK_DONE_KEY = 'e4k_talk_completed_v1';

  const MASCOT_INFO = {
    leo:  { name: 'Sư tử Leo',  enName: 'Leo the friendly lion' },
    mimi: { name: 'Gấu trúc Mimi', enName: 'Mimi the gentle panda' },
    toby: { name: 'Cáo Toby',   enName: 'Toby the curious fox' },
    lulu: { name: 'Thỏ Lulu',   enName: 'Lulu the cheerful bunny' }
  };

  // How the character looks while it is not talking during a phone call
  const CALL_MOODS = { listening: 'listening', thinking: 'thinking', done: 'celebrate' };

  // The friend talks, listens and reacts (StoryActor in storybook.js)
  function showTalkAvatar(el, mascotId, name, mood = 'happy') {
    if (!el) return;
    el.setAttribute('aria-label', name);
    window.StoryLook.mountActor(el, MASCOT_INFO[mascotId] ? mascotId : 'leo', mood);
  }

  const DEFAULT_GEMINI_MODELS = [
    { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Khuyên dùng • Miễn phí nhanh)' },
    { id: 'gemini-3.6-flash',      label: 'Gemini 3.6 Flash (Miễn phí • Thông minh)' },
    { id: 'gemini-3.8-flash',      label: 'Gemini 3.8 Flash (Miễn phí • Mạnh nhất)' },
    { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (Miễn phí • Siêu nhẹ)' },
    { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite (Key cũ)' },
    { id: 'gemini-2.5-flash',      label: 'Gemini 2.5 Flash (Key cũ • Đang ngừng hỗ trợ)' }
  ];

  let discoveredModels = []; // populated dynamically from GET /v1beta/models
  let modelsScannedForKey = '';

  let prefs = {
    showVi: true,
    geminiKey: '',
    geminiModel: 'gemini-3.5-flash-lite',
    aiMascot: 'leo'
  };

  let activeTab = 'roleplay'; // 'roleplay' | 'ai'
  let activeMission = null;
  let missionTurnIdx = 0;
  let missionMessages = [];
  let missionFinished = false;
  let missionBusy = false;

  let aiMessages = []; // { role: 'bot'|'user', en, vi?, praiseVi?, scoreTag?, viaMic? }
  let aiHistory = [];  // Gemini conversation history
  let aiSuggestions = [];
  let aiBusy = false;
  let aiStarsAwardedSession = 0;
  let lastTalkProfileId = null;

  let recognition = null;
  let isListening = false;
  let micTargetMode = 'roleplay';

  /* ==========================================================================
     1. PERSISTENCE & HELPERS
     ========================================================================== */
  function getCompletedMissionsSet() {
    if (typeof state !== 'undefined') {
      if (!(state.completedTalkMissions instanceof Set)) {
        state.completedTalkMissions = new Set(Array.isArray(state.completedTalkMissions) ? state.completedTalkMissions : []);
      }
      return state.completedTalkMissions;
    }
    return new Set();
  }

  function migrateLegacyCompletedMissions() {
    try {
      const rawDone = localStorage.getItem(TALK_DONE_KEY);
      if (!rawDone) return;
      const legacy = JSON.parse(rawDone);
      if (Array.isArray(legacy) && legacy.length) {
        const set = getCompletedMissionsSet();
        legacy.forEach(id => {
          if (typeof id === 'string' && id) set.add(id);
        });
        if (typeof saveProgress === 'function') saveProgress();
      }
      localStorage.removeItem(TALK_DONE_KEY);
    } catch { /* ignore */ }
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(TALK_PREFS_KEY);
      if (raw) prefs = { ...prefs, ...JSON.parse(raw) };
    } catch { /* ignore */ }
  }

  function savePrefs() {
    try { localStorage.setItem(TALK_PREFS_KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeWords(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
  }

  function awardStars(amount) {
    if (typeof state !== 'undefined' && amount > 0) {
      state.stars = (state.stars || 0) + amount;
      if (typeof saveProgress === 'function') saveProgress();
      if (typeof updateHeaderAndMissionUI === 'function') updateHeaderAndMissionUI();
    }
  }

  function syncViToggleUI() {
    const view = $('view-talk-studio');
    if (view) view.classList.toggle('talk-vi-hidden', !prefs.showVi);
    const btn = $('btn-talk-vi-toggle');
    if (btn) {
      btn.textContent = prefs.showVi ? '🇻🇳 Dịch Việt: Đang hiện' : '🙈 Dịch Việt: Đang ẩn';
      btn.classList.toggle('is-vi-off', !prefs.showVi);
      btn.setAttribute('aria-pressed', String(prefs.showVi));
    }
  }

  /* ==========================================================================
     2. MICROPHONE SPEECH RECOGNITION (Web Speech API)
     ========================================================================== */
  function getSpeechRecognitionCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  let finishFallbackTimer = null;
  let micReady = false; // the microphone is open: what is said before that is lost

  /** Calls `ready` once the recogniser really listens; some browsers never tell, so a second is enough. */
  function whenListening(rec, ready) {
    const timer = setTimeout(ready, 1200);
    rec.onstart = rec.onaudiostart = () => { clearTimeout(timer); ready(); };
  }

  function stopMicListening() {
    isListening = false;
    if (finishFallbackTimer) {
      clearTimeout(finishFallbackTimer);
      finishFallbackTimer = null;
    }
    if (recognition) {
      try { recognition.onresult = null; recognition.onerror = null; recognition.onend = null; recognition.abort(); } catch { /* ignore */ }
      recognition = null;
    }
    updateMicButtonsUI();
  }

  function finishMicListening(getFallbackText, onFinalTranscript) {
    if (!recognition) {
      isListening = false;
      updateMicButtonsUI('');
      return;
    }
    try {
      // CRITICAL: keep onend intact so pending transcript is flushed and submitted
      recognition.stop();
    } catch {
      const fallback = typeof getFallbackText === 'function' ? getFallbackText() : '';
      stopMicListening();
      if (fallback && typeof onFinalTranscript === 'function') onFinalTranscript(fallback);
      return;
    }
    if (finishFallbackTimer) clearTimeout(finishFallbackTimer);
    finishFallbackTimer = setTimeout(() => {
      const fallback = typeof getFallbackText === 'function' ? getFallbackText() : '';
      stopMicListening();
      if (fallback && typeof onFinalTranscript === 'function') onFinalTranscript(fallback);
    }, activeMicFinalText || activeMicInterimText ? 1200 : 2800); // phones send the last words late
  }

  function updateMicButtonsUI(interimText = '') {
    ['btn-talk-mic', 'btn-ai-mic'].forEach(id => {
      const btn = $(id);
      if (!btn) return;
      const active = isListening && ((id === 'btn-talk-mic' && micTargetMode === 'roleplay') || (id === 'btn-ai-mic' && micTargetMode === 'ai'));
      btn.classList.toggle('is-listening', active);
      btn.innerHTML = active
        ? (micReady ? '<span class="mic-pulse">🔴</span> Đang nghe bé nói... (Bấm gửi)' : '<span class="mic-icon">⏳</span> Đợi một chút xíu nhé...')
        : '<span class="mic-icon">🎙️</span> Bấm để nói tiếng Anh';
    });

    const liveId = micTargetMode === 'ai' ? 'ai-mic-live' : 'talk-mic-live';
    const liveEl = $(liveId);
    if (liveEl) {
      if (isListening) {
        liveEl.classList.remove('hidden');
        liveEl.textContent = interimText ? `🎙️ "${ interimText }"`
          : micReady ? '🎙️ Bé cứ nói tự nhiên bằng tiếng Anh nhé...' : '⏳ Micro đang mở, bé đợi một chút xíu nhé...';
      } else if (!interimText) {
        liveEl.classList.add('hidden');
      }
    }
  }

  let activeMicFinalText = '';
  let activeMicInterimText = '';
  let activeMicCallback = null;

  function startMicListening(mode, onFinalTranscript) {
    if (isListening) {
      finishMicListening(
        () => (activeMicFinalText.trim() || activeMicInterimText.trim()),
        activeMicCallback
      );
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    const liveEl = $(mode === 'ai' ? 'ai-mic-live' : 'talk-mic-live');
    if (!Ctor) {
      if (liveEl) {
        liveEl.classList.remove('hidden');
        liveEl.textContent = 'ℹ️ Trình duyệt này chưa hỗ trợ Micro trực tiếp — bé hãy chạm thẻ gợi ý hoặc gõ câu trả lời bên dưới nhé!';
      }
      return;
    }

    if (window.SpeechCoach && typeof window.SpeechCoach.stopAll === 'function') window.SpeechCoach.stopAll();
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    micTargetMode = mode;
    activeMicFinalText = '';
    activeMicInterimText = '';
    activeMicCallback = onFinalTranscript;
    let submitted = false;

    const deliverTranscript = () => {
      if (submitted) return;
      submitted = true;
      if (finishFallbackTimer) {
        clearTimeout(finishFallbackTimer);
        finishFallbackTimer = null;
      }
      const spoken = (activeMicFinalText.trim() || activeMicInterimText.trim());
      isListening = false;
      recognition = null;
      updateMicButtonsUI('');
      if (spoken && typeof onFinalTranscript === 'function') {
        onFinalTranscript(spoken);
      } else if (!spoken && liveEl) {
        liveEl.classList.remove('hidden');
        liveEl.textContent = '🎙️ Chưa nghe rõ tiếng bé — bấm Micro thử nói lại hoặc chạm thẻ gợi ý nhé!';
      }
    };

    try {
      const rec = new Ctor();
      recognition = rec;
      rec.lang = window.SpeechCoach ? window.SpeechCoach.getRecognitionLang() : 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      isListening = true;
      micReady = false;
      updateMicButtonsUI('');
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      whenListening(rec, () => {
        if (recognition !== rec || micReady) return;
        micReady = true;
        updateMicButtonsUI([activeMicFinalText, activeMicInterimText].filter(Boolean).join(' '));
      });

      rec.onresult = (ev) => {
        let finalBuf = '';
        let interim = '';
        for (let i = 0; i < ev.results.length; i += 1) {
          const text = ev.results[i][0]?.transcript || '';
          if (ev.results[i].isFinal) finalBuf += `${ text } `;
          else interim += `${ text } `;
        }
        if (finalBuf.trim()) activeMicFinalText = finalBuf.trim();
        if (interim.trim() || finalBuf.trim()) activeMicInterimText = interim.trim(); // Android may close with an empty text
        micReady = true;
        const preview = [activeMicFinalText, activeMicInterimText].filter(Boolean).join(' ').trim();
        updateMicButtonsUI(preview);
      };

      rec.onerror = (ev) => {
        if (activeMicFinalText.trim() || activeMicInterimText.trim()) {
          deliverTranscript();
          return;
        }
        const err = ev.error || '';
        submitted = true;
        if (finishFallbackTimer) {
          clearTimeout(finishFallbackTimer);
          finishFallbackTimer = null;
        }
        isListening = false;
        recognition = null;
        updateMicButtonsUI('');
        if (liveEl) {
          liveEl.classList.remove('hidden');
          liveEl.textContent = err === 'not-allowed'
            ? '⚠️ Chưa cấp quyền Micro. Bé hãy cho phép trình duyệt dùng Micro hoặc chạm thẻ gợi ý bên dưới nhé!'
            : '🎙️ Chưa nghe rõ tiếng bé — bấm Micro thử nói lại hoặc chạm thẻ gợi ý nhé!';
        }
      };

      rec.onend = () => {
        deliverTranscript();
      };

      rec.start();
    } catch {
      isListening = false;
      recognition = null;
      updateMicButtonsUI('');
    }
  }

  /* ==========================================================================
     3. ROLEPLAY MODE (100% FREE — 8 BRANCHING MISSIONS)
     ========================================================================== */
  /** Was this keyword said? By its sounds, so that "tank you" thanks as well; not as a part of another word. */
  function heardKeyword(keyword, words) {
    const kw = normalizeWords(keyword);
    if (kw.length > 1) return ` ${ words.join(' ') } `.includes(` ${ kw.join(' ') } `);
    const sounds = window.WordSounds;
    return words.some(w => w === kw[0] || (kw[0].length > 3 && w.startsWith(kw[0]))
      || (kw[0].length > 2 && w.length > 2 && Boolean(sounds) && (sounds.compare(kw[0], w)?.sim || 0) >= 0.78));
  }

  function matchUserUtterance(userText, turn) {
    const words = normalizeWords(userText);
    const coach = window.SpeechCoach;
    let bestOpt = null;
    let bestScore = 0;
    let bestRead = 0;

    (turn.options || []).forEach(opt => {
      const kwHits = (opt.keywords || []).filter(kw => heardKeyword(kw, words)).length;
      // How much of the suggested sentence was read out
      const read = coach ? coach.evaluatePronunciation(opt.en, userText).score : 0;
      if (!kwHits && read < 0.75) return;
      const score = Math.min(kwHits, 3) + read * 5;
      if (score > bestScore) {
        bestScore = score;
        bestRead = read;
        bestOpt = opt;
      }
    });

    let praiseTag = '👍 Rất cố gắng!';
    if (bestRead >= 0.85 || words.length >= 4) praiseTag = '🌟 Nói cực rõ & tự nhiên!';
    else if (bestOpt || words.length >= 2) praiseTag = '👏 Phát âm rõ ràng!';

    return {
      replyEn: bestOpt ? bestOpt.replyEn : turn.fallbackReplyEn || 'Awesome! You spoke English so well!',
      replyVi: bestOpt ? bestOpt.replyVi : turn.fallbackReplyVi || 'Tuyệt vời! Bạn nói tiếng Anh tốt lắm!',
      // The sentence was read out: show it as it is written, not "I lie led"
      said: bestOpt && bestRead >= 0.7 ? bestOpt.en : userText,
      praiseTag
    };
  }

  let activeTalkFilter = 'age';

  function renderHomeTalkBanner() {
    const sub = $('home-talk-sub');
    if (sub && typeof TALK_MISSIONS !== 'undefined') {
      sub.textContent = `${ TALK_MISSIONS.length } tình huống nhập vai miễn phí (Pre-A1 ➔ B2) + Micro nói thật & AI Gemini • Hoàn thành ${ getCompletedMissionsSet().size }/${ TALK_MISSIONS.length }`;
    }
  }

  function renderMissionGrid() {
    const grid = $('talk-missions-grid');
    if (!grid || typeof TALK_MISSIONS === 'undefined') return;
    grid.innerHTML = '';

    const isLittle = typeof window.isLittleKidsMode === 'function' && window.isLittleKidsMode();
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    const ageBtn = $('btn-talk-filter-age');
    if (ageBtn && ag) {
      ageBtn.textContent = `${ ag.icon || '🌱' } Hợp tuổi bé (${ ag.levels.join('–') })`;
    }
    const talkFilterLabels = {
      all: `🌈 Tất cả (${ TALK_MISSIONS.length })`,
      'Pre-A1': `🌱 Pre-A1 (${ TALK_MISSIONS.filter(m => m.level === 'Pre-A1').length })`,
      A1: `🌿 A1 (${ TALK_MISSIONS.filter(m => m.level === 'A1').length })`,
      A2: `🌳 A2 (${ TALK_MISSIONS.filter(m => m.level === 'A2').length })`,
      B1: `🚀 B1 (${ TALK_MISSIONS.filter(m => m.level === 'B1').length })`,
      B2: `🏆 B2 (${ TALK_MISSIONS.filter(m => m.level === 'B2').length })`
    };
    document.querySelectorAll('#talk-cefr-filter [data-tlevel]').forEach(btn => {
      const lbl = talkFilterLabels[btn.dataset.tlevel];
      if (lbl) btn.textContent = lbl;
    });

    let list = TALK_MISSIONS;
    if (isLittle) {
      list = TALK_MISSIONS.filter(m => m.level === 'Pre-A1');
    } else if (activeTalkFilter === 'age' && ag && Array.isArray(ag.levels)) {
      const matched = TALK_MISSIONS.filter(m => ag.levels.includes(m.level));
      list = matched.length ? matched : TALK_MISSIONS;
    } else if (activeTalkFilter && activeTalkFilter !== 'all') {
      list = TALK_MISSIONS.filter(m => m.level === activeTalkFilter);
    }

    document.querySelectorAll('#talk-cefr-filter [data-tlevel]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tlevel === activeTalkFilter);
    });

    const completedSet = getCompletedMissionsSet();
    list.forEach(m => {
      const done = completedSet.has(m.id);
      const mascot = MASCOT_INFO[m.mascot] || MASCOT_INFO.leo;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `talk-mission-card ${ done ? 'is-done' : '' }`;
      card.style.setProperty('--tm-accent', m.accent);
      card.style.setProperty('--tm-soft', m.softBg);
      card.innerHTML = `
        <div class="talk-mission-visual">
          <span class="tm-bg" aria-hidden="true">${ window.StorybookArt.placeStill(m.place) }</span>
          <span class="tm-mascot" role="img" aria-label="${ escapeHtml(m.mascotName) }">${ window.StoryLook.figure(m.mascot, { still: true }) }</span>
          <span class="book-level-badge cefr-${ m.level.toLowerCase() }">${ m.level }</span>
          <span class="tm-icon-pill">${ m.icon }</span>
          ${ done ? '<span class="book-done-badge">⭐ Đã xong</span>' : '' }
        </div>
        <div class="talk-mission-body">
          <strong>${ escapeHtml(m.titleVi) }</strong>
          <span class="tm-en">${ escapeHtml(m.titleEn) }</span>
          <p>${ escapeHtml(m.descVi) }</p>
          <div class="tm-foot">
            <span>🎭 ${ m.turns.length } lượt hội thoại • 🎙️ Micro</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => {
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        startRoleplayMission(m.id);
      });
      grid.appendChild(card);
    });
  }

  function startRoleplayMission(missionId) {
    const m = (typeof TALK_MISSIONS !== 'undefined' ? TALK_MISSIONS : []).find(x => x.id === missionId);
    if (!m) return;
    stopMicListening();
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();

    activeMission = m;
    missionTurnIdx = 0;
    missionFinished = false;
    missionBusy = false;
    missionMessages = [];

    $('talk-roleplay-hub')?.classList.add('hidden');
    $('talk-roleplay-room')?.classList.remove('hidden');

    const bgEl = $('talk-room-bg');
    if (bgEl) bgEl.innerHTML = window.StorybookArt.place(m.place);
    const avatarEl = $('talk-room-avatar');
    showTalkAvatar(avatarEl, m.mascot, m.mascotName);
    const nameEl = $('talk-room-mascot-name');
    if (nameEl) nameEl.textContent = `${ m.mascotName } • ${ m.titleVi }`;
    const badgeEl = $('talk-room-level');
    if (badgeEl) badgeEl.textContent = `${ m.level } • Lượt 1/${ m.turns.length }`;

    const firstTurn = m.turns[0];
    missionMessages.push({ role: 'bot', en: firstTurn.botEn, vi: firstTurn.botVi });
    renderRoleplayMessages();
    renderRoleplaySuggestions();
    if (typeof window.speakEnglish === 'function') {
      window.speakEnglish(firstTurn.botEn, 0.93);
    }
  }

  function exitRoleplayMission() {
    stopMicListening();
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    activeMission = null;
    $('talk-roleplay-room')?.classList.add('hidden');
    $('talk-roleplay-hub')?.classList.remove('hidden');
    renderMissionGrid();
    renderHomeTalkBanner();
  }

  function renderChatList(containerId, list, mascotInfo) {
    const mascotId = Object.keys(MASCOT_INFO).find(id => MASCOT_INFO[id] === mascotInfo) || 'leo';
    const box = $(containerId);
    if (!box) return;
    box.innerHTML = list.map((msg, idx) => {
      if (msg.role === 'user') {
        return `
          <div class="talk-bubble is-user">
            <div class="tb-main">
              <p class="tb-en">${ msg.viaMic ? '🎙️ ' : '' }${ escapeHtml(msg.en) }</p>
              ${ msg.scoreTag ? `<span class="tb-score">${ escapeHtml(msg.scoreTag) }</span>` : '' }
            </div>
          </div>
        `;
      }
      return `
        <div class="talk-bubble is-bot">
          <span class="tb-mini-avatar" aria-hidden="true">${ window.StorybookArt.face(mascotId) }</span>
          <div class="tb-main">
            <div class="tb-row-top">
              <p class="tb-en">${ escapeHtml(msg.en) }</p>
              <button type="button" class="tb-replay-btn" data-replay-idx="${ idx }" title="Nghe lại câu này" aria-label="Nghe lại">🔊</button>
            </div>
            ${ msg.vi ? `<p class="tb-vi">${ escapeHtml(msg.vi) }</p>` : '' }
            ${ msg.praiseVi ? `<span class="tb-praise">💡 ${ escapeHtml(msg.praiseVi) }</span>` : '' }
          </div>
        </div>
      `;
    }).join('');

    box.querySelectorAll('[data-replay-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = list[Number(btn.dataset.replayIdx)];
        if (m && m.en && typeof window.speakEnglish === 'function') {
          window.speakEnglish(m.en, 0.92);
        }
      });
    });

    box.scrollTop = box.scrollHeight;
  }

  function renderRoleplayMessages() {
    if (!activeMission) return;
    const mascot = MASCOT_INFO[activeMission.mascot] || MASCOT_INFO.leo;
    renderChatList('talk-messages', missionMessages, mascot);
  }

  function renderRoleplaySuggestions() {
    const sugBox = $('talk-suggestions');
    const doneBox = $('talk-mission-done');
    const inputBar = $('talk-input-bar');
    if (!sugBox || !activeMission) return;

    if (missionFinished) {
      sugBox.innerHTML = '';
      inputBar?.classList.add('hidden');
      doneBox?.classList.remove('hidden');
      return;
    }

    inputBar?.classList.remove('hidden');
    doneBox?.classList.add('hidden');

    const turn = activeMission.turns[missionTurnIdx];
    const badgeEl = $('talk-room-level');
    if (badgeEl) badgeEl.textContent = `${ activeMission.level } • Lượt ${ missionTurnIdx + 1 }/${ activeMission.turns.length }`;

    sugBox.innerHTML = (turn?.options || []).map((opt, idx) => `
      <div class="talk-chip-wrap">
        <button type="button" class="talk-chip-listen" data-opt-listen="${ idx }" title="Nghe mẫu trước" aria-label="Nghe mẫu">🔊</button>
        <button type="button" class="talk-chip-send" data-opt-send="${ idx }">
          <span class="tc-en">${ opt.icon || '💬' } ${ escapeHtml(opt.en) }</span>
          <span class="tc-vi">${ escapeHtml(opt.vi) }</span>
        </button>
      </div>
    `).join('');

    sugBox.querySelectorAll('[data-opt-listen]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const opt = turn.options[Number(btn.dataset.optListen)];
        if (opt && typeof window.speakEnglish === 'function') {
          window.speakEnglish(opt.en, 0.88);
        }
      });
    });

    sugBox.querySelectorAll('[data-opt-send]').forEach(btn => {
      btn.addEventListener('click', () => {
        const opt = turn.options[Number(btn.dataset.optSend)];
        if (opt) handleRoleplayUserReply(opt.en, false, opt);
      });
    });
  }

  function handleRoleplayUserReply(userText, viaMic = false, exactOption = null) {
    if (!activeMission || missionFinished || missionBusy) return;
    const cleaned = String(userText || '').trim();
    if (!cleaned) return;
    missionBusy = true;

    const turn = activeMission.turns[missionTurnIdx];
    const matched = exactOption
      ? { replyEn: exactOption.replyEn, replyVi: exactOption.replyVi, praiseTag: viaMic ? '🌟 Phát âm chuẩn!' : '✨ Trả lời rất hay!' }
      : matchUserUtterance(cleaned, turn);

    if (typeof playSoundEffect === 'function') playSoundEffect('correct');
    missionMessages.push({
      role: 'user',
      en: matched.said || cleaned,
      viaMic,
      scoreTag: matched.praiseTag
    });
    renderRoleplayMessages();

    // Advance turn
    const isLast = missionTurnIdx >= activeMission.turns.length - 1;
    setTimeout(() => {
      if (!activeMission) { missionBusy = false; return; }
      let nextBotEn = matched.replyEn;
      let nextBotVi = matched.replyVi;

      if (!isLast) {
        missionTurnIdx += 1;
        const nextTurn = activeMission.turns[missionTurnIdx];
        nextBotEn = `${ matched.replyEn } ${ nextTurn.botEn }`;
        nextBotVi = `${ matched.replyVi } ${ nextTurn.botVi }`;
        missionMessages.push({ role: 'bot', en: nextBotEn, vi: nextBotVi });
        missionBusy = false;
        renderRoleplayMessages();
        renderRoleplaySuggestions();
        if (typeof window.speakEnglish === 'function') window.speakEnglish(nextBotEn, 0.93);
      } else {
        missionMessages.push({ role: 'bot', en: nextBotEn, vi: nextBotVi });
        missionFinished = true;
        missionBusy = false;

        const completedSet = getCompletedMissionsSet();
        const firstTime = !completedSet.has(activeMission.id);
        completedSet.add(activeMission.id);
        if (typeof saveProgress === 'function') saveProgress();
        const bonus = firstTime ? 15 : 5;
        awardStars(bonus);
        if (typeof playSoundEffect === 'function') playSoundEffect('win');
        if (typeof launchConfetti === 'function') launchConfetti(60);

        const rewardEl = $('talk-done-reward');
        if (rewardEl) {
          rewardEl.textContent = `🎉 Tuyệt vời! Bé nhận được +${ bonus } ⭐ Sao thưởng luyện nói!`;
        }
        renderRoleplayMessages();
        renderRoleplaySuggestions();
        renderHomeTalkBanner();
        if (typeof window.notifyJourneyActivityDone === 'function') {
          window.notifyJourneyActivityDone('talk', { talkId: activeMission.id });
        }
        if (typeof window.refreshJourneyUI === 'function') window.refreshJourneyUI();
        if (typeof window.speakEnglish === 'function') window.speakEnglish(nextBotEn, 0.93);
      }
    }, 320);
  }

  /* ==========================================================================
     4. AI FREE CHAT MODE (Optional Gemini Free Tier BYO API Key)
     ========================================================================== */
  function getChildContextForPrompt() {
    const prof = typeof window.getActiveProfile === 'function' ? window.getActiveProfile() : null;
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    const childName = (prof && prof.name) ? prof.name : 'my friend';
    const levels = (ag && Array.isArray(ag.levels) && ag.levels.length) ? ag.levels.join('–') : 'Pre-A1–A1';
    const ageLabel = (ag && ag.label) ? ag.label : '6–8 years old';
    return { childName, levels, ageLabel };
  }

  function buildGeminiSystemPrompt() {
    const mascot = MASCOT_INFO[prefs.aiMascot] || MASCOT_INFO.leo;
    const { childName, levels, ageLabel } = getChildContextForPrompt();
    return [
      `You are ${ mascot.enName }, a warm, playful, encouraging English speaking companion for a Vietnamese child named "${ childName }" (age group: ${ ageLabel }, CEFR level: ${ levels }).`,
      'Rules:',
      '1. Keep every reply 100% child-safe, wholesome, upbeat, and cheerful.',
      '2. Match the CEFR level strictly: use short, natural spoken English (1 to 2 simple sentences for Pre-A1/A1, 2 to 3 sentences for A2/B1/B2), and end with one fun easy question to keep the child talking.',
      '3. If the child makes a small grammar or spelling mistake, never scold; gently model the natural phrasing inside your reply and put a tiny friendly tip in Vietnamese inside "praiseVi".',
      '4. Always return ONLY valid JSON matching this exact schema:',
      '{"replyEn":"...","replyVi":"Natural Vietnamese translation of replyEn","praiseVi":"Short encouraging Vietnamese compliment or gentle tip (max 14 words)","suggestions":[{"en":"short easy reply 1","vi":"nghĩa tiếng Việt"},{"en":"short easy reply 2","vi":"nghĩa tiếng Việt"},{"en":"short easy reply 3","vi":"nghĩa tiếng Việt"}]}'
    ].join('\n');
  }

  function parseGeminiJson(rawText) {
    const cleaned = String(rawText || '').trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
    try {
      const obj = JSON.parse(cleaned);
      if (obj && obj.replyEn) return obj;
    } catch { /* fallback below */ }
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        const obj = JSON.parse(cleaned.slice(start, end + 1));
        if (obj && obj.replyEn) return obj;
      } catch { /* fallback below */ }
    }
    return {
      replyEn: cleaned.slice(0, 260) || 'That sounds wonderful! Tell me more!',
      replyVi: '',
      praiseVi: 'Bé luyện nói rất tốt!',
      suggestions: []
    };
  }

  function scoreModelPriority(id) {
    const s = id.toLowerCase();
    if (s === 'gemini-3.5-flash-lite') return 100;
    if (s === 'gemini-3.6-flash') return 98;
    if (s === 'gemini-3.8-flash') return 96;
    if (s === 'gemini-3.1-flash-lite') return 94;
    if (s.includes('flash-lite') && !s.includes('2.5')) return 90;
    if (s.includes('flash') && !s.includes('2.5') && !s.includes('2.0')) return 86;
    if (s === 'gemini-2.5-flash-lite') return 75;
    if (s.includes('gemma')) return 65;
    if (s === 'gemini-2.5-flash') return 45;
    if (s.includes('pro')) return 35;
    return 50;
  }

  function isChatCapableGeminiModel(m) {
    if (!m || !m.name) return false;
    const methods = Array.isArray(m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
    if (!methods.includes('generateContent')) return false;
    const id = String(m.name).replace(/^models\//, '').toLowerCase();
    if (!id.startsWith('gemini-') && !id.startsWith('gemma-')) return false;
    const blocked = [
      'embedding', 'imagen', 'veo', 'tts', 'native-audio', 'audio', 'transcribe',
      'robotics', 'computer-use', 'deep-research', 'live', 'aqa', 'vision-only', 'image'
    ];
    return !blocked.some(tok => id.includes(tok));
  }

  function populateGeminiModelSelects() {
    const sourceList = discoveredModels.length ? discoveredModels : DEFAULT_GEMINI_MODELS;
    const seen = new Set();
    const list = [];
    sourceList.forEach(item => {
      if (!item || !item.id || seen.has(item.id)) return;
      seen.add(item.id);
      list.push(item);
    });
    if (prefs.geminiModel && !seen.has(prefs.geminiModel)) {
      list.push({ id: prefs.geminiModel, label: prefs.geminiModel });
    }

    const html = list.map(m =>
      `<option value="${ escapeHtml(m.id) }">${ escapeHtml(m.label || m.id) }</option>`
    ).join('');

    ['talk-ai-quick-model', 'talk-gemini-model'].forEach(selId => {
      const sel = $(selId);
      if (!sel) return;
      sel.innerHTML = html;
      sel.value = prefs.geminiModel || (list[0] && list[0].id) || 'gemini-3.5-flash-lite';
    });
  }

  async function fetchAvailableGeminiModels(apiKey, { quiet = false, autoPick = false } = {}) {
    const key = String(apiKey || prefs.geminiKey || '').trim();
    if (!key) return [];

    const st = $('talk-ai-status');
    const refreshBtn = $('btn-refresh-gemini-models');
    if (refreshBtn) refreshBtn.disabled = true;
    if (!quiet && st) st.textContent = '⏳ Đang quét danh sách model Gemini khả dụng với API Key của bạn...';

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=${ encodeURIComponent(key) }`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        let detail = `HTTP ${ res.status }`;
        try {
          const j = JSON.parse(errText);
          if (j?.error?.message) detail = j.error.message;
        } catch { /* ignore */ }
        if (!quiet && st) {
          st.textContent = `⚠️ Không tải được danh sách model (${ detail }). Kiểm tra lại API Key nhé!`;
        }
        return [];
      }
      const data = await res.json();
      const rawModels = Array.isArray(data.models) ? data.models : [];
      const usable = rawModels
        .filter(isChatCapableGeminiModel)
        .map(m => {
          const id = String(m.name).replace(/^models\//, '');
          const disp = (m.displayName || id).trim();
          const label = disp.toLowerCase() === id.toLowerCase() ? id : `${ disp } (${ id })`;
          return { id, label, prio: scoreModelPriority(id) };
        })
        .sort((a, b) => b.prio - a.prio || a.id.localeCompare(b.id));

      if (usable.length) {
        discoveredModels = usable;
        modelsScannedForKey = key;
        const currentValid = usable.some(m => m.id === prefs.geminiModel);
        if (!currentValid || (autoPick && prefs.geminiModel === 'gemini-2.5-flash')) {
          prefs.geminiModel = usable[0].id;
          savePrefs();
        }
        populateGeminiModelSelects();
        renderAiStage();
        if (!quiet && st) {
          st.textContent = `✅ Đã tìm thấy ${ usable.length } model phù hợp cho API Key của bạn! Đang chọn: ${ prefs.geminiModel }.`;
        }
      } else if (!quiet && st) {
        st.textContent = 'ℹ️ Đã kết nối Key nhưng không thấy model chat mới; giữ danh sách mặc định.';
      }
      return usable;
    } catch (err) {
      if (!quiet && st) {
        st.textContent = '⚠️ Lỗi mạng khi quét danh sách model. Bạn vẫn có thể chọn thủ công trong danh sách xổ.';
      }
      return [];
    } finally {
      clearTimeout(timer);
      if (refreshBtn) refreshBtn.disabled = false;
    }
  }

  async function sendGeminiRequestOnce(model, key, userText, plainMode = false) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${ encodeURIComponent(model) }:generateContent?key=${ encodeURIComponent(key) }`;
    const sysPrompt = buildGeminiSystemPrompt();

    let payload;
    if (plainMode) {
      const mergedHistory = aiHistory.slice(-8);
      const firstPrompt = `${ sysPrompt }\n\nChild says: ${ userText }`;
      payload = {
        contents: [
          ...mergedHistory,
          { role: 'user', parts: [{ text: firstPrompt }] }
        ],
        generationConfig: {
          temperature: 0.75,
          maxOutputTokens: 2048
        }
      };
    } else {
      payload = {
        systemInstruction: { parts: [{ text: sysPrompt }] },
        contents: [
          ...aiHistory.slice(-10),
          { role: 'user', parts: [{ text: userText }] }
        ],
        generationConfig: {
          temperature: 0.75,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json'
        }
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        let apiMsg = errBody.slice(0, 140);
        try {
          const errJson = JSON.parse(errBody);
          if (errJson?.error?.message) apiMsg = errJson.error.message;
        } catch { /* ignore */ }
        const err = new Error(apiMsg || `HTTP ${ res.status }`);
        err.httpStatus = res.status;
        err.apiMsg = apiMsg;
        throw err;
      }
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const raw = parts.map(p => (p && typeof p.text === 'string' ? p.text : '')).join('\n').trim();
      if (!raw) {
        const blockReason = data?.promptFeedback?.blockReason || data?.candidates?.[0]?.finishReason || 'EMPTY';
        const err = new Error(`Phản hồi trống (${ blockReason })`);
        err.httpStatus = 502;
        err.finishReason = blockReason;
        throw err;
      }
      return parseGeminiJson(raw);
    } finally {
      clearTimeout(timer);
    }
  }

  async function callGeminiFreeChat(userText) {
    const key = (prefs.geminiKey || '').trim();
    if (!key) throw new Error('NO_KEY');

    // Build ordered candidate list: selected model first, then discovered/curated Flash fallbacks
    const preferred = prefs.geminiModel || 'gemini-3.5-flash-lite';
    const candidateIds = [preferred];
    const pool = [
      ...discoveredModels.map(m => m.id),
      ...DEFAULT_GEMINI_MODELS.map(m => m.id)
    ];
    pool.forEach(id => {
      if (id && !candidateIds.includes(id)) candidateIds.push(id);
    });

    let lastErr = null;
    for (let i = 0; i < Math.min(candidateIds.length, 5); i += 1) {
      const modelId = candidateIds[i];
      const isGemma = modelId.toLowerCase().startsWith('gemma');
      try {
        const parsed = await sendGeminiRequestOnce(modelId, key, userText, isGemma);
        if (modelId !== prefs.geminiModel) {
          prefs.geminiModel = modelId;
          savePrefs();
          populateGeminiModelSelects();
        }
        aiHistory.push({ role: 'user', parts: [{ text: userText }] });
        aiHistory.push({ role: 'model', parts: [{ text: JSON.stringify(parsed) }] });
        return parsed;
      } catch (err) {
        lastErr = err;
        const status = err?.httpStatus || 0;
        const msgLower = String(err?.apiMsg || err?.message || '').toLowerCase();

        // If model rejects JSON mode / systemInstruction, retry same model in plain mode once
        if (status === 400 && !isGemma && (msgLower.includes('json') || msgLower.includes('system') || msgLower.includes('developer instruction'))) {
          try {
            const parsed = await sendGeminiRequestOnce(modelId, key, userText, true);
            if (modelId !== prefs.geminiModel) {
              prefs.geminiModel = modelId;
              savePrefs();
              populateGeminiModelSelects();
            }
            aiHistory.push({ role: 'user', parts: [{ text: userText }] });
            aiHistory.push({ role: 'model', parts: [{ text: JSON.stringify(parsed) }] });
            return parsed;
          } catch (err2) {
            lastErr = err2;
          }
        }

        // Stop immediately on invalid API key (401/403 or explicit API_KEY_INVALID)
        if (status === 401 || status === 403 || msgLower.includes('api key not valid') || msgLower.includes('api_key_invalid')) {
          const e = new Error('BAD_KEY');
          e.detail = err?.apiMsg || '';
          throw e;
        }
        // On 404 (deprecated / unavailable model), 429 (quota), or empty MAX_TOKENS response, try next model!
        if (
          status === 404 ||
          status === 429 ||
          err?.finishReason === 'MAX_TOKENS' ||
          msgLower.includes('max_tokens') ||
          msgLower.includes('not found') ||
          msgLower.includes('no longer available') ||
          msgLower.includes('not supported')
        ) {
          continue;
        }
        break;
      }
    }

    // Classify final error clearly
    const finalStatus = lastErr?.httpStatus || 0;
    const finalDetail = String(lastErr?.apiMsg || lastErr?.message || '');
    if (finalStatus === 429) {
      const e = new Error('RATE_LIMIT');
      e.detail = finalDetail;
      throw e;
    }
    if (finalStatus === 404) {
      const e = new Error('MODEL_UNAVAILABLE');
      e.detail = finalDetail;
      throw e;
    }
    const e = new Error(finalDetail || 'NETWORK_ERR');
    e.httpStatus = finalStatus;
    e.detail = finalDetail;
    throw e;
  }

  function resetAiChat() {
    const mascot = MASCOT_INFO[prefs.aiMascot] || MASCOT_INFO.leo;
    const { childName } = getChildContextForPrompt();
    aiHistory = [];
    aiMessages = [{
      role: 'bot',
      en: `Hi ${ childName }! I am ${ mascot.enName.split(' ')[0] }. What would you like to talk about in English today?`,
      vi: `Chào ${ childName }! Tớ là ${ mascot.name }. Hôm nay bạn muốn trò chuyện tiếng Anh về chủ đề gì nào?`
    }];
    aiSuggestions = (typeof TALK_AI_STARTERS !== 'undefined' ? TALK_AI_STARTERS : []).slice();
    renderAiStage();
  }

  function renderAiStage() {
    const mascot = MASCOT_INFO[prefs.aiMascot] || MASCOT_INFO.leo;
    const bgEl = $('ai-room-bg');
    if (bgEl && !bgEl.firstChild) bgEl.innerHTML = window.StorybookArt.place('meadow');
    const avEl = $('ai-room-avatar');
    showTalkAvatar(avEl, prefs.aiMascot, mascot.name, aiBusy ? 'thinking' : 'happy');
    const nameEl = $('ai-room-mascot-name');
    if (nameEl) nameEl.textContent = `${ mascot.name } • Chat AI`;

    const badge = $('ai-key-status-badge');
    if (badge) {
      if (prefs.geminiKey) {
        badge.className = 'voice-kokoro-badge is-ready';
        badge.textContent = `✅ Đã gắn Key • Đang dùng: ${ prefs.geminiModel }`;
      } else {
        badge.className = 'voice-kokoro-badge';
        badge.textContent = '🔑 Chưa dán Gemini API Key (miễn phí tại Google AI Studio)';
      }
    }

    const keyBtn = $('btn-toggle-ai-config');
    if (keyBtn) {
      keyBtn.textContent = prefs.geminiKey ? '⚙️ Đổi Key' : '🔑 Gắn Key';
      keyBtn.classList.toggle('has-key', Boolean(prefs.geminiKey));
    }

    renderChatList('ai-messages', aiMessages, mascot);

    const sugBox = $('ai-suggestions');
    if (sugBox) {
      sugBox.innerHTML = aiSuggestions.map((opt, idx) => `
        <div class="talk-chip-wrap">
          <button type="button" class="talk-chip-listen" data-ai-listen="${ idx }" title="Nghe mẫu trước" aria-label="Nghe mẫu">🔊</button>
          <button type="button" class="talk-chip-send" data-ai-send="${ idx }">
            <span class="tc-en">${ escapeHtml(opt.icon || '✨') } ${ escapeHtml(opt.en) }</span>
            <span class="tc-vi">${ escapeHtml(opt.vi || '') }</span>
          </button>
        </div>
      `).join('');

      sugBox.querySelectorAll('[data-ai-listen]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const opt = aiSuggestions[Number(btn.dataset.aiListen)];
          if (opt && typeof window.speakEnglish === 'function') window.speakEnglish(opt.en, 0.9);
        });
      });
      sugBox.querySelectorAll('[data-ai-send]').forEach(btn => {
        btn.addEventListener('click', () => {
          const opt = aiSuggestions[Number(btn.dataset.aiSend)];
          if (opt) handleAiUserMessage(opt.en, false);
        });
      });
    }
  }

  async function handleAiUserMessage(userText, viaMic = false) {
    const cleaned = String(userText || '').trim();
    if (!cleaned || aiBusy) return;

    if (!prefs.geminiKey) {
      const guide = $('talk-ai-config-details');
      if (guide) guide.open = true;
      const errEl = $('talk-ai-status');
      if (errEl) errEl.textContent = '🔑 Bạn cần dán Gemini API Key miễn phí bên trên (hoặc chuyển sang tab "🎭 Nhập vai miễn phí" dùng ngay không cần Key nhé!).';
      return;
    }

    aiBusy = true;
    aiMessages.push({ role: 'user', en: cleaned, viaMic });
    renderAiStage();
    const typingEl = $('ai-typing-indicator');
    typingEl?.classList.remove('hidden');

    try {
      const reply = await callGeminiFreeChat(cleaned);
      aiMessages.push({
        role: 'bot',
        en: reply.replyEn,
        vi: reply.replyVi || '',
        praiseVi: reply.praiseVi || ''
      });
      if (Array.isArray(reply.suggestions) && reply.suggestions.length) {
        aiSuggestions = reply.suggestions.slice(0, 3);
      }
      if (aiStarsAwardedSession < 20) {
        aiStarsAwardedSession += 2;
        awardStars(2);
      }
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      renderAiStage();
      if (typeof window.speakEnglish === 'function') {
        window.speakEnglish(reply.replyEn, 0.93);
      }
    } catch (err) {
      const code = String(err?.message || '');
      const detail = String(err?.detail || '').slice(0, 120);
      let msgVi = `Không kết nối được Gemini (${ detail || 'kiểm tra mạng' }). Hãy bấm 🔄 ở thanh Model phía trên để quét model khả dụng cho Key của bạn nhé!`;
      if (code === 'BAD_KEY') {
        msgVi = 'API Key chưa đúng hoặc đã bị thu hồi. Hãy bấm "⚙️ Đổi Key" và kiểm tra lại Key từ aistudio.google.com nhé!';
      } else if (code === 'RATE_LIMIT') {
        msgVi = 'Model hiện tại vừa chạm giới hạn miễn phí — hãy chọn model khác (như Gemini 3.5 Flash-Lite) ở danh sách xổ phía trên hoặc đợi 15 giây nhé!';
      } else if (code === 'MODEL_UNAVAILABLE') {
        msgVi = `Model "${ prefs.geminiModel }" không hỗ trợ cho API Key này (HTTP 404). Hãy bấm nút 🔄 cạnh danh sách Model phía trên để tự tải đúng danh sách model khả dụng!`;
      }
      aiMessages.push({
        role: 'bot',
        en: 'Oops! I could not reach Gemini with that model. Let us pick another model above!',
        vi: msgVi
      });
      renderAiStage();
    } finally {
      typingEl?.classList.add('hidden');
      aiBusy = false;
      showTalkAvatar($('ai-room-avatar'), prefs.aiMascot, (MASCOT_INFO[prefs.aiMascot] || MASCOT_INFO.leo).name);
    }
  }

  /* ==========================================================================
     5. NAVIGATION, TABS & EVENT WIRING
     ========================================================================== */
  let aiConfigUnlocked = false;

  function openAiConfigWithGate() {
    const det = $('talk-ai-config-details');
    if (!det) return;
    if (det.open) {
      det.open = false;
      aiConfigUnlocked = false;
      return;
    }
    const unlock = () => {
      aiConfigUnlocked = true;
      det.open = true;
    };
    if (typeof window.requireParentGate === 'function') {
      window.requireParentGate(unlock, {
        title: '🔑 Cài Đặt Gemini API Key',
        subtitle: 'Xác nhận Phụ huynh để xem hoặc thay đổi API Key.'
      });
    } else {
      unlock();
    }
  }

  function switchTalkTab(tab) {
    stopMicListening();
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    activeTab = tab === 'ai' ? 'ai' : 'roleplay';

    document.querySelectorAll('#talk-mode-tabs [data-talk-tab]').forEach(btn => {
      const on = btn.dataset.talkTab === activeTab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    $('talk-pane-roleplay')?.classList.toggle('hidden', activeTab !== 'roleplay');
    $('talk-pane-ai')?.classList.toggle('hidden', activeTab !== 'ai');

    if (activeTab === 'ai') {
      const det = $('talk-ai-config-details');
      if (det && !aiConfigUnlocked) det.open = false;
      populateGeminiModelSelects();
      if (!aiMessages.length) {
        resetAiChat();
      } else {
        renderAiStage();
      }
      if (prefs.geminiKey && modelsScannedForKey !== prefs.geminiKey) {
        fetchAvailableGeminiModels(prefs.geminiKey, { quiet: true, autoPick: true });
      }
    }
  }

  window.openTalkStudio = function (initialTab = 'roleplay') {
    stopMicListening();
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    if (typeof openView === 'function') openView('view-talk-studio');
    syncViToggleUI();
    renderMissionGrid();
    switchTalkTab(initialTab);
    if (initialTab === 'roleplay') {
      $('talk-roleplay-room')?.classList.add('hidden');
      $('talk-roleplay-hub')?.classList.remove('hidden');
      activeMission = null;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.openTalkAiKeyConfig = function () {
    window.openTalkStudio('ai');
    const det = $('talk-ai-config-details');
    if (det && !det.open) openAiConfigWithGate();
  };

  window.openTalkMission = function (missionId) {
    window.openTalkStudio('roleplay');
    if (missionId) startRoleplayMission(missionId);
  };

  window.getCompletedTalkMissions = function () {
    return getCompletedMissionsSet();
  };

  window.getTalkGeminiConfig = function () {
    return {
      apiKey: (prefs.geminiKey || '').trim(),
      model: prefs.geminiModel || 'gemini-3.5-flash-lite',
      discoveredModels: discoveredModels.map(m => m.id),
      fallbackModels: DEFAULT_GEMINI_MODELS.map(m => m.id)
    };
  };

  window.refreshTalkUI = function () {
    const prof = typeof window.getActiveProfile === 'function' ? window.getActiveProfile() : null;
    const currentProfId = prof && prof.id ? prof.id : null;
    if (lastTalkProfileId !== null && currentProfId !== lastTalkProfileId) {
      stopTalkCall();
      stopMicListening();
      aiConfigUnlocked = false;
      const det = $('talk-ai-config-details');
      if (det) det.open = false;
      aiMessages = [];
      aiHistory = [];
      aiSuggestions = [];
      aiStarsAwardedSession = 0;
      if ($('view-talk-studio')?.classList.contains('active') && activeTab === 'ai') {
        resetAiChat();
      }
    }
    lastTalkProfileId = currentProfId;
    renderHomeTalkBanner();
    renderMissionGrid();
  };

  /* ==========================================================================
     6. HANDS-FREE ANIMATED VOICE CALL MODE ("📞 Gọi Điện Thoại Cho Leo")
     ========================================================================== */
  const callState = {
    active: false,
    source: 'roleplay',   // 'roleplay' | 'ai'
    muted: false,
    status: 'idle',       // 'speaking' | 'listening' | 'thinking' | 'idle' | 'done'
    token: 0,
    lastBotEn: '',
    lastBotVi: '',
    liveTranscript: '',
    noteVi: '',
    elapsedSec: 0,
    timerId: null,
    rec: null
  };

  function formatCallTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${ String(m).padStart(2, '0') }:${ String(s).padStart(2, '0') }`;
  }

  function stopCallRecognition() {
    if (callState.rec) {
      try {
        callState.rec.onresult = null;
        callState.rec.onerror = null;
        callState.rec.onend = null;
        callState.rec.stop();
      } catch { /* ignore */ }
      callState.rec = null;
    }
  }

  function getCallActiveMascot() {
    if (callState.source === 'roleplay' && activeMission) {
      return MASCOT_INFO[activeMission.mascot] || MASCOT_INFO.leo;
    }
    return MASCOT_INFO[prefs.aiMascot] || MASCOT_INFO.leo;
  }

  function pickDefaultCallMissionId() {
    if (activeMission && activeMission.id) return activeMission.id;
    const missions = typeof TALK_MISSIONS !== 'undefined' ? TALK_MISSIONS : [];
    if (!missions.length) return null;
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    const doneSet = getCompletedMissionsSet();
    if (ag && Array.isArray(ag.levels)) {
      const nextAge = missions.find(m => ag.levels.includes(m.level) && !doneSet.has(m.id))
        || missions.find(m => ag.levels.includes(m.level));
      if (nextAge) return nextAge.id;
    }
    return missions[0].id;
  }

  function populateCallMissionSelect() {
    const sel = $('talk-call-mission-select');
    if (!sel || typeof TALK_MISSIONS === 'undefined') return;
    sel.innerHTML = TALK_MISSIONS.map(m => (
      `<option value="${ escapeHtml(m.id) }">[${ escapeHtml(m.level) }] ${ m.icon || '🎭' } ${ escapeHtml(m.titleVi) }</option>`
    )).join('');
    if (activeMission) sel.value = activeMission.id;
  }

  function renderCallOverlayUI() {
    const overlay = $('talk-call-overlay');
    if (!overlay || !callState.active) return;

    const mascot = getCallActiveMascot();
    overlay.dataset.callState = callState.status;

    const avatarEl = $('talk-call-avatar');
    showTalkAvatar(avatarEl, Object.keys(MASCOT_INFO).find(id => MASCOT_INFO[id] === mascot), mascot.name, CALL_MOODS[callState.status]);

    const nameEl = $('talk-call-name');
    if (nameEl) {
      nameEl.textContent = callState.source === 'roleplay' && activeMission
        ? `${ activeMission.mascotName } • ${ activeMission.titleVi }`
        : `${ mascot.name } • Cuộc gọi AI`;
    }

    const turnEl = $('talk-call-turn');
    if (turnEl) {
      if (callState.source === 'roleplay' && activeMission) {
        const curTurn = Math.min(missionTurnIdx + 1, activeMission.turns.length);
        turnEl.textContent = `🎭 Nhập vai 0đ • Lượt ${ curTurn }/${ activeMission.turns.length }`;
      } else {
        turnEl.textContent = prefs.geminiKey
          ? `✨ Chat AI (${ prefs.geminiModel })`
          : '🔑 Chưa gắn Gemini API Key';
      }
    }

    const statusBadge = $('talk-call-status');
    if (statusBadge) {
      const labelMap = {
        speaking:  `🔊 ${ mascot.name } đang nói…`,
        listening: callState.micReady ? '🎙️ Đến lượt bé nói… (Đang lắng nghe)' : '⏳ Sắp đến lượt bé, đợi một chút xíu nhé…',
        thinking:  `💭 ${ mascot.name } đang nghĩ…`,
        done:      '🎉 Hoàn thành cuộc gọi! Tuyệt vời quá!',
        idle:      callState.muted
          ? '🔇 Micro đang tạm dừng — Bấm Bật Micro hoặc chạm gợi ý'
          : '👆 Chạm Micro để nói hoặc chọn thẻ gợi ý bên dưới'
      };
      statusBadge.textContent = labelMap[callState.status] || labelMap.idle;
    }

    const enEl = $('talk-call-sub-en');
    const viEl = $('talk-call-sub-vi');
    if (enEl) enEl.textContent = callState.lastBotEn || '';
    if (viEl) {
      viEl.textContent = callState.lastBotVi || '';
      viEl.classList.toggle('hidden', !prefs.showVi || !callState.lastBotVi);
    }

    const liveEl = $('talk-call-live-transcript');
    if (liveEl) {
      const txt = callState.liveTranscript || callState.noteVi;
      liveEl.textContent = txt;
      liveEl.classList.toggle('hidden', !txt);
    }

    const muteBtn = $('btn-talk-call-mute');
    if (muteBtn) {
      muteBtn.textContent = callState.muted
        ? '🎙️ Bật lại Micro'
        : (callState.status === 'listening' ? '⏸ Tạm dừng Micro' : '🎙️ Nói ngay');
      muteBtn.classList.toggle('is-muted', callState.muted);
    }

    const viBtn = $('btn-talk-call-vi');
    if (viBtn) {
      viBtn.textContent = prefs.showVi ? '🇻🇳 Dịch: BẬT' : '🙈 Dịch: TẮT';
    }

    // Source tabs & mission dropdown visibility
    document.querySelectorAll('#talk-call-source-tabs [data-call-src]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.callSrc === callState.source);
    });
    const missionWrap = $('talk-call-mission-wrap');
    if (missionWrap) {
      missionWrap.classList.toggle('hidden', callState.source !== 'roleplay');
    }

    // Quick reply chips (work both as hints and fallback if SpeechRecognition unavailable)
    const chipsBox = $('talk-call-chips');
    if (chipsBox) {
      if (callState.source === 'roleplay' && activeMission && missionFinished) {
        chipsBox.innerHTML = `
          <button type="button" class="tc-call-next-btn" id="btn-talk-call-next-mission">
            📞 Gọi chủ đề tiếp theo ➔
          </button>
        `;
        $('btn-talk-call-next-mission')?.addEventListener('click', () => {
          const missions = typeof TALK_MISSIONS !== 'undefined' ? TALK_MISSIONS : [];
          if (!missions.length) return;
          const idx = missions.findIndex(m => m.id === activeMission.id);
          const next = missions[(idx + 1) % missions.length];
          startCallRoleplayMission(next.id);
        });
      } else {
        const opts = callState.source === 'roleplay'
          ? (activeMission?.turns?.[missionTurnIdx]?.options || [])
          : (aiSuggestions || []);
        chipsBox.innerHTML = opts.slice(0, 3).map((opt, idx) => `
          <button type="button" class="tc-call-chip" data-call-chip="${ idx }">
            <strong>${ escapeHtml(opt.icon || '💬') } ${ escapeHtml(opt.en) }</strong>
            ${ opt.vi && prefs.showVi ? `<span>${ escapeHtml(opt.vi) }</span>` : '' }
          </button>
        `).join('');

        chipsBox.querySelectorAll('[data-call-chip]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.callChip);
            const chosen = opts[idx];
            if (chosen) handleCallUserTurn(chosen.en, false, chosen);
          });
        });
      }
    }
  }

  function startCallListeningTurn(token) {
    if (!callState.active || token !== callState.token) return;
    if (callState.status === 'done' || callState.status === 'thinking') return;
    if (callState.muted) {
      callState.status = 'idle';
      renderCallOverlayUI();
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      callState.status = 'idle';
      callState.noteVi = '👆 Trình duyệt chưa hỗ trợ Micro tự động — bé chạm 1 thẻ gợi ý bên dưới để trò chuyện cùng Leo nhé!';
      renderCallOverlayUI();
      return;
    }

    stopCallRecognition();
    callState.status = 'listening';
    callState.micReady = false;
    callState.liveTranscript = '';
    callState.noteVi = '';
    renderCallOverlayUI();

    let finalSpoken = '';
    let lastInterim = '';
    try {
      const rec = new Ctor();
      callState.rec = rec;
      whenListening(rec, () => {
        if (callState.rec !== rec || callState.micReady) return;
        callState.micReady = true;
        renderCallOverlayUI();
      });
      rec.lang = window.SpeechCoach ? window.SpeechCoach.getRecognitionLang() : 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      rec.onresult = (ev) => {
        if (!callState.active || token !== callState.token) return;
        let finalBuf = '';
        let interim = '';
        for (let i = 0; i < ev.results.length; i += 1) {
          const t = ev.results[i][0]?.transcript || '';
          if (ev.results[i].isFinal) finalBuf += `${ t } `;
          else interim += `${ t } `;
        }
        if (finalBuf.trim()) finalSpoken = finalBuf.trim();
        if (interim.trim() || finalBuf.trim()) lastInterim = interim.trim();
        callState.micReady = true;
        const preview = [finalSpoken, lastInterim].filter(Boolean).join(' ').trim();
        callState.liveTranscript = preview ? `🎙️ "${ preview }"` : '';
        renderCallOverlayUI();
      };

      rec.onerror = (ev) => {
        if (callState.rec === rec) callState.rec = null;
        if (!callState.active || token !== callState.token) return;
        const spoken = (finalSpoken.trim() || lastInterim.trim());
        if (spoken) {
          handleCallUserTurn(spoken, true, null);
          return;
        }
        callState.status = 'idle';
        callState.noteVi = ev?.error === 'not-allowed'
          ? '⚠️ Chưa cấp quyền Micro — bé bấm cho phép Micro hoặc chạm thẻ gợi ý bên dưới nhé!'
          : '🎙️ Leo chưa nghe rõ — bấm "🎙️ Nói ngay" hoặc chạm thẻ gợi ý bên dưới nhé!';
        renderCallOverlayUI();
      };

      rec.onend = () => {
        if (callState.rec === rec) callState.rec = null;
        if (!callState.active || token !== callState.token) return;
        const spoken = (finalSpoken.trim() || lastInterim.trim());
        if (spoken) {
          handleCallUserTurn(spoken, true, null);
        } else if (callState.status === 'listening') {
          callState.status = 'idle';
          callState.noteVi = '🎙️ Bấm "🎙️ Nói ngay" khi bé sẵn sàng trả lời hoặc chạm thẻ gợi ý bên dưới!';
          renderCallOverlayUI();
        }
      };

      rec.start();
    } catch {
      callState.rec = null;
      callState.status = 'idle';
      callState.noteVi = '👆 Bé chạm 1 thẻ gợi ý bên dưới để trò chuyện cùng Leo nhé!';
      renderCallOverlayUI();
    }
  }

  function callSpeakAndListen(enText, viText, token, { listenAfter = true } = {}) {
    if (!callState.active || token !== callState.token) return;
    stopCallRecognition();
    callState.status = listenAfter ? 'speaking' : 'done';
    callState.lastBotEn = enText || '';
    callState.lastBotVi = viText || '';
    callState.liveTranscript = '';
    callState.noteVi = '';
    renderCallOverlayUI();

    if (typeof window.speakEnglish === 'function' && enText) {
      window.speakEnglish(enText, 0.92);
      if (listenAfter && typeof window.afterSpeech === 'function') {
        window.afterSpeech(() => {
          if (!callState.active || token !== callState.token) return;
          startCallListeningTurn(token);
        }, { gap: 450, max: 16000 });
        return;
      }
    }

    if (listenAfter) {
      setTimeout(() => {
        if (callState.active && token === callState.token) {
          startCallListeningTurn(token);
        }
      }, 900);
    }
  }

  async function handleCallUserTurn(userText, viaMic = false, exactOption = null) {
    if (!callState.active) return;
    const cleaned = String(userText || '').trim();
    if (!cleaned) return;

    stopCallRecognition();
    callState.token += 1;
    const token = callState.token;
    callState.liveTranscript = `${ viaMic ? '🎙️' : '💬' } "${ cleaned }"`;

    if (callState.source === 'roleplay') {
      if (!activeMission || missionFinished) return;
      const turn = activeMission.turns[missionTurnIdx];
      const matched = exactOption
        ? { replyEn: exactOption.replyEn, replyVi: exactOption.replyVi, praiseTag: viaMic ? '🌟 Phát âm chuẩn!' : '✨ Trả lời rất hay!' }
        : matchUserUtterance(cleaned, turn);

      if (typeof playSoundEffect === 'function') playSoundEffect('correct');
      missionMessages.push({ role: 'user', en: matched.said || cleaned, viaMic, scoreTag: matched.praiseTag });
      renderRoleplayMessages();

      const isLast = missionTurnIdx >= activeMission.turns.length - 1;
      callState.status = 'thinking';
      renderCallOverlayUI();

      setTimeout(() => {
        if (!callState.active || token !== callState.token || !activeMission) return;
        if (!isLast) {
          missionTurnIdx += 1;
          const nextTurn = activeMission.turns[missionTurnIdx];
          const nextEn = `${ matched.replyEn } ${ nextTurn.botEn }`;
          const nextVi = `${ matched.replyVi } ${ nextTurn.botVi }`;
          missionMessages.push({ role: 'bot', en: nextEn, vi: nextVi });
          renderRoleplayMessages();
          renderRoleplaySuggestions();
          callSpeakAndListen(nextEn, nextVi, token, { listenAfter: true });
        } else {
          missionMessages.push({ role: 'bot', en: matched.replyEn, vi: matched.replyVi });
          missionFinished = true;
          const completedSet = getCompletedMissionsSet();
          const firstTime = !completedSet.has(activeMission.id);
          completedSet.add(activeMission.id);
          if (typeof saveProgress === 'function') saveProgress();
          const bonus = firstTime ? 15 : 5;
          awardStars(bonus);
          if (typeof playSoundEffect === 'function') playSoundEffect('star');
          if (typeof launchConfettiBurst === 'function') launchConfettiBurst();
          renderRoleplayMessages();
          renderRoleplaySuggestions();
          renderHomeTalkBanner();
          if (typeof window.notifyJourneyActivityDone === 'function') {
            window.notifyJourneyActivityDone('talk', { talkId: activeMission.id });
          }
          if (typeof window.refreshJourneyUI === 'function') window.refreshJourneyUI();
          callSpeakAndListen(matched.replyEn, `${ matched.replyVi } (+${ bonus } ⭐)`, token, { listenAfter: false });
        }
      }, 280);
      return;
    }

    // AI Free Chat call source
    if (!prefs.geminiKey) {
      callState.status = 'idle';
      callState.noteVi = '🔑 Chưa dán Gemini API Key. Bé bấm "🎭 Gọi Nhập Vai (0đ)" ở trên để gọi miễn phí ngay, hoặc dán Key ở phòng Chat AI nhé!';
      renderCallOverlayUI();
      return;
    }

    callState.status = 'thinking';
    renderCallOverlayUI();
    aiMessages.push({ role: 'user', en: cleaned, viaMic });
    renderAiStage();

    try {
      const reply = await callGeminiFreeChat(cleaned);
      if (!callState.active || token !== callState.token) return;
      aiMessages.push({
        role: 'bot',
        en: reply.replyEn,
        vi: reply.replyVi || '',
        praiseVi: reply.praiseVi || ''
      });
      if (Array.isArray(reply.suggestions) && reply.suggestions.length) {
        aiSuggestions = reply.suggestions.slice(0, 3);
      }
      if (aiStarsAwardedSession < 20) {
        aiStarsAwardedSession += 2;
        awardStars(2);
      }
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      renderAiStage();
      callSpeakAndListen(reply.replyEn, reply.replyVi || '', token, { listenAfter: true });
    } catch {
      if (!callState.active || token !== callState.token) return;
      callState.status = 'idle';
      callState.noteVi = '⚠️ Chưa kết nối được Gemini AI — hãy thử lại hoặc chuyển sang "🎭 Gọi Nhập Vai (0đ)" nhé!';
      renderCallOverlayUI();
    }
  }

  function startCallRoleplayMission(missionId) {
    const missions = typeof TALK_MISSIONS !== 'undefined' ? TALK_MISSIONS : [];
    const target = missions.find(m => m.id === missionId) || missions[0];
    if (!target) return;

    callState.token += 1;
    const token = callState.token;

    // Initialize roleplay state cleanly without duplicating TTS
    activeMission = target;
    missionTurnIdx = 0;
    missionFinished = false;
    missionBusy = false;
    const firstTurn = target.turns[0];
    missionMessages = [{ role: 'bot', en: firstTurn.botEn, vi: firstTurn.botVi }];

    populateCallMissionSelect();
    renderRoleplayMessages();
    renderRoleplaySuggestions();
    callSpeakAndListen(firstTurn.botEn, firstTurn.botVi, token, { listenAfter: true });
  }

  function startCallAiSession() {
    callState.token += 1;
    const token = callState.token;
    if (!aiMessages.length) resetAiChat();
    const lastBot = [...aiMessages].reverse().find(m => m.role === 'bot');
    const greetEn = lastBot ? lastBot.en : 'Hello! I am Leo! Let us talk in English!';
    const greetVi = lastBot ? lastBot.vi : 'Chào bé! Tớ là Leo! Cùng nói chuyện tiếng Anh nhé!';
    if (!prefs.geminiKey) {
      callState.status = 'idle';
      callState.lastBotEn = greetEn;
      callState.lastBotVi = greetVi;
      callState.noteVi = '🔑 Chưa có Gemini Key — bé chuyển sang "🎭 Gọi Nhập Vai (0đ)" phía trên để gọi miễn phí ngay nhé!';
      renderCallOverlayUI();
      return;
    }
    callSpeakAndListen(greetEn, greetVi, token, { listenAfter: true });
  }

  function openTalkCall(source = null) {
    stopMicListening();
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();

    const overlay = $('talk-call-overlay');
    if (!overlay) return;

    callState.active = true;
    callState.source = source || (activeTab === 'ai' && prefs.geminiKey ? 'ai' : 'roleplay');
    callState.muted = false;
    callState.elapsedSec = 0;
    callState.liveTranscript = '';
    callState.noteVi = '';

    overlay.classList.remove('hidden');
    if (typeof playSoundEffect === 'function') playSoundEffect('star');

    if (callState.timerId) clearInterval(callState.timerId);
    const timerEl = $('talk-call-timer');
    if (timerEl) timerEl.textContent = '00:00';
    callState.timerId = setInterval(() => {
      if (!callState.active) return;
      callState.elapsedSec += 1;
      const tEl = $('talk-call-timer');
      if (tEl) tEl.textContent = formatCallTimer(callState.elapsedSec);
    }, 1000);

    populateCallMissionSelect();
    if (callState.source === 'ai') {
      startCallAiSession();
    } else {
      startCallRoleplayMission(pickDefaultCallMissionId());
    }
  }

  function stopTalkCall() {
    if (!callState.active) return;
    callState.active = false;
    callState.token += 1;
    callState.status = 'idle';
    stopCallRecognition();
    if (callState.timerId) {
      clearInterval(callState.timerId);
      callState.timerId = null;
    }
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    const overlay = $('talk-call-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  window.openTalkCall = openTalkCall;
  window.stopTalkCall = stopTalkCall;
  window.getTalkCallState = () => ({
    active: callState.active,
    source: callState.source,
    status: callState.status,
    muted: callState.muted,
    turnIdx: missionTurnIdx,
    missionId: activeMission ? activeMission.id : null
  });

  function bindTalkEvents() {
    const initProf = typeof window.getActiveProfile === 'function' ? window.getActiveProfile() : null;
    lastTalkProfileId = initProf && initProf.id ? initProf.id : null;
    loadPrefs();
    migrateLegacyCompletedMissions();
    syncViToggleUI();
    renderHomeTalkBanner();
    renderMissionGrid();

    document.querySelectorAll('#talk-cefr-filter [data-tlevel]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        activeTalkFilter = btn.dataset.tlevel || 'all';
        renderMissionGrid();
      });
    });

    // Home banner quick launchers
    $('btn-home-open-talk')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      window.openTalkStudio('roleplay');
    });
    $('btn-home-open-talk-ai')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      window.openTalkStudio('ai');
    });

    // Call Leo launchers (mode bar + roleplay header + AI header)
    $('btn-talk-call-leo')?.addEventListener('click', () => openTalkCall());
    $('btn-talk-room-call')?.addEventListener('click', () => openTalkCall('roleplay'));
    $('btn-ai-room-call')?.addEventListener('click', () => openTalkCall('ai'));

    // Call Overlay controls
    $('btn-talk-call-end')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      stopTalkCall();
    });

    $('btn-talk-call-replay')?.addEventListener('click', () => {
      if (!callState.active || !callState.lastBotEn) return;
      callState.token += 1;
      callSpeakAndListen(callState.lastBotEn, callState.lastBotVi, callState.token, {
        listenAfter: callState.status !== 'done'
      });
    });

    $('btn-talk-call-mute')?.addEventListener('click', () => {
      if (!callState.active) return;
      if (callState.status === 'listening') {
        callState.muted = true;
        stopCallRecognition();
        callState.status = 'idle';
        renderCallOverlayUI();
      } else {
        callState.muted = false;
        callState.token += 1;
        startCallListeningTurn(callState.token);
      }
    });

    $('btn-talk-call-vi')?.addEventListener('click', () => {
      prefs.showVi = !prefs.showVi;
      savePrefs();
      syncViToggleUI();
      renderCallOverlayUI();
    });

    document.querySelectorAll('#talk-call-source-tabs [data-call-src]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextSrc = btn.dataset.callSrc === 'ai' ? 'ai' : 'roleplay';
        if (nextSrc === callState.source) return;
        callState.source = nextSrc;
        stopCallRecognition();
        if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
        if (nextSrc === 'ai') startCallAiSession();
        else startCallRoleplayMission(pickDefaultCallMissionId());
      });
    });

    $('talk-call-mission-select')?.addEventListener('change', (e) => {
      if (e.target.value) startCallRoleplayMission(e.target.value);
    });

    // Studio Back button
    $('btn-talk-back')?.addEventListener('click', () => {
      stopTalkCall();
      if (activeTab === 'roleplay' && activeMission) {
        exitRoleplayMission();
        return;
      }
      stopMicListening();
      if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
      if (typeof openView === 'function') openView('view-home');
    });

    // Vietnamese toggle
    $('btn-talk-vi-toggle')?.addEventListener('click', () => {
      prefs.showVi = !prefs.showVi;
      savePrefs();
      syncViToggleUI();
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
    });

    // Mode tabs (Free Roleplay vs AI Free Chat)
    document.querySelectorAll('#talk-mode-tabs [data-talk-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        switchTalkTab(btn.dataset.talkTab);
      });
    });

    // Roleplay Room controls
    $('btn-talk-exit-mission')?.addEventListener('click', exitRoleplayMission);
    $('btn-talk-done-again')?.addEventListener('click', () => {
      if (activeMission) startRoleplayMission(activeMission.id);
    });
    $('btn-talk-done-list')?.addEventListener('click', exitRoleplayMission);

    $('btn-talk-mic')?.addEventListener('click', () => {
      startMicListening('roleplay', (spoken) => handleRoleplayUserReply(spoken, true));
    });

    const rpForm = $('talk-text-form');
    if (rpForm) {
      rpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = $('talk-text-input');
        if (!inp || !inp.value.trim()) return;
        const val = inp.value.trim();
        inp.value = '';
        handleRoleplayUserReply(val, false);
      });
    }

    // AI Mode controls
    const keyInp = $('talk-gemini-key');
    const det = $('talk-ai-config-details');
    if (keyInp) keyInp.value = prefs.geminiKey || '';
    if (det) {
      det.open = false;
      const summaryEl = det.querySelector('summary');
      summaryEl?.addEventListener('click', (e) => {
        if (!det.open && !aiConfigUnlocked) {
          e.preventDefault();
          openAiConfigWithGate();
        }
      });
      det.addEventListener('toggle', () => {
        if (!det.open) aiConfigUnlocked = false;
      });
    }
    populateGeminiModelSelects();

    const handleModelSelectChange = (newModel) => {
      if (!newModel) return;
      prefs.geminiModel = newModel;
      savePrefs();
      populateGeminiModelSelects();
      renderAiStage();
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
    };

    $('talk-ai-quick-model')?.addEventListener('change', (e) => handleModelSelectChange(e.target.value));
    $('talk-gemini-model')?.addEventListener('change', (e) => handleModelSelectChange(e.target.value));

    $('btn-refresh-gemini-models')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (!prefs.geminiKey) {
        openAiConfigWithGate();
        const st = $('talk-ai-status');
        if (st) st.textContent = '🔑 Hãy dán Gemini API Key trước rồi bấm Lưu & Quét Model nhé!';
        return;
      }
      fetchAvailableGeminiModels(prefs.geminiKey, { quiet: false, autoPick: false });
    });

    $('btn-toggle-ai-config')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      openAiConfigWithGate();
    });

    document.querySelectorAll('#talk-ai-mascots [data-ai-mascot]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.aiMascot === prefs.aiMascot);
      btn.addEventListener('click', () => {
        prefs.aiMascot = btn.dataset.aiMascot || 'leo';
        savePrefs();
        document.querySelectorAll('#talk-ai-mascots [data-ai-mascot]').forEach(b => {
          b.classList.toggle('active', b.dataset.aiMascot === prefs.aiMascot);
        });
        resetAiChat();
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      });
    });

    $('btn-save-gemini-key')?.addEventListener('click', () => {
      const saveKey = async () => {
        prefs.geminiKey = ($('talk-gemini-key')?.value || '').trim();
        prefs.geminiModel = $('talk-gemini-model')?.value || prefs.geminiModel || 'gemini-3.5-flash-lite';
        savePrefs();
        populateGeminiModelSelects();
        renderAiStage();
        if (typeof playSoundEffect === 'function') playSoundEffect('star');
        const st = $('talk-ai-status');
        if (!prefs.geminiKey) {
          discoveredModels = [];
          modelsScannedForKey = '';
          populateGeminiModelSelects();
          if (st) st.textContent = 'ℹ️ Đã xóa API Key. Bé vẫn có thể dùng thoải mái tab "🎭 Nhập vai miễn phí" nhé!';
          return;
        }
        const found = await fetchAvailableGeminiModels(prefs.geminiKey, { quiet: false, autoPick: true });
        if (found.length && det) {
          det.open = false;
          aiConfigUnlocked = false;
        }
      };

      if (!aiConfigUnlocked && typeof window.requireParentGate === 'function') {
        window.requireParentGate(() => {
          aiConfigUnlocked = true;
          saveKey();
        }, {
          title: '🔑 Lưu Gemini API Key',
          subtitle: 'Xác nhận Phụ huynh để lưu hoặc thay đổi API Key.'
        });
      } else {
        saveKey();
      }
    });

    $('btn-ai-reset')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      resetAiChat();
    });

    $('btn-ai-mic')?.addEventListener('click', () => {
      startMicListening('ai', (spoken) => handleAiUserMessage(spoken, true));
    });

    const aiForm = $('ai-text-form');
    if (aiForm) {
      aiForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = $('ai-text-input');
        if (!inp || !inp.value.trim()) return;
        const val = inp.value.trim();
        inp.value = '';
        handleAiUserMessage(val, false);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', bindTalkEvents);
})();
