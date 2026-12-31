/**
 * English4Kids — Parent Dashboard, Math/PIN Gate & Eye-Break Timer (parent.js)
 * ----------------------------------------------------------------------------
 * Features:
 * 1. Two-tier Parent Gate (#parent-gate-modal):
 *    - Default random multiplication challenge (6..9 x 6..9) with touch keypad
 *    - Optional 4-digit PIN (plus "Quên PIN?" recovery via 2 consecutive math problems)
 * 2. Parent Dashboard (#view-parent-dashboard):
 *    - Per-child profile selector (inspect any child in the family!)
 *    - 7-day activity SVG bar chart (from state.activityLog + state.quest.days)
 *    - 4-Skill Balance bars (Nghe – Nói – Đọc – Viết) + automatic Vietnamese coaching tip
 *    - Top 8 Forgotten Words from SRS (state.srs.cards) with instant audio replay
 * 3. Daily Eye-Break Screen-Time Guard (#eye-break-modal):
 *    - Limit options: Off (0) | 10 | 15 | 20 | 30 minutes/day (device-level pref e4k_parent_prefs_v1)
 *    - Counts only while tab is visible & not inside Parent Dashboard
 *    - Gentle Leo eye-break screen + stops active audio + "+10 phút" parent unlock
 */
(function () {
  'use strict';

  const PARENT_PREFS_KEY = 'e4k_parent_prefs_v1';
  const TICK_INTERVAL_MS = 15000;
  const $ = id => document.getElementById(id);

  let gateState = {
    mode: 'math',       // 'math' | 'pin' | 'forgot'
    a: 7,
    b: 8,
    answer: 56,
    forgotStep: 1,
    input: '',
    onSuccess: null
  };

  let selectedProfileId = null;
  let eyeBreakShownToday = false;
  let tickTimer = null;

  function todayDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${ y }-${ m }-${ day }`;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function loadParentPrefs() {
    const today = todayDateKey();
    const fallback = {
      pin: null,
      dailyLimitMin: 0,
      usageDate: today,
      usedSeconds: 0,
      bonusSeconds: 0
    };
    try {
      const raw = localStorage.getItem(PARENT_PREFS_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const prefs = {
        pin: typeof parsed.pin === 'string' && /^\d{4}$/.test(parsed.pin) ? parsed.pin : null,
        dailyLimitMin: [0, 10, 15, 20, 30].includes(parsed.dailyLimitMin) ? parsed.dailyLimitMin : 0,
        usageDate: typeof parsed.usageDate === 'string' ? parsed.usageDate : today,
        usedSeconds: typeof parsed.usedSeconds === 'number' && parsed.usedSeconds >= 0 ? parsed.usedSeconds : 0,
        bonusSeconds: typeof parsed.bonusSeconds === 'number' && parsed.bonusSeconds >= 0 ? parsed.bonusSeconds : 0
      };
      if (prefs.usageDate !== today) {
        prefs.usageDate = today;
        prefs.usedSeconds = 0;
        prefs.bonusSeconds = 0;
        eyeBreakShownToday = false;
        saveParentPrefs(prefs);
      }
      return prefs;
    } catch {
      return fallback;
    }
  }

  function saveParentPrefs(prefs) {
    try {
      localStorage.setItem(PARENT_PREFS_KEY, JSON.stringify(prefs));
    } catch { /* ignore */ }
  }

  /* ==========================================================================
     1. PARENT GATE (RANDOM MULTIPLICATION + OPTIONAL 4-DIGIT PIN)
     ========================================================================== */
  function rollMultiplication() {
    const a = 6 + Math.floor(Math.random() * 4); // 6..9
    const b = 6 + Math.floor(Math.random() * 4); // 6..9
    gateState.a = a;
    gateState.b = b;
    gateState.answer = a * b;
  }

  function renderGateUI(errorMsg = '') {
    const titleEl = $('parent-gate-prompt-title');
    const qEl = $('parent-gate-question');
    const displayEl = $('parent-gate-display');
    const errEl = $('parent-gate-error');
    const forgotBtn = $('btn-parent-gate-forgot');

    if (gateState.mode === 'pin') {
      if (titleEl) titleEl.textContent = '🔐 Nhập mã PIN 4 số của Phụ huynh';
      if (qEl) qEl.textContent = 'Nhập 4 chữ số để mở khóa';
      if (displayEl) {
        const dots = [];
        for (let i = 0; i < 4; i++) {
          dots.push(i < gateState.input.length ? '●' : '○');
        }
        displayEl.textContent = dots.join('  ');
      }
      if (forgotBtn) forgotBtn.classList.remove('hidden');
    } else if (gateState.mode === 'forgot') {
      if (titleEl) titleEl.textContent = `🔓 Quên PIN — Giải phép tính ${ gateState.forgotStep }/2 để gỡ PIN`;
      if (qEl) qEl.textContent = `${ gateState.a } × ${ gateState.b } = ?`;
      if (displayEl) displayEl.textContent = gateState.input || '—';
      if (forgotBtn) forgotBtn.classList.add('hidden');
    } else {
      if (titleEl) titleEl.textContent = '🔒 Cổng Phụ Huynh (Xác nhận người lớn)';
      if (qEl) qEl.textContent = `${ gateState.a } × ${ gateState.b } = ?`;
      if (displayEl) displayEl.textContent = gateState.input || '—';
      if (forgotBtn) forgotBtn.classList.add('hidden');
    }

    if (errEl) {
      if (errorMsg) {
        errEl.textContent = errorMsg;
        errEl.classList.remove('hidden');
      } else {
        errEl.textContent = '';
        errEl.classList.add('hidden');
      }
    }
  }

  function openParentGate(onSuccess, opts = {}) {
    const modal = $('parent-gate-modal');
    if (!modal) return;
    const prefs = loadParentPrefs();

    gateState.input = '';
    gateState.onSuccess = typeof onSuccess === 'function' ? onSuccess : null;
    gateState.forgotStep = 1;

    if (prefs.pin) {
      gateState.mode = 'pin';
    } else {
      gateState.mode = 'math';
      rollMultiplication();
    }

    const headTitle = $('parent-gate-modal-title');
    if (headTitle) headTitle.textContent = opts.title || '👨‍👩‍👧 Góc Phụ Huynh';
    const subEl = $('parent-gate-subtitle');
    if (subEl) {
      subEl.textContent = opts.subtitle || 'Chỉ dành cho bố mẹ để xem báo cáo học tập & cài đặt thời gian học.';
    }

    renderGateUI('');
    modal.classList.remove('hidden');
    if (typeof playSoundEffect === 'function') playSoundEffect('pop');
  }

  function closeParentGate() {
    const modal = $('parent-gate-modal');
    if (modal) modal.classList.add('hidden');
    gateState.onSuccess = null;
    gateState.input = '';
  }

  function submitGateInput() {
    const prefs = loadParentPrefs();
    if (gateState.mode === 'pin') {
      if (gateState.input === prefs.pin) {
        const cb = gateState.onSuccess;
        closeParentGate();
        if (typeof playSoundEffect === 'function') playSoundEffect('correct');
        if (cb) cb();
      } else {
        if (typeof playSoundEffect === 'function') playSoundEffect('wrong');
        gateState.input = '';
        renderGateUI('❌ Mã PIN chưa đúng. Bố mẹ thử lại nhé!');
      }
      return;
    }

    const val = parseInt(gateState.input, 10);
    if (val === gateState.answer) {
      if (gateState.mode === 'forgot') {
        if (gateState.forgotStep === 1) {
          gateState.forgotStep = 2;
          gateState.input = '';
          rollMultiplication();
          if (typeof playSoundEffect === 'function') playSoundEffect('correct');
          renderGateUI('✅ Đúng phép tính 1/2! Hãy giải thêm 1 phép tính nữa để gỡ PIN.');
          return;
        }
        // Step 2 passed -> clear PIN and proceed!
        prefs.pin = null;
        saveParentPrefs(prefs);
        const cb = gateState.onSuccess;
        closeParentGate();
        if (typeof playSoundEffect === 'function') playSoundEffect('star');
        if (cb) cb();
        return;
      }

      const cb = gateState.onSuccess;
      closeParentGate();
      if (typeof playSoundEffect === 'function') playSoundEffect('correct');
      if (cb) cb();
    } else {
      if (typeof playSoundEffect === 'function') playSoundEffect('wrong');
      gateState.input = '';
      rollMultiplication();
      renderGateUI('❌ Chưa chính xác! Đã đổi phép tính mới, mời bố mẹ thử lại.');
    }
  }

  function handleGateKey(key) {
    if (key === 'clear') {
      gateState.input = gateState.input.slice(0, -1);
      renderGateUI('');
      return;
    }
    if (key === 'ok') {
      submitGateInput();
      return;
    }
    const maxLen = gateState.mode === 'pin' ? 4 : 3;
    if (gateState.input.length >= maxLen) return;
    gateState.input += key;
    renderGateUI('');
    if (gateState.mode === 'pin' && gateState.input.length === 4) {
      setTimeout(submitGateInput, 120);
    }
  }

  /* ==========================================================================
     2. PARENT DASHBOARD RENDERING (7-DAY SVG, 4-SKILLS, TOP 8 FORGOTTEN SRS)
     ========================================================================== */
  function getProfileDataSnapshot(profileId) {
    const bundle = typeof window.getAllProfilesBundle === 'function'
      ? window.getAllProfilesBundle()
      : null;

    if (!bundle) {
      const cur = typeof window.getActiveProfile === 'function'
        ? window.getActiveProfile()
        : { id: 'prof_default', name: 'Bé 1', avatar: '🦁', ageGroup: 'age_6_7' };
      return {
        profiles: [cur],
        profile: cur,
        progress: {
          stars: typeof state !== 'undefined' ? state.stars : 0,
          learnedIds: typeof state !== 'undefined' ? Array.from(state.learnedIds || []) : [],
          tracedLetters: typeof state !== 'undefined' ? Array.from(state.tracedLetters || []) : [],
          spokenIds: typeof state !== 'undefined' ? Array.from(state.spokenIds || []) : [],
          writingCompleted: typeof state !== 'undefined' ? Array.from(state.writingCompleted || []) : [],
          completedEpisodes: typeof state !== 'undefined' ? Array.from(state.completedEpisodes || []) : [],
          completedBooks: typeof state !== 'undefined' ? Array.from(state.completedBooks || []) : [],
          completedTalkMissions: typeof state !== 'undefined' ? Array.from(state.completedTalkMissions || []) : [],
          journey: typeof state !== 'undefined' ? state.journey : { completedSteps: {}, completedUnits: [] },
          srs: typeof state !== 'undefined' ? state.srs : { cards: {}, stats: {} },
          quest: typeof state !== 'undefined' ? state.quest : { days: [] },
          activityLog: typeof state !== 'undefined' ? state.activityLog || {} : {},
          speechStats: typeof state !== 'undefined' ? state.speechStats || { totalAttempts: 0, totalScore: 0, weakWords: {} } : { totalAttempts: 0, totalScore: 0, weakWords: {} },
          bedtimeStats: typeof state !== 'undefined' ? state.bedtimeStats || { pagesListened: 0, vocabListened: 0 } : { pagesListened: 0, vocabListened: 0 }
        }
      };
    }

    const chosen = bundle.profiles.find(p => p.id === profileId)
      || bundle.profiles.find(p => p.id === bundle.activeId)
      || bundle.profiles[0];
    const pData = (bundle.progressById && bundle.progressById[chosen.id]) || {};
    return {
      profiles: bundle.profiles,
      profile: chosen,
      progress: pData
    };
  }

  function getLast7DaysSeries(progress) {
    const log = (progress && progress.activityLog && typeof progress.activityLog === 'object')
      ? progress.activityLog
      : {};
    const questDays = new Set(Array.isArray(progress?.quest?.days) ? progress.quest.days : []);
    const dayLabels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const series = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${ d.getFullYear() }-${ String(d.getMonth() + 1).padStart(2, '0') }-${ String(d.getDate()).padStart(2, '0') }`;
      const entry = log[key];
      const stars = entry && typeof entry.stars === 'number' ? entry.stars : 0;
      const actions = entry && typeof entry.actions === 'number' ? entry.actions : 0;
      const questBonus = questDays.has(key) ? 1 : 0;
      const score = stars > 0 ? stars : (actions > 0 ? actions : (questBonus ? 5 : 0));
      series.push({
        key,
        shortDay: i === 0 ? 'Nay' : dayLabels[d.getDay()],
        stars,
        actions,
        hasQuest: questBonus > 0,
        score
      });
    }
    return series;
  }

  function render7DayChartSVG(series) {
    const maxVal = Math.max(10, ...series.map(s => s.score));
    const width = 420;
    const height = 160;
    const padTop = 24;
    const padBottom = 30;
    const chartH = height - padTop - padBottom;
    const colW = width / series.length;

    const bars = series.map((s, idx) => {
      const barW = 30;
      const x = Math.round(idx * colW + (colW - barW) / 2);
      const h = s.score > 0 ? Math.max(10, Math.round((s.score / maxVal) * chartH)) : 4;
      const y = padTop + (chartH - h);
      const fill = s.score > 0
        ? (idx === series.length - 1 ? '#FF7A00' : '#38BDF8')
        : '#E2E8F0';
      const valLabel = s.stars > 0
        ? `${ s.stars }⭐`
        : (s.score > 0 ? `${ s.score }` : '0');
      return `
        <g>
          <rect x="${ x }" y="${ y }" width="${ barW }" height="${ h }" rx="8" fill="${ fill }"></rect>
          <text x="${ x + barW / 2 }" y="${ y - 6 }" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">${ valLabel }</text>
          <text x="${ x + barW / 2 }" y="${ height - 10 }" text-anchor="middle" font-size="12" font-weight="700" fill="${ idx === series.length - 1 ? '#C2410C' : '#64748B' }">${ s.shortDay }</text>
        </g>
      `;
    }).join('');

    return `
      <svg class="pd-svg-chart" viewBox="0 0 ${ width } ${ height }" role="img" aria-label="Biểu đồ hoạt động 7 ngày gần nhất">
        <line x1="12" y1="${ padTop + chartH }" x2="${ width - 12 }" y2="${ padTop + chartH }" stroke="#CBD5E1" stroke-width="2" />
        ${ bars }
      </svg>
    `;
  }

  function computeFourSkills(progress) {
    const episodes = Array.isArray(progress.completedEpisodes) ? progress.completedEpisodes.length : 0;
    const spoken = Array.isArray(progress.spokenIds) ? progress.spokenIds.length : 0;
    const talks = Array.isArray(progress.completedTalkMissions) ? progress.completedTalkMissions.length : 0;
    const books = Array.isArray(progress.completedBooks) ? progress.completedBooks.length : 0;
    const words = Array.isArray(progress.learnedIds) ? progress.learnedIds.length : 0;
    const traced = Array.isArray(progress.tracedLetters) ? progress.tracedLetters.length : 0;
    const writing = Array.isArray(progress.writingCompleted) ? progress.writingCompleted.length : 0;
    const bedtimePages = (progress.bedtimeStats && typeof progress.bedtimeStats.pagesListened === 'number') ? progress.bedtimeStats.pagesListened : 0;
    const bedtimeVocab = (progress.bedtimeStats && typeof progress.bedtimeStats.vocabListened === 'number') ? progress.bedtimeStats.vocabListened : 0;
    const speechAttempts = (progress.speechStats && typeof progress.speechStats.totalAttempts === 'number') ? progress.speechStats.totalAttempts : 0;
    const avgSpeech = speechAttempts > 0
      ? Math.round(((progress.speechStats.totalScore || 0) / speechAttempts))
      : 0;

    const stepsMap = (progress.journey && progress.journey.completedSteps) || {};
    let jListen = 0, jRead = 0, jSpeak = 0, jWrite = 0;
    Object.values(stepsMap).forEach(arr => {
      if (!Array.isArray(arr)) return;
      if (arr.includes('listen')) jListen++;
      if (arr.includes('read')) jRead++;
      if (arr.includes('speak')) jSpeak++;
      if (arr.includes('write')) jWrite++;
    });

    const skills = [
      {
        key: 'listen',
        icon: '🎧',
        label: 'Nghe',
        color: '#0EA5E9',
        raw: episodes * 4 + jListen * 3 + bedtimePages * 2 + Math.round(bedtimeVocab * 0.5),
        detail: `${ episodes } tập phim • ${ jListen } bước Nghe${ bedtimePages > 0 ? ` • ${ bedtimePages } trang nghe rảnh tay` : '' }`
      },
      {
        key: 'speak',
        icon: '🎙️',
        label: 'Nói',
        color: '#F97316',
        raw: spoken * 2 + talks * 5 + jSpeak * 3 + Math.round(speechAttempts * 1.5),
        detail: `${ spoken } thẻ Micro • ${ talks } bài hội thoại${ speechAttempts > 0 ? ` • TB phát âm ${ avgSpeech }%` : '' }`
      },
      {
        key: 'read',
        icon: '📖',
        label: 'Đọc',
        color: '#22C55E',
        raw: books * 5 + Math.round(words * 0.6) + jRead * 3,
        detail: `${ books } sách tranh • ${ words } từ đã thuộc`
      },
      {
        key: 'write',
        icon: '✍️',
        label: 'Viết',
        color: '#8B5CF6',
        raw: traced * 2 + writing * 4 + jWrite * 3,
        detail: `${ traced } chữ tập tô • ${ writing } bài viết`
      }
    ];

    const maxRaw = Math.max(12, ...skills.map(s => s.raw));
    skills.forEach(s => {
      s.pct = s.raw === 0 ? 4 : Math.min(100, Math.round((s.raw / maxRaw) * 100));
    });

    const totalRaw = skills.reduce((sum, s) => sum + s.raw, 0);
    let advice = '';
    if (totalRaw === 0) {
      advice = '🌱 Bé mới bắt đầu hành trình! Bố mẹ hãy cùng bé mở Chặng 1 trong Lộ trình để làm quen đủ cả 4 kỹ năng nhé.';
    } else {
      const sorted = [...skills].sort((a, b) => b.raw - a.raw);
      const strongest = sorted[0];
      const weakest = sorted[sorted.length - 1];
      if (strongest.raw === weakest.raw) {
        advice = '🌟 Tuyệt vời! Bé đang phát triển cực kỳ cân bằng cả 4 kỹ năng Nghe – Nói – Đọc – Viết.';
      } else {
        const hintMap = {
          listen: 'xem thêm 1 tập Phim Tương Tác hoặc bật Chế độ Nghe Rảnh Tay',
          speak: 'thử 1 bài Nhập vai cùng Leo hoặc đọc thử từ bằng Micro',
          read: 'đọc thêm 1 cuốn Truyện Tranh Sáng Đèn hoặc ôn 5 thẻ từ mới',
          write: 'tập tô chữ hoặc làm 1 bài Sắp Xếp Câu trong Xưởng Viết'
        };
        advice = `💡 Bé đang rất mạnh kỹ năng <strong>${ strongest.label }</strong> — tuần này bố mẹ khuyến khích bé tăng cường <strong>${ weakest.label }</strong> (${ hintMap[weakest.key] }) nhé!`;
      }
    }

    return { skills, advice };
  }

  function getTopForgottenWords(progress) {
    const cardsMap = (progress && progress.srs && progress.srs.cards) || {};
    const now = Date.now();
    const candidates = [];

    Object.entries(cardsMap).forEach(([cardId, rec]) => {
      if (!rec || typeof rec !== 'object') return;
      const lapses = typeof rec.lapses === 'number' ? rec.lapses : 0;
      const ease = typeof rec.ease === 'number' ? rec.ease : 2.5;
      const isStruggling = lapses > 0 || ease < 2.25 || ((rec.state === 'learning' || rec.state === 'relearning') && (rec.due || 0) <= now);
      if (!isStruggling) return;

      const vocabCard = typeof window.getVocabCardById === 'function' ? window.getVocabCardById(cardId) : null;
      if (!vocabCard) return;

      candidates.push({
        card: vocabCard,
        lapses,
        ease,
        due: rec.due || 0,
        state: rec.state || 'learning'
      });
    });

    candidates.sort((a, b) => {
      if (b.lapses !== a.lapses) return b.lapses - a.lapses;
      if (a.ease !== b.ease) return a.ease - b.ease;
      return a.due - b.due;
    });

    return candidates.slice(0, 8);
  }

  function renderParentDashboard() {
    const view = $('view-parent-dashboard');
    if (!view) return;

    const snap = getProfileDataSnapshot(selectedProfileId);
    selectedProfileId = snap.profile.id;
    const p = snap.progress || {};
    const prefs = loadParentPrefs();

    // 1. Child profile selector strip
    const profBar = $('pd-profile-selector');
    if (profBar) {
      profBar.innerHTML = snap.profiles.map(pr => `
        <button type="button"
                class="pd-prof-pill ${ pr.id === snap.profile.id ? 'active' : '' }"
                data-pd-prof="${ escapeHtml(pr.id) }">
          <span>${ escapeHtml(pr.avatar || '🦁') }</span>
          <span>${ escapeHtml(pr.name || 'Bé') }</span>
        </button>
      `).join('');

      profBar.querySelectorAll('[data-pd-prof]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedProfileId = btn.dataset.pdProf;
          if (typeof playSoundEffect === 'function') playSoundEffect('pop');
          renderParentDashboard();
        });
      });
    }

    // Quick summary numbers
    const summaryEl = $('pd-summary-strip');
    if (summaryEl) {
      const stars = typeof p.stars === 'number' ? p.stars : 0;
      const words = Array.isArray(p.learnedIds) ? p.learnedIds.length : 0;
      const units = Array.isArray(p.journey?.completedUnits) ? p.journey.completedUnits.length : 0;
      // Days in a row up to today; after a day off it starts again
      const sinceYesterday = getLast7DaysSeries(p).slice(-2).map(day => day.key);
      const streak = sinceYesterday.includes(p.srs?.stats?.lastStudyDate) ? p.srs.stats.streakDays : 0;
      summaryEl.innerHTML = `
        <div class="pd-stat-box"><span>⭐</span><strong>${ stars }</strong><small>Tổng sao</small></div>
        <div class="pd-stat-box"><span>📚</span><strong>${ words }</strong><small>Từ đã thuộc</small></div>
        <div class="pd-stat-box"><span>🗺️</span><strong>${ units }/50</strong><small>Chặng hoàn thành</small></div>
        <div class="pd-stat-box"><span>🔥</span><strong>${ streak }</strong><small>Ngày duy trì</small></div>
      `;
    }

    // 2A. 7-day SVG chart
    const chartBox = $('pd-7day-chart');
    if (chartBox) {
      const series = getLast7DaysSeries(p);
      const activeDays = series.filter(s => s.score > 0).length;
      const weekStars = series.reduce((sum, s) => sum + s.stars, 0);
      chartBox.innerHTML = `
        <div class="pd-chart-meta">
          <span>📅 Hoạt động <strong>${ activeDays }/7 ngày</strong> qua</span>
          <span>⭐ Kiếm được <strong>+${ weekStars } sao</strong> tuần này</span>
        </div>
        ${ render7DayChartSVG(series) }
      `;
    }

    // 2B. 4-Skill Balance Bars + Auto Recommendation
    const skillsBox = $('pd-4skills-box');
    if (skillsBox) {
      const { skills, advice } = computeFourSkills(p);
      skillsBox.innerHTML = `
        <div class="pd-skills-list">
          ${ skills.map(s => `
            <div class="pd-skill-row">
              <div class="pd-skill-head">
                <span><strong>${ s.icon } ${ s.label }</strong></span>
                <span class="pd-skill-detail">${ escapeHtml(s.detail) }</span>
              </div>
              <div class="pd-skill-track">
                <div class="pd-skill-fill" style="width:${ s.pct }%; background:${ s.color };"></div>
              </div>
            </div>
          `).join('') }
        </div>
        <div class="pd-advice-box">${ advice }</div>
      `;
    }

    // 3. Top 8 Forgotten Words from SRS
    const forgottenBox = $('pd-forgotten-list');
    if (forgottenBox) {
      const items = getTopForgottenWords(p);
      if (items.length === 0) {
        forgottenBox.innerHTML = `
          <div class="pd-empty-note">
            🎉 Hiện chưa có từ nào bé hay quên trong lịch ôn tập SRS của <strong>${ escapeHtml(snap.profile.name) }</strong>!
            Khi bé ôn thẻ trong mục <em>Ôn Tập Ghi Nhớ</em> và bấm "Chưa nhớ", các từ khó sẽ tự hiện ở đây để bố mẹ hỏi miệng cùng con ngoài đời.
          </div>
        `;
      } else {
        forgottenBox.innerHTML = items.map(it => `
          <div class="pd-word-item">
            <div class="pd-word-left">
              <span class="pd-word-emoji" aria-hidden="true">${ it.card.emoji || '📝' }</span>
              <div>
                <div class="pd-word-title">
                  <strong>${ escapeHtml(it.card.en) }</strong>
                  <span class="pd-word-ipa">${ escapeHtml(it.card.phonetic || '') }</span>
                  ${ it.lapses > 0 ? `<span class="pd-lapse-tag">Quên ${ it.lapses } lần</span>` : '<span class="pd-lapse-tag is-due">Cần ôn sớm</span>' }
                </div>
                <div class="pd-word-vi">${ escapeHtml(it.card.vi) } • <em>${ escapeHtml(it.card.topicTitleVi || '') }</em></div>
              </div>
            </div>
            <button type="button" class="btn-pd-speak" data-pd-speak="${ escapeHtml(it.card.en) }" title="Nghe phát âm mẫu">🔊</button>
          </div>
        `).join('');

        forgottenBox.querySelectorAll('[data-pd-speak]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (typeof speakEnglish === 'function') speakEnglish(btn.dataset.pdSpeak, 0.85);
          });
        });
      }
    }

    // 3B. Pronunciation Coach v2 accuracy & weak words
    const speechSumEl = $('pd-speech-summary');
    const speechListEl = $('pd-speech-weak-list');
    const ss = (p.speechStats && typeof p.speechStats === 'object') ? p.speechStats : {};
    const totalAttempts = typeof ss.totalAttempts === 'number' ? ss.totalAttempts : 0;
    const avgPct = totalAttempts > 0 ? Math.round((ss.totalScore || 0) / totalAttempts) : 0;
    if (speechSumEl) {
      speechSumEl.textContent = totalAttempts > 0
        ? `Tổng ${ totalAttempts } lượt đọc Micro • Điểm phát âm trung bình: ${ avgPct }%`
        : 'Chưa có lượt chấm phát âm nào — bấm Micro trên thẻ từ, truyện hoặc Phonics để bắt đầu!';
    }
    if (speechListEl) {
      const weakMap = (ss.weakWords && typeof ss.weakWords === 'object') ? ss.weakWords : {};
      const weakItems = Object.values(weakMap)
        .filter(it => it && it.word)
        .sort((a, b) => (a.lastScore || 0) - (b.lastScore || 0) || (b.attempts || 0) - (a.attempts || 0))
        .slice(0, 8);

      if (weakItems.length === 0) {
        speechListEl.innerHTML = totalAttempts > 0
          ? `<div class="pd-empty-note">🎉 Tuyệt vời! <strong>${ escapeHtml(snap.profile.name) }</strong> chưa có từ nào bị phát âm lệch dưới 80%.</div>`
          : `<div class="pd-empty-note">💡 Khi bé luyện nói bằng Micro và có từ đọc chưa rõ (&lt;80%), từ đó sẽ hiện ở đây kèm nút nghe mẫu 🔊 để bố mẹ rèn cùng con.</div>`;
      } else {
        speechListEl.innerHTML = weakItems.map(it => `
          <div class="pd-word-item">
            <div class="pd-word-left">
              <span class="pd-word-emoji" aria-hidden="true">🎙️</span>
              <div>
                <div class="pd-word-title">
                  <strong>${ escapeHtml(it.word) }</strong>
                  <span class="pd-lapse-tag">Gần nhất ${ Math.round(it.lastScore || 0) }%</span>
                </div>
                <div class="pd-word-vi">Luyện ${ it.attempts || 1 } lần • Cao nhất ${ Math.round(it.bestScore || 0) }%${ it.tip ? `<br>💡 ${ escapeHtml(it.tip) }` : '' }</div>
              </div>
            </div>
            <button type="button" class="btn-pd-speak" data-pd-speak-weak="${ escapeHtml(it.word) }" title="Nghe phát âm mẫu chậm">🔊</button>
          </div>
        `).join('');

        speechListEl.querySelectorAll('[data-pd-speak-weak]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (typeof speakEnglish === 'function') speakEnglish(btn.dataset.pdSpeakWeak, 0.78);
          });
        });
      }
    }

    // 4A. Eye-Break Screen-Time Guard controls
    renderTimerControls(prefs);

    // 4B. 4-digit PIN controls
    renderPinControls(prefs);
  }

  function renderTimerControls(prefs) {
    const pillsEl = $('pd-limit-pills');
    const statusEl = $('pd-timer-status');
    const limits = [
      { min: 0,  label: 'Tắt (Không giới hạn)' },
      { min: 10, label: '10 phút' },
      { min: 15, label: '15 phút' },
      { min: 20, label: '20 phút' },
      { min: 30, label: '30 phút' }
    ];

    if (pillsEl) {
      pillsEl.innerHTML = limits.map(opt => `
        <button type="button"
                class="filter-pill ${ prefs.dailyLimitMin === opt.min ? 'active' : '' }"
                data-pd-limit="${ opt.min }">
          ${ opt.label }
        </button>
      `).join('');

      pillsEl.querySelectorAll('[data-pd-limit]').forEach(btn => {
        btn.addEventListener('click', () => {
          const updated = loadParentPrefs();
          updated.dailyLimitMin = parseInt(btn.dataset.pdLimit, 10) || 0;
          eyeBreakShownToday = false;
          saveParentPrefs(updated);
          if (typeof playSoundEffect === 'function') playSoundEffect('pop');
          renderTimerControls(updated);
        });
      });
    }

    if (statusEl) {
      const usedMin = Math.floor(prefs.usedSeconds / 60);
      const totalAllowMin = prefs.dailyLimitMin + Math.floor(prefs.bonusSeconds / 60);
      if (prefs.dailyLimitMin === 0) {
        statusEl.textContent = `⏱️ Đã học hôm nay: ${ usedMin } phút (đang tắt giới hạn tự động).`;
      } else {
        const remain = Math.max(0, totalAllowMin - usedMin);
        statusEl.textContent = `⏱️ Đã học hôm nay: ${ usedMin } / ${ totalAllowMin } phút (còn khoảng ${ remain } phút trước giờ nghỉ mắt).`;
      }
    }
  }

  function renderPinControls(prefs) {
    const statusEl = $('pd-pin-status');
    const removeBtn = $('btn-pd-pin-remove');
    if (statusEl) {
      statusEl.textContent = prefs.pin
        ? '🔐 Đang BẬT khóa bằng mã PIN 4 số (nhấn "Quên PIN?" nếu cần mở bằng phép tính).'
        : '🔓 Đang dùng phép nhân ngẫu nhiên (chưa đặt mã PIN 4 số).';
    }
    if (removeBtn) {
      removeBtn.classList.toggle('hidden', !prefs.pin);
    }
    window.FocusMode?.renderParentCard(selectedProfileId, Boolean(prefs.pin)); // its lock is as strong as the gate
  }

  /* ==========================================================================
     3. EYE-BREAK BACKGROUND TIMER & MODAL (#eye-break-modal)
     ========================================================================== */
  function isEyeBreakLocked(prefs) {
    const p = prefs || loadParentPrefs();
    return p.dailyLimitMin > 0 && p.usedSeconds >= (p.dailyLimitMin * 60 + p.bonusSeconds);
  }

  function stopAllActiveMedia() {
    if (window.SpeechCoach && typeof window.SpeechCoach.stopAll === 'function') window.SpeechCoach.stopAll();
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    if (typeof window.stopBedtimePlayer === 'function') window.stopBedtimePlayer();
    if (typeof window.stopTalkCall === 'function') window.stopTalkCall();
    if (typeof window.stopBookReader === 'function') window.stopBookReader();
    if (typeof window.stopMiniGames === 'function') window.stopMiniGames();
    if (typeof window.stopStories === 'function') window.stopStories();
    if (typeof window.stopMilestonesExam === 'function') window.stopMilestonesExam();
    if (typeof window.stopScavenger === 'function') window.stopScavenger();
    if (typeof window.stopPhonics === 'function') window.stopPhonics();
    if (typeof window.stopBoardGames === 'function') window.stopBoardGames();
    if (typeof window.stopTracingDemo === 'function') window.stopTracingDemo();
  }

  function showEyeBreakModal() {
    const modal = $('eye-break-modal');
    if (!modal) return;
    if (!modal.classList.contains('hidden')) return;
    eyeBreakShownToday = true;

    stopAllActiveMedia();

    const prefs = loadParentPrefs();
    const usedMin = Math.max(1, Math.round(prefs.usedSeconds / 60));
    const titleEl = $('eye-break-title');
    if (titleEl) titleEl.textContent = '🌙 Đến giờ nghỉ mắt rồi!';
    const msgEl = $('eye-break-message');
    if (msgEl) {
      msgEl.textContent = `Hôm nay bé đã chăm chỉ học tiếng Anh ${ usedMin } phút rồi! Hãy đứng dậy vươn vai, uống một ngụm nước và cho đôi mắt nghỉ ngơi nhé!`;
    }
    const restBtn = $('btn-eye-break-rest');
    if (restBtn) restBtn.classList.remove('hidden');
    modal.classList.remove('hidden');
  }

  function hideEyeBreakModal() {
    const modal = $('eye-break-modal');
    if (modal) modal.classList.add('hidden');
  }

  function checkEyeBreakNow() {
    const prefs = loadParentPrefs();
    if (isEyeBreakLocked(prefs)) {
      const dashActive = $('view-parent-dashboard')?.classList.contains('active');
      if (!dashActive) {
        showEyeBreakModal();
      }
      return true;
    }
    eyeBreakShownToday = false;
    hideEyeBreakModal();
    return false;
  }

  function startEyeBreakTicker() {
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const dashActive = $('view-parent-dashboard')?.classList.contains('active');
      const eyeOpen = !$('eye-break-modal')?.classList.contains('hidden');
      const gateOpen = !$('parent-gate-modal')?.classList.contains('hidden');
      if (dashActive || eyeOpen || gateOpen) return;

      const prefs = loadParentPrefs();
      prefs.usedSeconds += Math.round(TICK_INTERVAL_MS / 1000);
      saveParentPrefs(prefs);
      checkEyeBreakNow();
    }, TICK_INTERVAL_MS);
  }

  function openParentDashboardDirect() {
    const active = typeof window.getActiveProfile === 'function' ? window.getActiveProfile() : null;
    selectedProfileId = active ? active.id : null;
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    if (typeof openView === 'function') openView('view-parent-dashboard');
    renderParentDashboard();
  }

  function bindEvents() {
    // Header button -> opens Parent Gate -> opens Dashboard
    $('btn-parent-modal')?.addEventListener('click', () => {
      openParentGate(openParentDashboardDirect, {
        title: '👨‍👩‍👧 Góc Phụ Huynh',
        subtitle: 'Xác nhận người lớn để xem báo cáo học tập, từ bé hay quên & hẹn giờ bảo vệ mắt.'
      });
    });

    $('btn-parent-back')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof openView === 'function') openView('view-home');
      checkEyeBreakNow();
    });

    // Gate keypad & controls
    $('btn-close-parent-gate')?.addEventListener('click', closeParentGate);
    $('parent-gate-keypad')?.querySelectorAll('[data-gate-key]').forEach(btn => {
      btn.addEventListener('click', () => handleGateKey(btn.dataset.gateKey));
    });

    $('btn-parent-gate-forgot')?.addEventListener('click', () => {
      gateState.mode = 'forgot';
      gateState.forgotStep = 1;
      gateState.input = '';
      rollMultiplication();
      renderGateUI('Hãy giải đúng 2 phép tính liên tiếp để gỡ mã PIN cũ.');
    });

    // Keyboard input while parent gate modal is open
    window.addEventListener('keydown', e => {
      const modal = $('parent-gate-modal');
      if (!modal || modal.classList.contains('hidden')) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleGateKey(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleGateKey('clear');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleGateKey('ok');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeParentGate();
      }
    });

    // Dashboard PIN save / remove
    $('btn-pd-pin-save')?.addEventListener('click', () => {
      const inp = $('pd-pin-input');
      const feedback = $('pd-pin-feedback');
      const val = (inp ? inp.value : '').trim();
      if (!/^\d{4}$/.test(val)) {
        if (typeof playSoundEffect === 'function') playSoundEffect('wrong');
        if (feedback) {
          feedback.textContent = '⚠️ Mã PIN phải gồm đúng 4 chữ số (0–9).';
          feedback.classList.remove('hidden', 'is-ok');
        }
        return;
      }
      const prefs = loadParentPrefs();
      prefs.pin = val;
      saveParentPrefs(prefs);
      if (inp) inp.value = '';
      if (typeof playSoundEffect === 'function') playSoundEffect('star');
      if (feedback) {
        feedback.textContent = '✅ Đã lưu mã PIN 4 số thành công!';
        feedback.classList.remove('hidden');
        feedback.classList.add('is-ok');
      }
      renderPinControls(prefs);
    });

    $('btn-pd-pin-remove')?.addEventListener('click', () => {
      const prefs = loadParentPrefs();
      prefs.pin = null;
      saveParentPrefs(prefs);
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      const feedback = $('pd-pin-feedback');
      if (feedback) {
        feedback.textContent = '🔓 Đã tắt mã PIN. Góc Phụ Huynh sẽ quay lại dùng phép nhân ngẫu nhiên.';
        feedback.classList.remove('hidden');
        feedback.classList.add('is-ok');
      }
      renderPinControls(prefs);
    });

    // Reset today's screen-time counter
    $('btn-pd-timer-reset')?.addEventListener('click', () => {
      const prefs = loadParentPrefs();
      prefs.usedSeconds = 0;
      prefs.bonusSeconds = 0;
      eyeBreakShownToday = false;
      saveParentPrefs(prefs);
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      renderTimerControls(prefs);
    });

    // Eye-break modal actions
    $('btn-eye-break-unlock')?.addEventListener('click', () => {
      openParentGate(() => {
        const prefs = loadParentPrefs();
        prefs.bonusSeconds += 600; // +10 minutes
        eyeBreakShownToday = false;
        saveParentPrefs(prefs);
        hideEyeBreakModal();
      }, {
        title: '🔓 Mở Thêm +10 Phút Học',
        subtitle: 'Xác nhận Phụ huynh để gia hạn thêm 10 phút học hôm nay cho bé.'
      });
    });

    $('btn-eye-break-rest')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('star');
      if (typeof openView === 'function') openView('view-home');
      stopAllActiveMedia();
      const titleEl = $('eye-break-title');
      if (titleEl) titleEl.textContent = '😴 Chúc bé nghỉ mắt thật khỏe!';
      const msgEl = $('eye-break-message');
      if (msgEl) {
        msgEl.textContent = 'Sư tử Leo cũng đang nhắm mắt nghỉ ngơi đây! Bé hãy rời màn hình uống nước, nhìn ra xa và vận động nhẹ nhé. Hẹn gặp lại bé sau!';
      }
      const restBtn = $('btn-eye-break-rest');
      if (restBtn) restBtn.classList.add('hidden');
    });

    $('btn-eye-break-dashboard')?.addEventListener('click', () => {
      openParentGate(() => {
        hideEyeBreakModal();
        openParentDashboardDirect();
      }, {
        title: '👨‍👩‍👧 Góc Phụ Huynh',
        subtitle: 'Xác nhận người lớn để điều chỉnh thời gian học hôm nay.'
      });
    });

    startEyeBreakTicker();
    checkEyeBreakNow();
  }

  function requireParentGate(onSuccess, opts = {}) {
    if (typeof onSuccess !== 'function') return;
    openParentGate(onSuccess, opts);
  }

  window.openParentGate = openParentGate;
  window.requireParentGate = requireParentGate;
  window.isEyeBreakModalOpen = () => {
    const m = $('eye-break-modal');
    return Boolean(m && !m.classList.contains('hidden'));
  };
  window.refreshParentDashboardUI = function () {
    const view = $('view-parent-dashboard');
    if (view && view.classList.contains('active')) renderParentDashboard();
  };
  window.checkParentEyeBreak = checkEyeBreakNow;

  document.addEventListener('DOMContentLoaded', bindEvents);
})();
