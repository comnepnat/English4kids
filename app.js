/**
 * English4Kids - Core Flashcards, Montessori 3-Period Lesson & Interactive Audio Learning Engine
 * Vocabulary data (50 Topics x 50 Words = 2,500 Words) is loaded from vocab-data.js (TOPICS_DATA).
 */
const LESSON_SIZE = 10;

/* ==========================================================================
   App State & LocalStorage Persistence
   ========================================================================== */
const STORAGE_KEY = 'english4kids_v1_progress';

const CEFR_LEVELS = [
  { id: 'Pre-A1', icon: '🌱', name: 'Pre-A1', subtitle: 'Khởi đầu (4–6 tuổi)', color: '#22C55E', bg: '#DCFCE7', desc: '500 từ vựng gần gũi, giác quan & thực hành cuộc sống Montessori.' },
  { id: 'A1', icon: '🌿', name: 'A1', subtitle: 'Sơ cấp (Starters)', color: '#0EA5E9', bg: '#E0F2FE', desc: '500 từ giao tiếp hàng ngày, thực vật học, thủ công, thể thao & âm nhạc.' },
  { id: 'A2', icon: '🌳', name: 'A2', subtitle: 'Cơ bản (Movers/Flyers)', color: '#F59E0B', bg: '#FEF3C7', desc: '500 từ mô tả, địa lý châu lục, toán hình học, nghề nghiệp & vũ trụ.' },
  { id: 'B1', icon: '🚀', name: 'B1', subtitle: 'Trung cấp (PET)', color: '#3B82F6', bg: '#DBEAFE', desc: '500 từ sinh thái học, phát minh kỹ thuật, khoa học, sức khỏe & lịch sử.' },
  { id: 'B2', icon: '🏆', name: 'B2', subtitle: 'Trung cao cấp (FCE)', color: '#8B5CF6', bg: '#EDE9FE', desc: '500 từ tư duy phản biện, văn học hùng biện, lãnh đạo toàn cầu & học thuật.' }
];

let _cachedAllCards = null;
let _cachedCardMap = null;

window.getAllVocabCards = function () {
  if (!_cachedAllCards) {
    _cachedAllCards = [];
    _cachedCardMap = new Map();
    TOPICS_DATA.forEach(t => {
      t.cards.forEach(c => {
        const enriched = { ...c, topicId: t.id, topicTitleVi: t.titleVi, topicIcon: t.icon, level: t.level };
        _cachedAllCards.push(enriched);
        _cachedCardMap.set(c.id, enriched);
      });
    });
  }
  return _cachedAllCards;
};

let _cachedLowerWordMap = null;

function mapCapturedWordToCard(w) {
  if (!w || !w.id || !w.wordEn) return null;
  return {
    id: w.id,
    en: w.wordEn,
    vi: w.wordVi || '',
    phonetic: w.ipa || '',
    emoji: w.emoji || '📸',
    exampleEn: w.exampleEn || '',
    exampleVi: w.exampleVi || '',
    topicId: 'scavenger_captured',
    topicTitleVi: 'Từ Quanh Nhà Của Bé',
    topicIcon: '📸',
    level: 'Custom'
  };
}

window.getCapturedVocabCards = function () {
  const list = (typeof state !== 'undefined' && state.scavenger && Array.isArray(state.scavenger.capturedWords))
    ? state.scavenger.capturedWords
    : [];
  return list.map(mapCapturedWordToCard).filter(Boolean);
};

window.findVocabCardByEnglish = function (word) {
  const raw = String(word || '').toLowerCase().trim().replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (!raw) return null;
  if (!_cachedLowerWordMap) {
    _cachedLowerWordMap = new Map();
    window.getAllVocabCards().forEach(c => {
      const key = String(c.en || '').toLowerCase().trim();
      if (key && !_cachedLowerWordMap.has(key)) _cachedLowerWordMap.set(key, c);
    });
  }
  const exact = _cachedLowerWordMap.get(raw);
  if (exact) return exact;
  if (raw.length > 4 && raw.endsWith('es')) {
    const m = _cachedLowerWordMap.get(raw.slice(0, -2));
    if (m) return m;
  }
  if (raw.length > 3 && raw.endsWith('s')) {
    const m = _cachedLowerWordMap.get(raw.slice(0, -1));
    if (m) return m;
  }
  if (raw.length > 4 && raw.endsWith('ed')) {
    const m = _cachedLowerWordMap.get(raw.slice(0, -2)) || _cachedLowerWordMap.get(raw.slice(0, -1));
    if (m) return m;
  }
  if (raw.length > 5 && raw.endsWith('ing')) {
    const m = _cachedLowerWordMap.get(raw.slice(0, -3)) || _cachedLowerWordMap.get(`${ raw.slice(0, -3) }e`);
    if (m) return m;
  }
  return null;
};

window.getVocabCardById = function (cardId) {
  if (!_cachedCardMap) window.getAllVocabCards();
  const hit = _cachedCardMap.get(cardId);
  if (hit) return hit;
  if (typeof cardId === 'string' && cardId.startsWith('cap_') && typeof state !== 'undefined' && state.scavenger && Array.isArray(state.scavenger.capturedWords)) {
    const found = state.scavenger.capturedWords.find(w => w && w.id === cardId);
    return found ? mapCapturedWordToCard(found) : null;
  }
  return null;
};

window.getCardVisualKey = function (card) {
  if (!card) return '';
  if (card.colorHex) return `color:${ card.colorHex }`;
  if (typeof card.numberVal === 'number') return `num:${ card.numberVal }`;
  return `emoji:${ card.emoji || card.id }`;
};

const state = {
  stars: 0,
  learnedIds: new Set(),
  learnedLetters: new Set(),
  tracedLetters: new Set(),
  spokenIds: new Set(),
  writingCompleted: new Set(),
  completedEpisodes: new Set(),
  completedBooks: new Set(),
  completedTalkMissions: new Set(),
  journey: {
    completedSteps: {},
    completedUnits: [],
    activeLevel: null,
    selectedUnitId: null,
    current: null
  },
  lastActivity: null,
  activeCefrFilter: 'age',
  soundEnabled: true,
  srs: {
    cards: {},
    stats: {
      todayDate: '',
      reviewedToday: 0,
      newToday: 0,
      streakDays: 0,
      lastStudyDate: null,
      totalReviews: 0,
      dailyNewLimit: 20
    }
  },
  milestones: {
    results: {},
    placement: null
  },
  // Leo's daily quest: days completed (garden flowers) and stickers already celebrated
  quest: {
    days: [],
    stickersSeen: []
  },
  // Leo's Treehouse & Star Shop (spendable = Math.max(0, stars - starsSpent))
  treehouse: {
    starsSpent: 0,
    ownedItems: [],
    activeMascot: 'leo',
    equippedAccessory: null,
    placedDecor: [],
    placedPets: []
  },
  // Daily 30-day rolling activity log for Parent Dashboard 7-day chart: { "YYYY-MM-DD": { actions, stars } }
  activityLog: {},
  // Real-World Scavenger Hunt & Gemini Vision discovered words
  scavenger: {
    completedOffline: [],
    capturedWords: []
  },
  // Pronunciation Coach v2 accuracy & weak words for Parent Dashboard
  speechStats: {
    totalAttempts: 0,
    totalScore: 0,
    weakWords: {}
  },
  // Hands-Free Car & Bedtime Audio Player listening counters
  bedtimeStats: {
    pagesListened: 0,
    vocabListened: 0
  },
  // Word cards: the topic opened last and the card the child stopped at in each topic
  deck: { topicId: null, places: {} },
  currentTopicId: 'animals',
  currentCardIndex: 0,
  isFlipped: false,
  activeMode: 'learn', // 'learn' | 'montessori' | 'quiz'
  montessori: {
    triad: [],
    period: 1, // 1 = Naming ("This is..."), 2 = Recognition ("Show me..."), 3 = Recall ("What is this?")
    touchedSet: new Set(),
    stepIndex: 0
  },
  quiz: {
    pool: [],
    currentIndex: 0,
    streak: 0,
    currentAnswer: null,
    answered: false,
    missed: false // a wrong picture was tapped first
  }
};

let _lastLoggedStars = 0;
let _lastLoggedLearned = 0;

function getLocalTodayKey() {
  const d = new Date();
  return `${ d.getFullYear() }-${ String(d.getMonth() + 1).padStart(2, '0') }-${ String(d.getDate()).padStart(2, '0') }`;
}

function recordDailyActivityDelta(starsDelta = 0, actionsDelta = 0) {
  if (!state.activityLog || typeof state.activityLog !== 'object') {
    state.activityLog = {};
  }
  const key = getLocalTodayKey();
  const cur = state.activityLog[key] && typeof state.activityLog[key] === 'object'
    ? state.activityLog[key]
    : { actions: 0, stars: 0 };
  cur.stars = (cur.stars || 0) + Math.max(0, starsDelta);
  cur.actions = (cur.actions || 0) + Math.max(0, actionsDelta);
  state.activityLog[key] = cur;

  // Keep only the 30 most recent days to keep localStorage lightweight
  const keys = Object.keys(state.activityLog).sort();
  if (keys.length > 30) {
    keys.slice(0, keys.length - 30).forEach(oldKey => delete state.activityLog[oldKey]);
  }
}

function getProgressStorageKey() {
  return typeof window.getActiveProgressKey === 'function'
    ? window.getActiveProgressKey()
    : STORAGE_KEY;
}

function resetStateInMemory() {
  const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
  state.stars = 0;
  state.learnedIds = new Set();
  state.learnedLetters = new Set();
  state.tracedLetters = new Set();
  state.spokenIds = new Set();
  state.writingCompleted = new Set();
  state.completedEpisodes = new Set();
  state.completedBooks = new Set();
  state.completedTalkMissions = new Set();
  state.journey = {
    completedSteps: {},
    completedUnits: [],
    activeLevel: null,
    selectedUnitId: null,
    current: null
  };
  state.lastActivity = null;
  state.activeCefrFilter = 'age';
  state.soundEnabled = true;
  state.srs = {
    cards: {},
    stats: {
      todayDate: '',
      reviewedToday: 0,
      newToday: 0,
      streakDays: 0,
      lastStudyDate: null,
      totalReviews: 0,
      dailyNewLimit: ag ? ag.ankiNewLimit : 20
    }
  };
  state.milestones = { results: {}, placement: null };
  state.quest = { days: [], stickersSeen: [] };
  state.treehouse = {
    starsSpent: 0,
    ownedItems: [],
    activeMascot: 'leo',
    equippedAccessory: null,
    placedDecor: [],
    placedPets: []
  };
  state.activityLog = {};
  state.scavenger = { completedOffline: [], capturedWords: [] };
  state.speechStats = { totalAttempts: 0, totalScore: 0, weakWords: {} };
  state.bedtimeStats = { pagesListened: 0, vocabListened: 0 };
  state.deck = { topicId: null, places: {} };
  state.focus = null; // "lesson first, then play", see focus-mode.js
  _lastLoggedStars = 0;
  _lastLoggedLearned = 0;
}

function loadProgress() {
  resetStateInMemory();
  try {
    const raw = localStorage.getItem(getProgressStorageKey());
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (typeof parsed.stars === 'number') state.stars = parsed.stars;
    if (Array.isArray(parsed.learnedIds)) {
      state.learnedIds = new Set(parsed.learnedIds);
    }
    if (Array.isArray(parsed.learnedLetters)) {
      state.learnedLetters = new Set(parsed.learnedLetters);
    }
    if (Array.isArray(parsed.tracedLetters)) {
      state.tracedLetters = new Set(parsed.tracedLetters);
    }
    if (Array.isArray(parsed.spokenIds)) {
      state.spokenIds = new Set(parsed.spokenIds);
    }
    if (Array.isArray(parsed.writingCompleted)) {
      state.writingCompleted = new Set(parsed.writingCompleted);
    }
    if (Array.isArray(parsed.completedEpisodes)) {
      state.completedEpisodes = new Set(parsed.completedEpisodes);
    }
    if (Array.isArray(parsed.completedBooks)) {
      state.completedBooks = new Set(parsed.completedBooks);
    }
    if (Array.isArray(parsed.completedTalkMissions)) {
      state.completedTalkMissions = new Set(parsed.completedTalkMissions);
    }
    if (parsed.journey && typeof parsed.journey === 'object') {
      state.journey = {
        completedSteps: parsed.journey.completedSteps && typeof parsed.journey.completedSteps === 'object'
          ? parsed.journey.completedSteps
          : {},
        completedUnits: Array.isArray(parsed.journey.completedUnits) ? parsed.journey.completedUnits : [],
        activeLevel: parsed.journey.activeLevel || null,
        selectedUnitId: parsed.journey.selectedUnitId || null,
        current: parsed.journey.current || null
      };
    }
    if (parsed.lastActivity && typeof parsed.lastActivity === 'object') {
      state.lastActivity = parsed.lastActivity;
    }
    if (typeof parsed.soundEnabled === 'boolean') {
      state.soundEnabled = parsed.soundEnabled;
    }
    if (parsed.srs && typeof parsed.srs === 'object') {
      state.srs = {
        cards: parsed.srs.cards && typeof parsed.srs.cards === 'object' ? parsed.srs.cards : {},
        stats: { ...state.srs.stats, ...(parsed.srs.stats || {}) }
      };
    }
    if (parsed.milestones && typeof parsed.milestones === 'object') {
      state.milestones = {
        results: parsed.milestones.results && typeof parsed.milestones.results === 'object' ? parsed.milestones.results : {},
        placement: parsed.milestones.placement || null
      };
    }
    if (parsed.quest && typeof parsed.quest === 'object') {
      state.quest = {
        days: Array.isArray(parsed.quest.days) ? parsed.quest.days.filter(d => typeof d === 'string') : [],
        stickersSeen: Array.isArray(parsed.quest.stickersSeen) ? parsed.quest.stickersSeen.filter(d => typeof d === 'string') : []
      };
    }
    if (parsed.treehouse && typeof parsed.treehouse === 'object') {
      state.treehouse = {
        starsSpent: typeof parsed.treehouse.starsSpent === 'number' && parsed.treehouse.starsSpent >= 0 ? parsed.treehouse.starsSpent : 0,
        ownedItems: Array.isArray(parsed.treehouse.ownedItems) ? parsed.treehouse.ownedItems.filter(i => typeof i === 'string') : [],
        activeMascot: typeof parsed.treehouse.activeMascot === 'string' ? parsed.treehouse.activeMascot : 'leo',
        equippedAccessory: typeof parsed.treehouse.equippedAccessory === 'string' ? parsed.treehouse.equippedAccessory : null,
        placedDecor: Array.isArray(parsed.treehouse.placedDecor) ? parsed.treehouse.placedDecor.filter(i => typeof i === 'string') : [],
        placedPets: Array.isArray(parsed.treehouse.placedPets) ? parsed.treehouse.placedPets.filter(i => typeof i === 'string') : []
      };
    }
    if (parsed.activityLog && typeof parsed.activityLog === 'object') {
      const cleaned = {};
      Object.entries(parsed.activityLog).forEach(([k, v]) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === 'object') {
          cleaned[k] = {
            actions: typeof v.actions === 'number' && v.actions >= 0 ? v.actions : 0,
            stars: typeof v.stars === 'number' && v.stars >= 0 ? v.stars : 0
          };
        }
      });
      state.activityLog = cleaned;
    }
    if (parsed.scavenger && typeof parsed.scavenger === 'object') {
      state.scavenger = {
        completedOffline: Array.isArray(parsed.scavenger.completedOffline)
          ? parsed.scavenger.completedOffline.filter(i => typeof i === 'string')
          : [],
        capturedWords: Array.isArray(parsed.scavenger.capturedWords)
          ? parsed.scavenger.capturedWords.filter(w => w && typeof w === 'object' && typeof w.wordEn === 'string')
          : []
      };
    }
    if (parsed.speechStats && typeof parsed.speechStats === 'object') {
      state.speechStats = {
        totalAttempts: typeof parsed.speechStats.totalAttempts === 'number' && parsed.speechStats.totalAttempts >= 0 ? parsed.speechStats.totalAttempts : 0,
        totalScore: typeof parsed.speechStats.totalScore === 'number' && parsed.speechStats.totalScore >= 0 ? parsed.speechStats.totalScore : 0,
        weakWords: parsed.speechStats.weakWords && typeof parsed.speechStats.weakWords === 'object' ? parsed.speechStats.weakWords : {}
      };
    }
    if (parsed.bedtimeStats && typeof parsed.bedtimeStats === 'object') {
      state.bedtimeStats = {
        pagesListened: typeof parsed.bedtimeStats.pagesListened === 'number' && parsed.bedtimeStats.pagesListened >= 0 ? parsed.bedtimeStats.pagesListened : 0,
        vocabListened: typeof parsed.bedtimeStats.vocabListened === 'number' && parsed.bedtimeStats.vocabListened >= 0 ? parsed.bedtimeStats.vocabListened : 0
      };
    }
    if (parsed.deck && typeof parsed.deck === 'object') {
      state.deck = {
        topicId: typeof parsed.deck.topicId === 'string' ? parsed.deck.topicId : null,
        places: parsed.deck.places && typeof parsed.deck.places === 'object' ? parsed.deck.places : {}
      };
    }
    if (parsed.focus && typeof parsed.focus === 'object') state.focus = parsed.focus;
    _lastLoggedStars = state.stars;
    _lastLoggedLearned = state.learnedIds.size;
  } catch (err) {
    console.warn('Could not read saved progress:', err);
  }
}

function saveProgress() {
  try {
    const starsDelta = Math.max(0, state.stars - _lastLoggedStars);
    const learnedDelta = Math.max(0, state.learnedIds.size - _lastLoggedLearned);
    if (starsDelta > 0 || learnedDelta > 0) {
      recordDailyActivityDelta(starsDelta, Math.max(1, learnedDelta));
    }
    _lastLoggedStars = state.stars;
    _lastLoggedLearned = state.learnedIds.size;

    const payload = {
      stars: state.stars,
      learnedIds: Array.from(state.learnedIds),
      learnedLetters: Array.from(state.learnedLetters),
      tracedLetters: Array.from(state.tracedLetters),
      spokenIds: Array.from(state.spokenIds),
      writingCompleted: Array.from(state.writingCompleted),
      completedEpisodes: Array.from(state.completedEpisodes),
      completedBooks: Array.from(state.completedBooks),
      completedTalkMissions: Array.from(state.completedTalkMissions),
      journey: state.journey,
      lastActivity: state.lastActivity,
      soundEnabled: state.soundEnabled,
      srs: state.srs,
      milestones: state.milestones,
      quest: state.quest,
      treehouse: state.treehouse,
      activityLog: state.activityLog,
      scavenger: state.scavenger,
      speechStats: state.speechStats,
      bedtimeStats: state.bedtimeStats,
      deck: state.deck,
      focus: state.focus
    };
    localStorage.setItem(getProgressStorageKey(), JSON.stringify(payload));
  } catch (err) {
    console.warn('Could not save progress:', err);
  }
}

window.recordSpeechCoachAttempt = function (targetText, score, missedWords = [], tip = '') {
  if (!state.speechStats || typeof state.speechStats !== 'object') {
    state.speechStats = { totalAttempts: 0, totalScore: 0, weakWords: {} };
  }
  const ss = state.speechStats;
  if (!ss.weakWords || typeof ss.weakWords !== 'object') ss.weakWords = {};
  const clamped = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  ss.totalAttempts = (ss.totalAttempts || 0) + 1;
  ss.totalScore = (ss.totalScore || 0) + clamped;

  const cleanTarget = String(targetText || '').trim();
  const targetKey = cleanTarget.toLowerCase().replace(/[^a-z0-9'\s-]/g, '').trim();
  const now = Date.now();

  if (clamped >= 90) {
    if (targetKey && ss.weakWords[targetKey]) delete ss.weakWords[targetKey];
    if (cleanTarget.length <= 24 && targetKey) {
      Object.keys(ss.weakWords).forEach(k => {
        if (k === targetKey) delete ss.weakWords[k];
      });
    }
  } else if (clamped >= 85 && targetKey && ss.weakWords[targetKey]) {
    ss.weakWords[targetKey].bestScore = Math.max(ss.weakWords[targetKey].bestScore || 0, clamped);
    ss.weakWords[targetKey].lastScore = clamped;
    ss.weakWords[targetKey].updatedAt = now;
  } else if (clamped < 80) {
    const candidates = [];
    if (Array.isArray(missedWords) && missedWords.length > 0) {
      missedWords.forEach(w => {
        const cleaned = String(w || '').trim().replace(/^[^a-zA-Z]+|[^a-zA-Z'-]+$/g, '');
        if (cleaned.length >= 3 && candidates.length < 3) candidates.push(cleaned);
      });
    } else if (cleanTarget && cleanTarget.length <= 24) {
      candidates.push(cleanTarget);
    }
    candidates.forEach(word => {
      const k = word.toLowerCase();
      const prev = ss.weakWords[k];
      ss.weakWords[k] = {
        word,
        lastScore: clamped,
        bestScore: prev ? Math.max(prev.bestScore || 0, clamped) : clamped,
        attempts: (prev ? (prev.attempts || 0) : 0) + 1,
        tip: tip || (prev && prev.tip) || '', // how to make the sound that slipped
        updatedAt: now
      };
    });
  }

  // Cap weakWords at 30 entries (prune oldest)
  const keys = Object.keys(ss.weakWords);
  if (keys.length > 30) {
    keys
      .sort((a, b) => (ss.weakWords[a]?.updatedAt || 0) - (ss.weakWords[b]?.updatedAt || 0))
      .slice(0, keys.length - 30)
      .forEach(k => delete ss.weakWords[k]);
  }
  saveProgress();
};

window.recordBedtimeProgress = function (kind) {
  if (!state.bedtimeStats || typeof state.bedtimeStats !== 'object') {
    state.bedtimeStats = { pagesListened: 0, vocabListened: 0 };
  }
  if (kind === 'page') state.bedtimeStats.pagesListened = (state.bedtimeStats.pagesListened || 0) + 1;
  else if (kind === 'vocab') state.bedtimeStats.vocabListened = (state.bedtimeStats.vocabListened || 0) + 1;
  recordDailyActivityDelta(0, 1);
  saveProgress();
};

window.reloadActiveProfileState = function () {
  loadProgress();
  updateHeaderAndMissionUI();
  renderRecentActivityCard();
  renderTopicsGrid();
  if (typeof window.refreshPhonicsUI === 'function') window.refreshPhonicsUI();
  if (typeof window.refreshStoriesUI === 'function') window.refreshStoriesUI();
  if (typeof window.refreshBooksUI === 'function') window.refreshBooksUI();
  if (typeof window.refreshTalkUI === 'function') window.refreshTalkUI();
  if (typeof window.refreshWritingUI === 'function') window.refreshWritingUI();
  if (typeof window.refreshJourneyUI === 'function') window.refreshJourneyUI();
  if (typeof window.refreshSrsUI === 'function') window.refreshSrsUI();
  if (typeof window.refreshMilestonesUI === 'function') window.refreshMilestonesUI();
  if (typeof window.refreshQuestUI === 'function') window.refreshQuestUI();
  if (typeof window.refreshTreehouseUI === 'function') window.refreshTreehouseUI();
  if (typeof window.refreshParentDashboardUI === 'function') window.refreshParentDashboardUI();
  if (typeof window.refreshScavengerUI === 'function') window.refreshScavengerUI();
  if (typeof window.refreshLittleModeUI === 'function') window.refreshLittleModeUI();
  if (typeof window.refreshGamesUI === 'function') window.refreshGamesUI(true);
};

window.recordActivity = function (activity) {
  state.lastActivity = { ...activity, ts: Date.now() };
  recordDailyActivityDelta(0, 1);
  saveProgress();
  renderRecentActivityCard();
};

/* ==========================================================================
   Web Audio API Synthesized Sound Effects (No external MP3 required)
   ========================================================================== */
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSoundEffect(type) {
  if (!state.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (type === 'pop' || type === 'flip') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(type === 'pop' ? 520 : 380, now);
    osc.frequency.exponentialRampToValueAtTime(type === 'pop' ? 780 : 620, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'star' || type === 'correct') {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const startTime = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.18, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.23);
    });
  } else if (type === 'wrong') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.linearRampToValueAtTime(170, now + 0.22);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }
}

/* ==========================================================================
   Web Speech API - English Pronunciation (Normal, Slow & Spelling)
   ========================================================================== */
function speakEnglish(text, rate = 0.9) {
  if (!('speechSynthesis' in window)) {
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = rate;
  utterance.pitch = 1.1; // Friendly, clear pitch for children

  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find(v => v.lang === 'en-US' && /Google|Samantha|Natural|Zira|Aria/i.test(v.name)) ||
    voices.find(v => v.lang.startsWith('en-US')) ||
    voices.find(v => v.lang.startsWith('en'));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  const speakBtn = document.getElementById('btn-speak-normal');
  if (speakBtn) speakBtn.classList.add('speaking');

  utterance.onend = () => {
    if (speakBtn) speakBtn.classList.remove('speaking');
  };
  utterance.onerror = () => {
    if (speakBtn) speakBtn.classList.remove('speaking');
  };

  window.speechSynthesis.speak(utterance);
}

function spellWordOutLoud(word) {
  const letters = word
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .split('');
  // "L. I. O. N." makes engines say letter names (A = "ay", not the article "uh")
  const spelledSequence = `${ letters.join('. ') }. ${ word }!`;
  speakEnglish(spelledSequence, 0.85);
}

/* ==========================================================================
   UI Rendering: Header Stats & Home Topic Cards
   ========================================================================== */
function getCurrentCefrRank() {
  const count = state.learnedIds.size;
  const passedBoss = (lvl) =>
    state.milestones && state.milestones.results && state.milestones.results[`m_${ lvl }_boss`] && state.milestones.results[`m_${ lvl }_boss`].passed;
  if (passedBoss('B2') || count >= 1400) return '🏆 B2 (Trung cao cấp)';
  if (passedBoss('B1') || count >= 1000) return '🚀 B1 (Trung cấp)';
  if (passedBoss('A2') || count >= 600) return '🌳 A2 (Cơ bản)';
  if (passedBoss('A1') || count >= 250) return '🌿 A1 (Sơ cấp)';
  return '🌱 Pre-A1 (Khởi đầu)';
}

function updateHeaderAndMissionUI() {
  const totalStarsEl = document.getElementById('total-stars-count');
  const totalLearnedEl = document.getElementById('total-learned-count');
  const missionTextEl = document.getElementById('daily-mission-text');
  const missionBarEl = document.getElementById('daily-mission-bar');
  const soundIconEl = document.getElementById('sound-toggle-icon');

  const learnedCount = state.learnedIds.size;
  const totalWords = TOPICS_DATA.reduce((sum, t) => sum + t.cards.length, 0);
  totalStarsEl.textContent = state.stars;
  totalLearnedEl.textContent = learnedCount;

  const srsSum = typeof window.getSrsSummary === 'function' ? window.getSrsSummary() : null;
  const msSum = typeof window.getMilestonesSummary === 'function' ? window.getMilestonesSummary() : null;

  const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
  const dailyGoal = ag ? ag.dailyGoal : 10;
  const wordsToday = Math.min(dailyGoal, srsSum ? srsSum.wordsToday : 0);
  const percent = Math.round((wordsToday / dailyGoal) * 100);
  missionTextEl.textContent = `${ wordsToday } / ${ dailyGoal } từ hôm nay`;
  missionBarEl.style.width = `${ percent }%`;

  const wordsMetric = document.getElementById('metric-words-val');
  if (wordsMetric) wordsMetric.textContent = `${ learnedCount } / ${ totalWords.toLocaleString('vi-VN') }`;

  const ankiMetric = document.getElementById('metric-anki-val');
  if (ankiMetric && srsSum) {
    ankiMetric.textContent = srsSum.dueActionable > 0
      ? `${ srsSum.dueActionable } cần ôn`
      : `${ srsSum.newAvailable } thẻ mới`;
  }

  const msMetric = document.getElementById('metric-milestones-val');
  if (msMetric && msSum) {
    msMetric.textContent = `${ msSum.passedTotal } / ${ msSum.totalMilestones } mốc`;
  }

  const totalEpisodes = typeof window.getStoriesTotalCount === 'function' ? window.getStoriesTotalCount() : 24;
  const videosMetric = document.getElementById('metric-videos-val');
  if (videosMetric) videosMetric.textContent = `${ state.completedEpisodes.size }/${ totalEpisodes } • ${ state.learnedLetters.size }/26`;

  const hubSrsSub = document.getElementById('hub-srs-sub');
  if (hubSrsSub && srsSum) {
    hubSrsSub.textContent = `🔵 ${ srsSum.newAvailable } mới • 🟢 ${ srsSum.dueActionable } cần ôn`;
  }

  const hubMsSub = document.getElementById('hub-milestones-sub');
  if (hubMsSub && msSum) {
    hubMsSub.textContent = `16 Bài thi • Đạt ${ msSum.passedTotal }/${ msSum.totalMilestones } mốc`;
  }

  const cefrBadge = document.getElementById('current-cefr-badge');
  if (cefrBadge) cefrBadge.textContent = getCurrentCefrRank();

  soundIconEl.textContent = state.soundEnabled ? '🔊' : '🔇';
  renderCefrRoadmap();
  if (typeof window.refreshTreehouseUI === 'function') window.refreshTreehouseUI();
}

function renderRecentActivityCard() {
  const iconEl = document.getElementById('recent-icon');
  const titleEl = document.getElementById('home-heading');
  const subEl = document.getElementById('recent-subtitle');
  const btnEl = document.getElementById('btn-continue-recent');
  if (!iconEl || !titleEl || !subEl || !btnEl) return;

  const act = state.lastActivity;
  if (!act) {
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    const prof = typeof window.getActiveProfile === 'function' ? window.getActiveProfile() : null;
    const starter = (ag && TOPICS_DATA.find(t => t.id === ag.starterTopicId)) || TOPICS_DATA[0];
    const sIcon = starter.icon || '🦁';
    iconEl.innerHTML = topicIconHTML(starter.id, sIcon);
    titleEl.textContent = `${ starter.titleVi } (${ starter.level })`;
    subEl.textContent = prof && ag
      ? `Bài gợi ý cho ${ prof.name } (${ ag.label } • ${ ag.levels.join('–') })!`
      : 'Chạm nút bên dưới để bắt đầu hành trình 2.500 từ cùng Sư Tử Leo!';
    btnEl.textContent = '▶ Bắt đầu học ngay ➔';
    return;
  }

  const aIcon = act.icon || '⭐';
  iconEl.innerHTML = topicIconHTML(act.kind === 'vocab' ? act.topicId : '', aIcon);
  titleEl.textContent = act.title || 'Tiếp tục bài học';
  subEl.textContent = act.subtitle || 'Quay lại đúng nơi bé vừa học lúc trước!';
  btnEl.textContent = '▶ Tiếp tục học ngay ➔';
}

/** The drawn sign of a topic; without it the picture of its emoji. */
function topicIconHTML(topicId, emoji) {
  const sign = window.StoryLook?.topicIcon?.(topicId);
  if (sign) return sign;
  return typeof window.renderEmojiArt === 'function' ? window.renderEmojiArt(emoji, '', 'sm') : emoji;
}

function renderCefrRoadmap() {
  const grid = document.getElementById('cefr-path-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const msResults = (state.milestones && state.milestones.results) || {};
  const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
  const ageLevels = ag ? ag.levels : [];

  CEFR_LEVELS.forEach(lvl => {
    const levelTopics = TOPICS_DATA.filter(t => t.level === lvl.id);
    const totalInLevel = levelTopics.reduce((s, t) => s + t.cards.length, 0);
    const learnedInLevel = levelTopics.reduce(
      (s, t) => s + t.cards.filter(c => state.learnedIds.has(c.id)).length,
      0
    );
    const pct = totalInLevel > 0 ? Math.round((learnedInLevel / totalInLevel) * 100) : 0;
    const bossPassed = !!(msResults[`m_${ lvl.id }_boss`] && msResults[`m_${ lvl.id }_boss`].passed);
    const isRecommended = ageLevels.includes(lvl.id);

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `cefr-step-card ${ bossPassed ? 'is-boss-passed' : '' } ${ isRecommended ? 'is-age-fit' : '' }`;
    card.id = `cefr-card-${ lvl.id }`;
    card.style.setProperty('--cefr-color', lvl.color);
    card.style.setProperty('--cefr-bg', lvl.bg);

    card.innerHTML = `
      <div class="cefr-step-top">
        <span class="cefr-step-icon">${ bossPassed ? '👑' : lvl.icon }</span>
        <span class="cefr-step-code">${ lvl.name }</span>
        <span class="cefr-step-pct">${ pct }%</span>
      </div>
      <div class="cefr-step-sub">${ lvl.subtitle } ${ isRecommended ? '<span class="age-fit-dot">✨ Hợp tuổi</span>' : '' }</div>
      <div class="cefr-mini-track"><div class="cefr-mini-fill" style="width:${ pct }%"></div></div>
      <div class="cefr-step-meta">${ learnedInLevel }/${ totalInLevel } từ • ${ bossPassed ? 'Đã vượt mốc ✅' : `${ levelTopics.length } chủ đề` }</div>
    `;

    card.addEventListener('click', () => {
      playSoundEffect('pop');
      openVocabHub(lvl.id);
    });
    grid.appendChild(card);
  });
}

function openView(viewId) {
  if (window.FocusMode) viewId = window.FocusMode.gate(viewId);
  if (!viewId) return; // locked until today's lesson is done
  const prevViewEl = document.querySelector('.view-section.active');
  const prevViewId = prevViewEl ? prevViewEl.id : null;
  if (typeof stopFlashcardMic === 'function') stopFlashcardMic();
  if (window.SpeechCoach && typeof window.SpeechCoach.stopAll === 'function') window.SpeechCoach.stopAll();
  if (prevViewId && prevViewId !== viewId && typeof window.stopAllSpeech === 'function') {
    window.stopAllSpeech();
  }
  if (viewId !== 'view-bedtime-audio' && typeof window.stopBedtimePlayer === 'function') {
    window.stopBedtimePlayer();
  }
  if (viewId !== 'view-talk-studio' && typeof window.stopTalkCall === 'function') {
    window.stopTalkCall();
  }
  if (viewId !== 'view-boardgames' && typeof window.stopBoardGames === 'function') {
    window.stopBoardGames();
  }
  if (viewId !== 'view-book-reader' && typeof window.stopBookReader === 'function') {
    window.stopBookReader();
  }
  if (viewId !== 'view-games' && typeof window.stopMiniGames === 'function') {
    window.stopMiniGames();
  }
  if (viewId !== 'view-stories' && typeof window.stopStories === 'function') {
    window.stopStories();
  }
  if (viewId !== 'view-milestones' && typeof window.stopMilestonesExam === 'function') {
    window.stopMilestonesExam();
  }
  if (viewId !== 'view-scavenger' && typeof window.stopScavenger === 'function') {
    window.stopScavenger();
  }
  if (viewId !== 'view-phonics' && typeof window.stopPhonics === 'function') {
    window.stopPhonics();
  }
  window.WhyWrong?.dismiss?.();
  document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
  const target = document.getElementById(viewId);
  if (target) target.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (viewId === 'view-home') {
    renderRecentActivityCard();
    if (typeof window.refreshQuestUI === 'function') window.refreshQuestUI();
  }
  if (typeof window.notifyViewChangedForJourney === 'function') window.notifyViewChangedForJourney(viewId, prevViewId);
  window.StoryLook?.sync();
}

function openVocabHub(cefrLevel = null) {
  if (cefrLevel) {
    state.activeCefrFilter = cefrLevel;
  }
  document.querySelectorAll('#cefr-filter-bar [data-cefr]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cefr === state.activeCefrFilter);
  });
  renderTopicsGrid();
  openView('view-vocab-hub');
}

function renderTopicsGrid() {
  const grid = document.getElementById('topics-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
  let filtered = TOPICS_DATA;
  if (state.activeCefrFilter === 'age' && ag) {
    filtered = TOPICS_DATA.filter(t => ag.levels.includes(t.level));
  } else if (state.activeCefrFilter !== 'all') {
    filtered = TOPICS_DATA.filter(t => t.level === state.activeCefrFilter);
  }

  filtered.forEach(topic => {
    const learnedInTopic = topic.cards.filter(c => state.learnedIds.has(c.id)).length;
    const totalInTopic = topic.cards.length;

    const cardBtn = document.createElement('button');
    cardBtn.type = 'button';
    cardBtn.className = 'topic-card';
    cardBtn.id = `topic-card-${ topic.id }`;
    cardBtn.style.setProperty('--topic-accent', topic.theme.accent);
    cardBtn.style.setProperty('--topic-border', topic.theme.border);
    cardBtn.style.setProperty('--topic-shadow', topic.theme.shadow);
    cardBtn.style.setProperty('--topic-bg-soft', topic.theme.bgSoft);

    cardBtn.innerHTML = `
      <div>
        <div class="topic-card-top">
          <div class="topic-icon-bubble" aria-hidden="true">${ topicIconHTML(topic.id, topic.icon) }</div>
          <div class="topic-info">
            <div class="topic-title-row">
              <h3>${ topic.titleVi }</h3>
              <span class="topic-cefr-tag cefr-${ (topic.level || 'A1').toLowerCase() }">${ topic.level || 'A1' }</span>
            </div>
            <span class="topic-en-subtitle">${ topic.titleEn }</span>
          </div>
        </div>
        <p class="topic-desc">${ topic.description }</p>
      </div>
      <div class="topic-card-footer">
        <span class="topic-progress-badge">
          ⭐ <strong>${ learnedInTopic }/${ totalInTopic }</strong>
        </span>
        <span class="topic-play-cta">Học ngay ➔</span>
      </div>
    `;

    cardBtn.addEventListener('click', () => {
      playSoundEffect('pop');
      openTopicDeck(topic.id, 'learn');
    });

    grid.appendChild(cardBtn);
  });
}

/* ==========================================================================
   UI Rendering: Flashcard Deck View
   ========================================================================== */
function getCurrentTopic() {
  return TOPICS_DATA.find(t => t.id === state.currentTopicId) || TOPICS_DATA[0];
}

function renderDeckPatternBanner(topic) {
  const banner = document.getElementById('deck-pattern-banner');
  if (!banner || !topic) return;
  const pat = typeof window.getTopicSentencePattern === 'function'
    ? window.getTopicSentencePattern(topic.id)
    : null;
  if (!pat) {
    banner.classList.add('hidden');
    return;
  }
  banner.classList.remove('hidden');
  banner.innerHTML = `
    <div class="dpb-main">
      <span class="dpb-tag">💬 Mẫu câu giao tiếp chủ đề:</span>
      <strong class="dpb-formula">${ pat.formula }</strong>
      <span class="dpb-example"><em>“${ pat.en }”</em> — ${ pat.vi }</span>
    </div>
    <div class="dpb-actions">
      <button type="button" class="btn-dpb-speak" id="btn-dpb-speak-pattern">🔊 Nghe mẫu</button>
      <button type="button" class="btn-dpb-write" id="btn-dpb-open-writing">✍️ Luyện viết câu ➔</button>
    </div>
  `;
  document.getElementById('btn-dpb-speak-pattern')?.addEventListener('click', () => {
    speakEnglish(pat.en, 0.88);
  });
  document.getElementById('btn-dpb-open-writing')?.addEventListener('click', () => {
    playSoundEffect('pop');
    if (typeof window.openWritingStudio === 'function') {
      window.openWritingStudio({ topicId: topic.id });
    }
  });
}

/** The card the child stopped at in this topic, or its first card. */
function lastCardIn(topicId) {
  const topic = TOPICS_DATA.find(t => t.id === topicId);
  const index = state.deck.places[topicId];
  return topic && topic.cards[index] ? index : 0;
}

function describePlace(topic, index) {
  return `Thẻ từ vựng • Bài ${ Math.floor(index / LESSON_SIZE) + 1 } (Từ ${ index + 1 }/${ topic.cards.length })`;
}

/** Called for every card shown, so that the child finds it again next time. */
function rememberPlace(topic, index) {
  if (state.deck.topicId === topic.id && state.deck.places[topic.id] === index) return;
  state.deck.topicId = topic.id;
  state.deck.places[topic.id] = index;
  const act = state.lastActivity;
  if (act && act.kind === 'vocab' && act.topicId === topic.id) {
    act.cardIndex = index;
    act.subtitle = describePlace(topic, index);
  }
  saveProgress();
}

/** The topics one after the other; little kids stay among the easiest ones. */
function topicPath() {
  const isLittle = typeof window.isLittleKidsMode === 'function' && window.isLittleKidsMode();
  return isLittle ? TOPICS_DATA.filter(t => t.level === 'Pre-A1') : TOPICS_DATA;
}

/** The big play button of little kids: on with the cards of the last topic. */
function continueCards() {
  const topics = topicPath();
  playSoundEffect('pop');
  openTopicDeck((topics.find(t => t.id === state.deck.topicId) || topics[0]).id);
}

function openTopicDeck(topicId, initialMode = 'learn', startIndex = lastCardIn(topicId)) {
  state.currentTopicId = topicId;
  state.currentCardIndex = startIndex;
  state.isFlipped = false;

  openView('view-flashcard');

  const topic = getCurrentTopic();
  window.CardVoice?.load(topic.id); // the recorded sentences are ready before the first tap
  document.getElementById('current-topic-icon').innerHTML = topicIconHTML(topic.id, topic.icon);
  document.getElementById('current-topic-title').textContent = `${ topic.titleVi } [${ topic.level || 'A1' }]`;
  renderDeckPatternBanner(topic);

  window.recordActivity({
    kind: 'vocab',
    topicId: topic.id,
    cardIndex: startIndex,
    icon: topic.icon,
    title: `${ topic.titleVi } (${ topic.level || 'A1' })`,
    subtitle: describePlace(topic, startIndex)
  });

  const flashcard3d = document.getElementById('flashcard-3d');
  flashcard3d.style.setProperty('--card-accent-border', topic.theme.border);
  flashcard3d.style.setProperty('--card-accent-shadow', topic.theme.shadow);

  switchMode(initialMode);
}

/**
 * Draws now, or as soon as the pictures of these cards have been downloaded. When the child has moved on
 * in the meantime, only the last request is drawn.
 */
let cardArtTurn = 0;
function withCardArt(cards, draw) {
  const turn = ++cardArtTurn;
  const deck = document.getElementById('view-flashcard');
  const wait = window.StoryLook?.fetchArt?.(cards);
  deck?.classList.toggle('is-waiting-art', !!wait);
  if (!wait) {
    draw();
    return;
  }
  window.StoryLook.sync();
  wait.then(() => {
    if (turn !== cardArtTurn) return;
    deck.classList.remove('is-waiting-art');
    if (deck.classList.contains('active')) draw();
  });
}

function switchMode(mode) {
  state.activeMode = mode;
  window.StoryLook?.sync();
  const tabLearn = document.getElementById('tab-mode-learn');
  const tabMontessori = document.getElementById('tab-mode-montessori');
  const tabQuiz = document.getElementById('tab-mode-quiz');
  const subviewLearn = document.getElementById('subview-learn');
  const subviewMontessori = document.getElementById('subview-montessori');
  const subviewQuiz = document.getElementById('subview-quiz');
  const dotsBar = document.getElementById('card-dots-bar');
  const lessonBar = document.getElementById('lesson-sets-bar');

  [tabLearn, tabMontessori, tabQuiz].forEach(t => {
    if (!t) return;
    t.classList.remove('active');
    t.setAttribute('aria-selected', 'false');
  });

  if (mode === 'learn') {
    tabLearn.classList.add('active');
    tabLearn.setAttribute('aria-selected', 'true');

    subviewLearn.classList.remove('hidden');
    if (subviewMontessori) subviewMontessori.classList.add('hidden');
    subviewQuiz.classList.add('hidden');
    dotsBar.classList.remove('hidden');
    if (lessonBar) lessonBar.classList.remove('hidden');

    withCardArt(getCurrentTopic().cards, () => {
      window.CardLife?.deal(1, false);
      renderCurrentFlashcard(true);
    });
  } else if (mode === 'montessori') {
    if (tabMontessori) {
      tabMontessori.classList.add('active');
      tabMontessori.setAttribute('aria-selected', 'true');
    }

    subviewLearn.classList.add('hidden');
    if (subviewMontessori) subviewMontessori.classList.remove('hidden');
    subviewQuiz.classList.add('hidden');
    dotsBar.classList.add('hidden');
    if (lessonBar) lessonBar.classList.remove('hidden');

    withCardArt(getCurrentTopic().cards, () => startMontessoriLesson());
  } else {
    tabQuiz.classList.add('active');
    tabQuiz.setAttribute('aria-selected', 'true');

    subviewLearn.classList.add('hidden');
    if (subviewMontessori) subviewMontessori.classList.add('hidden');
    subviewQuiz.classList.remove('hidden');
    dotsBar.classList.add('hidden');
    if (lessonBar) lessonBar.classList.add('hidden');

    startTopicQuiz(getCurrentTopic().cards);
  }
}

/* ==========================================================================
   Montessori 3-Period Lesson Mode (Bài Học 3 Bước Montessori)
   Period 1: Naming ("This is...")
   Period 2: Recognition & Action ("Show me...")
   Period 3: Recall ("What is this?")
   ========================================================================== */
function startMontessoriLesson(customStartIdx = null) {
  const topic = getCurrentTopic();
  const total = topic.cards.length;
  if (typeof customStartIdx === 'number') {
    state.currentCardIndex = customStartIdx % total;
  }
  const baseIdx = state.currentCardIndex;
  const triad = [
    topic.cards[baseIdx % total],
    topic.cards[(baseIdx + 1) % total],
    topic.cards[(baseIdx + 2) % total]
  ];

  state.montessori = {
    triad,
    period: 1,
    touchedSet: new Set(),
    stepIndex: 0,
    orderP2: shuffleArray([0, 1, 2]),
    orderP3: shuffleArray([0, 1, 2])
  };

  renderCardDots();
  renderMontessoriPeriod();
}

function renderMontessoriPeriod() {
  if (window.SpeechCoach && typeof window.SpeechCoach.stopAll === 'function') {
    window.SpeechCoach.stopAll();
  }
  const box = document.getElementById('montessori-stage-box');
  if (!box) return;
  const m = state.montessori;
  const triad = m.triad;
  m.locked = false; // set while the "correct" sentence is being read, so taps can't skip it

  const stepPillsHTML = `
    <div class="mont-steps-header">
      <span class="mont-step-pill ${ m.period === 1 ? 'active' : m.period > 1 ? 'done' : '' }">1️⃣ Bước 1: Giới thiệu (This is...)</span>
      <span class="mont-step-pill ${ m.period === 2 ? 'active' : m.period > 2 ? 'done' : '' }">2️⃣ Bước 2: Nhận diện (Show me...)</span>
      <span class="mont-step-pill ${ m.period === 3 ? 'active' : m.period > 3 ? 'done' : '' }">3️⃣ Bước 3: Phản xạ (What is this?)</span>
    </div>
  `;

  window.StoryLook?.sync();

  if (m.period === 1) {
    box.innerHTML = `
      ${ stepPillsHTML }
      <div class="mont-instruction-banner">
        <strong>🌿 Bước 1 — Làm quen đa giác quan (Naming):</strong>
        <p>Bé hãy chạm lần lượt vào cả 3 thẻ trên thảm Montessori để nghe <em>"This is..."</em> và quan sát hình ảnh nhé!</p>
      </div>
      <div class="mont-triad-grid" id="mont-triad-grid"></div>
      <div class="mont-footer-bar">
        <span class="mont-progress-note" id="mont-p1-note">Đã chạm cảm nhận: ${ m.touchedSet.size } / 3 thẻ</span>
        <button type="button" class="btn-action-mastered" id="btn-mont-to-p2">Sang Bước 2: Nhận diện ➔</button>
      </div>
    `;

    const grid = document.getElementById('mont-triad-grid');
    triad.forEach((card, idx) => {
      const touched = m.touchedSet.has(card.id);
      const cardEl = document.createElement('button');
      cardEl.type = 'button';
      cardEl.className = `mont-card-item ${ touched ? 'is-touched' : '' }`;
      cardEl.dataset.cardId = card.id;
      cardEl.innerHTML = `
        <span class="mont-card-status">${ touched ? '✅ Đã nghe' : '👆 Chạm nghe' }</span>
        <div class="mont-card-pic">${ buildLivelyArtHTML(card) }</div>
        <h3 class="mont-card-en">${ card.en }</h3>
        <span class="mont-card-ipa">${ card.phonetic || '' }</span>
        <span class="mont-card-vi">${ card.vi }</span>
      `;
      cardEl.addEventListener('click', () => {
        m.touchedSet.add(card.id);
        cardEl.classList.add('is-touched');
        cardEl.querySelector('.mont-card-status').textContent = '✅ Đã nghe';
        const note = document.getElementById('mont-p1-note');
        if (note) note.textContent = `Đã chạm cảm nhận: ${ m.touchedSet.size } / 3 thẻ`;
        playSoundEffect('pop');
        window.CardLife?.expect(card, cardEl);
        window.CardLife?.jump(cardEl);
        speakEnglish(`This is ${ card.en }. ${ card.en }!`, 0.88);
      });
      grid.appendChild(cardEl);
    });
    window.CardLife?.join(box.querySelector('.mont-instruction-banner'), 'happy', triad);
    window.CardLife?.expect(triad[0], grid.firstElementChild);

    document.getElementById('btn-mont-to-p2').addEventListener('click', () => {
      playSoundEffect('pop');
      m.period = 2;
      m.stepIndex = 0;
      renderMontessoriPeriod();
    });

    // Auto-speak the first card gently
    if (m.touchedSet.size === 0 && triad[0]) {
      setTimeout(() => speakEnglish(`This is ${ triad[0].en }.`, 0.88), 180);
    }
    return;
  }

  if (m.period === 2) {
    const targetIdx = m.orderP2[m.stepIndex];
    const targetCard = triad[targetIdx];
    const promptEn = `Show me ${ targetCard.en }!`;

    box.innerHTML = `
      ${ stepPillsHTML }
      <div class="mont-instruction-banner is-p2">
        <div class="mont-prompt-row">
          <div>
            <strong>🎯 Bước 2 — Nhận diện &amp; Thao tác (${ m.stepIndex + 1 } / 3):</strong>
            <p class="mont-big-prompt">"${ promptEn }" <span>(Hãy chỉ vào thẻ <strong>${ targetCard.vi }</strong>)</span></p>
          </div>
          <button type="button" class="btn-speak-primary" id="btn-mont-p2-replay">🔊 Nghe lại</button>
        </div>
      </div>
      <div class="mont-triad-grid" id="mont-triad-grid"></div>
    `;

    document.getElementById('btn-mont-p2-replay').addEventListener('click', () => {
      speakEnglish(promptEn, 0.88);
    });

    const grid = document.getElementById('mont-triad-grid');
    shuffleArray(triad).forEach(card => {
      const cardEl = document.createElement('button');
      cardEl.type = 'button';
      cardEl.className = 'mont-card-item';
      cardEl.dataset.cardId = card.id;
      cardEl.innerHTML = `
        <div class="mont-card-pic">${ buildLivelyArtHTML(card) }</div>
        <h3 class="mont-card-en">${ card.en }</h3>
        <span class="mont-card-ipa">${ card.phonetic || '' }</span>
      `;
      cardEl.addEventListener('click', () => {
        if (m.locked) return;
        if (card.id === targetCard.id) {
          m.locked = true;
          cardEl.classList.add('correct');
          playSoundEffect('correct');
          speakEnglish(`Yes! That is ${ targetCard.en }!`, 0.92);
          window.CardLife?.right(grid, cardEl, targetCard);
          window.afterSpeech(() => {
            if (m.stepIndex < 2) {
              m.stepIndex += 1;
              renderMontessoriPeriod();
            } else {
              m.period = 3;
              m.stepIndex = 0;
              renderMontessoriPeriod();
            }
          }, { gap: 350 });
        } else {
          cardEl.classList.remove('wrong');
          void cardEl.offsetWidth;
          cardEl.classList.add('wrong');
          playSoundEffect('wrong');
          if (!window.WhyWrong?.cards?.({ picked: card, right: targetCard })) speakEnglish(promptEn, 0.86);
          window.CardLife?.wrong(cardEl);
        }
      });
      grid.appendChild(cardEl);
    });

    window.CardLife?.join(box.querySelector('.mont-instruction-banner'), 'curious', triad);
    window.CardLife?.expect(null);
    setTimeout(() => speakEnglish(promptEn, 0.88), 160);
    return;
  }

  if (m.period === 3) {
    const targetIdx = m.orderP3[m.stepIndex];
    const targetCard = triad[targetIdx];

    box.innerHTML = `
      ${ stepPillsHTML }
      <div class="mont-instruction-banner is-p3">
        <strong>🗣️ Bước 3 — Phản xạ &amp; Gọi tên (${ m.stepIndex + 1 } / 3): "What is this?"</strong>
        <p>Quan sát hình ảnh và nghĩa Tiếng Việt, bấm Micro đọc to hoặc chạm vào đáp án đúng nhé!</p>
      </div>
      <div class="mont-p3-spotlight">
        <div class="mont-card-pic">${ buildLivelyArtHTML(targetCard) }</div>
        <div class="mont-p3-meta">
          <span class="mont-p3-question">❓ What is this? (Đây là gì?)</span>
          <strong class="mont-p3-vi">${ targetCard.vi }</strong>
          <div class="mont-p3-btns">
            <button type="button" class="btn-speak-slow" id="btn-mont-p3-hint">🔊 Nghe gợi ý phát âm</button>
            <button type="button" class="btn-speak-mic-card is-compact" id="btn-mont-p3-mic">🎙️ Nói to đáp án</button>
          </div>
        </div>
      </div>
      <div class="card-mic-feedback hidden" id="mont-p3-mic-feedback" role="status"></div>
      <div class="mont-p3-choices" id="mont-p3-choices"></div>
    `;

    const advanceAfterCorrect = () => {
      window.afterSpeech(() => {
        if (m.stepIndex < 2) {
          m.stepIndex += 1;
          renderMontessoriPeriod();
        } else {
          m.period = 4;
          triad.forEach(c => {
            state.learnedIds.add(c.id);
            if (typeof window.enrollCardInSrs === 'function') window.enrollCardInSrs(c.id);
          });
          state.stars += 3;
          saveProgress();
          updateHeaderAndMissionUI();
          if (typeof window.refreshJourneyUI === 'function') window.refreshJourneyUI();
          playSoundEffect('star');
          launchConfettiBurst();
          renderMontessoriPeriod();
        }
      }, { gap: 450 });
    };

    const choicesBox = document.getElementById('mont-p3-choices');
    const spotlight = box.querySelector('.mont-p3-spotlight .mont-card-pic');

    document.getElementById('btn-mont-p3-hint').addEventListener('click', () => {
      speakEnglish(targetCard.en, 0.85);
    });

    const micBtn = document.getElementById('btn-mont-p3-mic');
    const micFb = document.getElementById('mont-p3-mic-feedback');
    const startMontMic = () => {
      if (m.locked || !window.SpeechCoach) return;
      const coach = window.SpeechCoach;
      if (coach.isActive('mont-p3')) {
        coach.finishActive();
        return;
      }
      coach.startSession({
        id: 'mont-p3',
        targetText: targetCard.en,
        passThreshold: 55,
        onStateChange(st) {
          if (!micBtn) return;
          const active = st === 'listening';
          micBtn.classList.toggle('is-listening', active);
          micBtn.textContent = active ? '🔴 Đang nghe... (Bấm dừng)' : '🎙️ Nói to đáp án';
          window.CardLife?.listening(active);
        },
        onLevel(lv) {
          coach.updateMeter(micFb, lv);
        },
        onInterim(live) {
          coach.renderFeedback(micFb, {
            mode: 'listening',
            targetText: targetCard.en,
            liveText: live
          }, { onFinish: () => coach.finishActive() });
        },
        onResult(res, media) {
          if (res.passed && !m.locked) {
            m.locked = true;
            const first = markCardSpokenSuccess(targetCard);
            const matchChoice = box.querySelector(`.mont-p3-choice-btn[data-card-id="${ CSS.escape(targetCard.id) }"]`);
            if (matchChoice) matchChoice.classList.add('correct');
            box.querySelectorAll('.mont-p3-choice-btn').forEach(b => { b.disabled = true; });
            playSoundEffect(res.stars === 3 ? 'star' : 'correct');
            if (res.stars === 3) launchConfettiBurst();
            coach.renderFeedback(micFb, {
              mode: 'result',
              targetText: targetCard.en,
              result: res,
              media,
              bonusStars: first ? 1 : 0,
              praiseOverride: res.stars === 3 ? 'Tuyệt vời! Bé gọi tên tiếng Anh cực chuẩn!' : 'Giỏi lắm! Bé đã trả lời đúng bằng giọng nói!'
            });
            speakEnglish(`${ targetCard.en }! ${ targetCard.exampleEn }`, 0.92);
            window.CardLife?.right(choicesBox, matchChoice || micBtn, null);
            window.CardLife?.expect(targetCard, spotlight);
            advanceAfterCorrect();
          } else {
            playSoundEffect('pop');
            window.CardLife?.react('encourage', 2200);
            coach.renderFeedback(micFb, {
              mode: 'result',
              targetText: targetCard.en,
              result: res,
              media
            }, { onRetry: startMontMic });
          }
        },
        onEmpty(info) {
          coach.renderFeedback(micFb, {
            mode: info && info.fallbackRecordOnly ? 'record_only' : 'empty',
            targetText: targetCard.en,
            media: info && info.audioUrl ? { audioUrl: info.audioUrl, audioBlob: info.audioBlob, mimeType: info.mimeType } : null
          }, {
            onRetry: startMontMic,
            onSelfConfirm: info && info.fallbackRecordOnly ? () => {
              if (m.locked) return;
              m.locked = true;
              markCardSpokenSuccess(targetCard);
              playSoundEffect('star');
              speakEnglish(`${ targetCard.en }! ${ targetCard.exampleEn }`, 0.92);
              advanceAfterCorrect();
            } : null
          });
        },
        onError(code, msg, media) {
          coach.renderFeedback(micFb, {
            mode: 'error',
            code,
            message: msg,
            targetText: targetCard.en,
            media
          }, {
            onRetry: startMontMic,
            onSelfConfirm: (code === 'unsupported' || code === 'not-allowed') ? () => {
              if (m.locked) return;
              m.locked = true;
              markCardSpokenSuccess(targetCard);
              playSoundEffect('star');
              speakEnglish(`${ targetCard.en }! ${ targetCard.exampleEn }`, 0.92);
              advanceAfterCorrect();
            } : null
          });
        }
      });
      coach.renderFeedback(micFb, {
        mode: 'listening',
        targetText: targetCard.en,
        promptVi: '🎙️ Bé hãy nhìn hình và nói to từ tiếng Anh nhé!'
      }, { onFinish: () => coach.finishActive() });
    };
    micBtn?.addEventListener('click', startMontMic);

    shuffleArray(triad).forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mont-p3-choice-btn';
      btn.dataset.cardId = opt.id;
      btn.innerHTML = `<strong>${ opt.en }</strong><span>${ opt.phonetic || '' }</span>`;
      btn.addEventListener('click', () => {
        if (m.locked) return;
        if (opt.id === targetCard.id) {
          m.locked = true;
          if (window.SpeechCoach) window.SpeechCoach.stopAll();
          btn.classList.add('correct');
          playSoundEffect('correct');
          speakEnglish(`${ targetCard.en }! ${ targetCard.exampleEn }`, 0.92);
          window.CardLife?.right(choicesBox, btn, null);
          window.CardLife?.expect(targetCard, spotlight);
          advanceAfterCorrect();
        } else {
          btn.classList.add('wrong');
          btn.disabled = true;
          playSoundEffect('wrong');
          if (!window.WhyWrong?.cards?.({ picked: opt, right: targetCard })) speakEnglish('What is this? Try again!', 0.88);
          window.CardLife?.wrong(btn);
        }
      });
      choicesBox.appendChild(btn);
    });

    window.CardLife?.join(box.querySelector('.mont-instruction-banner'), 'curious', triad);
    window.CardLife?.expect(targetCard, spotlight);
    setTimeout(() => speakEnglish('What is this?', 0.90), 160);
    return;
  }

  // Period 4: Triad Completed Screen
  box.innerHTML = `
    ${ stepPillsHTML }
    <div class="mont-complete-card">
      <div class="mont-complete-emoji">🌿🏆⭐</div>
      <h3>Hoàn Thành Bài Học 3 Bước Montessori! (+3 Sao vàng)</h3>
      <p>Bé đã nắm vững cả 3 từ qua quy trình: <strong>Giới thiệu ➔ Nhận diện ➔ Phản xạ gọi tên</strong>:</p>
      <div class="mont-summary-chips">
        ${ triad.map(c => `<button type="button" class="mont-sum-chip" data-en="${ c.en }"><span class="mont-sum-pic">${ window.renderCardArtHTML?.(c, 'compact') || c.emoji }</span><strong>${ c.en }</strong><em>${ c.vi }</em><span>🔊</span></button>`).join('') }
      </div>
      <div class="mont-complete-actions">
        <button type="button" class="btn-action-flip" id="btn-mont-replay-triad">🔄 Học lại 3 từ này</button>
        <button type="button" class="btn-action-mastered" id="btn-mont-next-triad">🌿 Học nhóm 3 từ tiếp theo ➔</button>
      </div>
    </div>
  `;

  window.CardLife?.join(box.querySelector('.mont-complete-card'), 'superstar', triad);
  window.CardLife?.expect(null);

  box.querySelectorAll('.mont-sum-chip').forEach(chip => {
    chip.addEventListener('click', () => speakEnglish(chip.dataset.en, 0.88));
  });
  document.getElementById('btn-mont-replay-triad').addEventListener('click', () => {
    playSoundEffect('pop');
    startMontessoriLesson(state.currentCardIndex);
  });
  document.getElementById('btn-mont-next-triad').addEventListener('click', () => {
    playSoundEffect('pop');
    startMontessoriLesson(state.currentCardIndex + 3);
  });
}

function renderCardDots() {
  const topic = getCurrentTopic();
  const total = topic.cards.length;
  const currentLesson = Math.floor(state.currentCardIndex / LESSON_SIZE);
  const totalLessons = Math.ceil(total / LESSON_SIZE);

  // Render Lesson Set pills (Bài 1..Bài 5) for 50-word topics
  const lessonBar = document.getElementById('lesson-sets-bar');
  if (lessonBar) {
    lessonBar.innerHTML = '';
    if (totalLessons > 1) {
      for (let l = 0; l < totalLessons; l++) {
        const start = l * LESSON_SIZE;
        const end = Math.min(start + LESSON_SIZE, total);
        const learnedInSet = topic.cards.slice(start, end).filter(c => state.learnedIds.has(c.id)).length;
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `filter-pill ${ l === currentLesson ? 'active' : '' }`;
        pill.textContent = `Bài ${ l + 1 } (${ start + 1 }–${ end })${ learnedInSet > 0 ? ` ⭐${ learnedInSet }` : '' }`;
        pill.addEventListener('click', () => {
          playSoundEffect('pop');
          state.currentCardIndex = start;
          state.isFlipped = false;
          if (state.activeMode === 'montessori') {
            startMontessoriLesson(start);
          } else {
            window.CardLife?.deal(l < currentLesson ? -1 : 1);
            renderCurrentFlashcard(true);
          }
        });
        lessonBar.appendChild(pill);
      }
    }
  }

  // Render only the 10 dots in the active lesson so the UI stays clean
  const dotsBar = document.getElementById('card-dots-bar');
  dotsBar.innerHTML = '';
  const sliceStart = currentLesson * LESSON_SIZE;
  const sliceEnd = Math.min(sliceStart + LESSON_SIZE, total);

  for (let index = sliceStart; index < sliceEnd; index++) {
    const card = topic.cards[index];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card-dot-btn';
    if (index === state.currentCardIndex) btn.classList.add('active');
    if (state.learnedIds.has(card.id)) btn.classList.add('learned');
    const storyFace = window.StoryLook?.cardFace(card);
    if (storyFace) {
      btn.innerHTML = storyFace;
    } else if (typeof card.numberVal === 'number') {
      btn.textContent = String(card.numberVal);
    } else if (typeof window.renderEmojiArt === 'function') {
      btn.innerHTML = window.renderEmojiArt(card.emoji, card.en, 'sm');
    } else {
      btn.textContent = card.emoji;
    }
    btn.title = `${ card.en } - ${ card.vi }`;

    btn.addEventListener('click', () => {
      playSoundEffect('pop');
      window.CardLife?.deal(index < state.currentCardIndex ? -1 : 1);
      state.currentCardIndex = index;
      state.isFlipped = false;
      renderCurrentFlashcard(true);
    });

    dotsBar.appendChild(btn);
  }
}

/** Card picture that moves in its own way (see card-motion.js) */
function buildLivelyArtHTML(card, html = window.StoryLook?.cardArt(card) || buildCardIllustrationHTML(card)) {
  return window.CardLife ? window.CardLife.art(card, html) : html;
}

/** Rough width of a text in letters; m and w count as one and a half. Long words shrink to fit with it. */
function textWidth(text) {
  return text.length + (text.match(/[mw]/gi) || []).length * 0.5;
}

function buildCardIllustrationHTML(card) {
  if (typeof window.renderCardArtHTML === 'function') {
    return window.renderCardArtHTML(card, 'card');
  }
  if (card.colorHex) {
    return `
      <div class="color-swatch-giant" style="background: ${ card.colorHex };">
        <span>${ card.emoji }</span>
      </div>
    `;
  }
  if (typeof card.numberVal === 'number') {
    const isLarge = card.numberVal > 10;
    const repeatedIcons = Array.from({ length: card.numberVal }, () => card.countIcon).join('');
    return `
      <div class="number-badge-giant ${ isLarge ? 'is-large' : '' }">
        <span>${ card.numberVal }</span>
        <div class="number-dots-row ${ isLarge ? 'compact' : '' }">${ repeatedIcons }</div>
      </div>
    `;
  }
  return `<div class="art-emoji-giant">${ card.emoji }</div>`;
}

/* ==========================================================================
   Flashcard Pronunciation Microphone (Powered by SpeechCoach v2)
   ========================================================================== */
function scoreSpokenAttempt(targetRaw, transcriptRaw) {
  if (window.SpeechCoach && typeof window.SpeechCoach.evaluatePronunciation === 'function') {
    return window.SpeechCoach.evaluatePronunciation(targetRaw, transcriptRaw).score;
  }
  const t = String(targetRaw || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  const h = String(transcriptRaw || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  return t && h && (h === t || h.includes(t)) ? 1.0 : 0;
}

function stopFlashcardMic() {
  if (window.SpeechCoach && (window.SpeechCoach.isActive('btn-speak-practice-card') || window.SpeechCoach.isActive('btn-speak-practice-sentence'))) {
    window.SpeechCoach.stopAll();
  }
  ['btn-speak-practice-card', 'btn-speak-practice-sentence'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.classList.remove('is-listening');
  });
  updateCardMicButtonsUI();
}

function updateCardMicButtonsUI() {
  const topic = getCurrentTopic();
  const card = topic && topic.cards ? topic.cards[state.currentCardIndex] : null;
  const wordActive = window.SpeechCoach && window.SpeechCoach.isActive('btn-speak-practice-card');
  const sentActive = window.SpeechCoach && window.SpeechCoach.isActive('btn-speak-practice-sentence');

  const wordBtn = document.getElementById('btn-speak-practice-card');
  if (wordBtn && card && !wordActive) {
    const spoken = state.spokenIds && state.spokenIds.has(card.id);
    wordBtn.classList.remove('is-listening');
    wordBtn.classList.toggle('is-spoken', !!spoken);
    wordBtn.innerHTML = `<span class="bi">🎙️</span> ${ spoken ? 'Đọc lại ⭐' : 'Đọc thử' }`;
  }
  const sentBtn = document.getElementById('btn-speak-practice-sentence');
  if (sentBtn && !sentActive) {
    sentBtn.classList.remove('is-listening');
    sentBtn.innerHTML = '🎙️ Bé đọc';
  }
}

function markCardSpokenSuccess(card) {
  if (!card) return false;
  let firstTime = false;
  if (!state.spokenIds.has(card.id)) {
    state.spokenIds.add(card.id);
    state.stars += 1;
    firstTime = true;
    saveProgress();
    updateHeaderAndMissionUI();
    if (typeof window.refreshJourneyUI === 'function') window.refreshJourneyUI();
  }
  updateCardMicButtonsUI();
  return firstTime;
}

function startFlashcardMicPractice(targetText, isSentence, feedbackId, btnId) {
  const topic = getCurrentTopic();
  const card = topic && topic.cards ? topic.cards[state.currentCardIndex] : null;
  if (!card || !targetText) return;

  const fb = document.getElementById(feedbackId);
  const btn = document.getElementById(btnId);
  const coach = window.SpeechCoach;

  if (!coach) return;

  // FIX: Clicking active mic button finishes & scores instead of aborting!
  if (coach.isActive(btnId)) {
    coach.finishActive();
    return;
  }

  const retry = () => startFlashcardMicPractice(targetText, isSentence, feedbackId, btnId);
  const selfConfirm = () => {
    const first = markCardSpokenSuccess(card);
    playSoundEffect('star');
    window.CardLife?.react('celebrate', 2600);
    coach.renderFeedback(fb, {
      mode: 'empty',
      targetText,
      message: `⭐⭐⭐ Giỏi lắm! Bé đã luyện đọc to “${ targetText }”${ first ? ' (+1 ⭐)' : '' }!`
    }, { onRetry: retry });
    if (fb) fb.className = 'card-mic-feedback sc-coach-box is-good';
  };

  coach.startSession({
    id: btnId,
    targetText,
    passThreshold: 55,
    onStateChange(st) {
      if (btn) {
        const active = st === 'listening';
        btn.classList.toggle('is-listening', active);
        if (active) btn.innerHTML = '<span class="bi">🔴</span> Đang nghe... (Bấm chấm)';
      }
      if (st !== 'listening') updateCardMicButtonsUI();
      window.CardLife?.listening(st === 'listening');
    },
    onLevel(lv) {
      coach.updateMeter(fb, lv);
    },
    onInterim(live) {
      coach.renderFeedback(fb, {
        mode: 'listening',
        targetText,
        liveText: live
      }, { onFinish: () => coach.finishActive() });
    },
    onResult(res, media) {
      let bonus = 0;
      if (res.passed) {
        const first = markCardSpokenSuccess(card);
        bonus = first ? 1 : 0;
        playSoundEffect(res.stars === 3 ? 'star' : 'correct');
        if (res.stars === 3) launchConfettiBurst();
        window.CardLife?.react(res.stars === 3 ? 'superstar' : 'celebrate', 2600);
      } else {
        playSoundEffect('pop');
        window.CardLife?.react('encourage', 2400);
      }
      coach.renderFeedback(fb, {
        mode: 'result',
        targetText,
        result: res,
        media,
        bonusStars: bonus
      }, { onRetry: retry });
    },
    onEmpty(info) {
      coach.renderFeedback(fb, {
        mode: info && info.fallbackRecordOnly ? 'record_only' : 'empty',
        targetText,
        media: info && info.audioUrl ? { audioUrl: info.audioUrl, audioBlob: info.audioBlob, mimeType: info.mimeType } : null,
        message: info && info.fallbackRecordOnly
          ? `🎙️ Đã ghi âm giọng bé! Trình duyệt chưa hỗ trợ chấm tự động — bé nghe lại rồi đọc to “${ targetText }” nhé!`
          : info && info.heardVoice
            ? `🎙️ Leo nghe thấy bé rồi, nhưng chưa nhận ra ${ isSentence ? 'câu này' : `từ “${ targetText }”` } — bé đọc chậm lại một lần nữa nhé!`
            : '🎙️ Chưa nghe rõ giọng bé — bấm Micro và đọc to hơn chút nhé!'
      }, {
        onRetry: retry,
        onSelfConfirm: info && info.fallbackRecordOnly ? selfConfirm : null
      });
    },
    onError(code, msg, media) {
      coach.renderFeedback(fb, {
        mode: 'error',
        code,
        message: msg,
        targetText,
        media
      }, {
        onRetry: retry,
        onSelfConfirm: (code === 'unsupported' || code === 'not-allowed') ? selfConfirm : null
      });
    }
  });

  coach.renderFeedback(fb, {
    mode: 'listening',
    targetText,
    promptVi: isSentence
      ? 'Bé hãy đọc to cả câu tiếng Anh phía trên nhé!'
      : `Bé hãy đọc rõ tiếng Anh: “${ targetText }”...`
  }, { onFinish: () => coach.finishActive() });
}

function renderCurrentFlashcard(autoSpeak = false) {
  stopFlashcardMic();
  const topic = getCurrentTopic();
  const card = topic.cards[state.currentCardIndex];
  if (!card) return;
  rememberPlace(topic, state.currentCardIndex);
  window.StoryLook?.sync();

  const fbFront = document.getElementById('card-mic-feedback');
  if (fbFront) {
    fbFront.className = 'card-mic-feedback hidden';
    fbFront.textContent = '';
  }
  const fbBack = document.getElementById('card-sent-mic-feedback');
  if (fbBack) {
    fbBack.className = 'card-mic-feedback hidden';
    fbBack.textContent = '';
  }

  const flashcard3d = document.getElementById('flashcard-3d');
  flashcard3d.classList.toggle('is-flipped', state.isFlipped);

  // Front side elements
  document.getElementById('card-index-badge').textContent = `${ state.currentCardIndex + 1 } / ${ topic.cards.length }`;
  const posEl = document.getElementById('card-pos-badge');
  if (posEl) {
    const posLabels = { n: 'Danh từ', v: 'Động từ', adj: 'Tính từ', adv: 'Trạng từ', conj: 'Liên từ', num: 'Số đếm', phrase: 'Giao tiếp' };
    posEl.textContent = posLabels[card.pos] || '';
    posEl.classList.toggle('hidden', !card.pos);
  }

  const isLearned = state.learnedIds.has(card.id);
  const learnedBadge = document.getElementById('card-learned-badge');
  learnedBadge.classList.toggle('visible', isLearned);

  const artBox = document.getElementById('card-illustration-box');
  artBox.style.setProperty('--card-art-bg', card.artBg || '#FFF5D6');
  artBox.innerHTML = buildLivelyArtHTML(card);

  const enWordEl = document.getElementById('card-en-word');
  // Longest single word: phones use it to keep long words on one line
  const wordLetters = Math.max(...card.en.split(' ').map(word => word.length));
  document.getElementById('flashcard-3d').style.setProperty('--word-letters', wordLetters);
  document.getElementById('flashcard-3d').style.setProperty('--word-chars', textWidth(card.en));
  if (typeof window.renderColorfulWord === 'function') {
    enWordEl.innerHTML = window.renderColorfulWord(card.en);
    enWordEl.setAttribute('aria-label', card.en);
  } else {
    enWordEl.textContent = card.en;
  }
  document.getElementById('card-phonetic').textContent = card.phonetic;

  const syllablesEl = document.getElementById('card-syllables');
  syllablesEl.innerHTML = card.syllables
    .map(syl => `<span class="syllable-chip">${ syl }</span>`)
    .join('');

  // Back side elements
  const backMini = document.getElementById('back-mini-illustration');
  const storyMini = window.StoryLook?.cardArt(card);
  if (storyMini) {
    backMini.innerHTML = buildLivelyArtHTML(card, storyMini);
  } else if (typeof window.renderCardArtHTML === 'function') {
    backMini.innerHTML = buildLivelyArtHTML(card, window.renderCardArtHTML(card, 'compact'));
  } else {
    backMini.textContent = typeof card.numberVal === 'number' ? card.countIcon : card.emoji;
  }
  const backWord = document.getElementById('back-en-word');
  const backIpa = document.createElement('span'); // its own element, so it can move to the next line in one piece
  backIpa.className = 'back-ipa';
  backIpa.textContent = card.phonetic.replace(/(\S)(?=[ˈˌ])/g, '$1\u2060'); // no line break before a stress mark
  backWord.replaceChildren(`${ card.en } `, backIpa);
  document.getElementById('back-vi-word').textContent = card.vi;
  document.getElementById('card-example-en').textContent = `"${ card.exampleEn }"`;
  document.getElementById('card-example-vi').textContent = card.exampleVi;

  labelFlipButton();
  window.CardLife?.show(card, topic, state.currentCardIndex, state.isFlipped);

  updateCardMicButtonsUI();

  // Mastered button state
  const markBtn = document.getElementById('btn-mark-learned');
  const markIcon = document.getElementById('mark-learned-icon');
  const markText = document.getElementById('mark-learned-text');

  if (isLearned) {
    markBtn.classList.add('is-learned');
    markIcon.textContent = '🌟';
    markText.textContent = 'Đã thuộc! (Nhận +1 Sao)';
  } else {
    markBtn.classList.remove('is-learned');
    markIcon.textContent = '⭐';
    markText.textContent = 'Bé đã thuộc từ này!';
  }

  renderCardDots();

  if (typeof window.prefetchWordAudio === 'function') {
    const nextCard = topic.cards[(state.currentCardIndex + 1) % topic.cards.length];
    if (nextCard) window.prefetchWordAudio(nextCard.en);
  }

  if (autoSpeak) {
    setTimeout(() => speakEnglish(card.en, 0.92), 160);
  }
}

function flipFlashcard() {
  stopFlashcardMic();
  state.isFlipped = !state.isFlipped;
  playSoundEffect('flip');
  const flashcard3d = document.getElementById('flashcard-3d');
  flashcard3d.classList.toggle('is-flipped', state.isFlipped);
  labelFlipButton();
  window.CardLife?.flip(state.isFlipped);
  // On a phone the card can hang below the edge of the screen: bring all of it into view
  const scene = flashcard3d.closest('.flashcard-scene');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  scene.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
}

function labelFlipButton() {
  document.getElementById('toggle-flip-text').textContent = state.isFlipped ? 'Lật lại mặt trước' : 'Lật thẻ xem nghĩa';
}

// Lessons (10 cards) that already had their quick check in this visit
const quickCheckedLessons = new Set();

function navigateCard(delta) {
  stopFlashcardMic();
  const topic = getCurrentTopic();
  const count = topic.cards.length;

  // Finishing a 10-card lesson: a 1-minute quick check before moving on
  const lessonIdx = Math.floor(state.currentCardIndex / LESSON_SIZE);
  const lessonEnd = Math.min((lessonIdx + 1) * LESSON_SIZE, count) - 1;
  const lessonKey = `${ topic.id }:${ lessonIdx }`;
  if (delta === 1 && state.activeMode === 'learn' && state.currentCardIndex === lessonEnd &&
      !quickCheckedLessons.has(lessonKey) && typeof window.startQuickCheck === 'function') {
    quickCheckedLessons.add(lessonKey);
    const lessonIds = topic.cards.slice(lessonIdx * LESSON_SIZE, lessonEnd + 1).map(c => c.id);
    playSoundEffect('pop');
    window.startQuickCheck(lessonIds, choice => {
      if (choice === 'next' && lessonEnd + 1 === count) {
        // That was the last lesson: on to the next topic, and this one starts again from its first card
        const topics = topicPath();
        state.deck.places[topic.id] = 0;
        openTopicDeck(topics[(topics.indexOf(topic) + 1) % topics.length].id);
        return;
      }
      if (choice === 'next') state.currentCardIndex = lessonEnd + 1;
      state.isFlipped = false;
      openView('view-flashcard');
      renderCurrentFlashcard(choice === 'next');
    });
    return;
  }

  window.CardLife?.deal(delta);
  state.currentCardIndex = (state.currentCardIndex + delta + count) % count;
  state.isFlipped = false;
  playSoundEffect('pop');
  renderCurrentFlashcard(true);
}

function toggleMarkCardLearned() {
  const topic = getCurrentTopic();
  const card = topic.cards[state.currentCardIndex];
  if (!card) return;

  const justLearned = !state.learnedIds.has(card.id);
  if (justLearned) {
    state.learnedIds.add(card.id);
    state.stars += 1;
    if (typeof window.enrollCardInSrs === 'function') {
      window.enrollCardInSrs(card.id);
    }
    playSoundEffect('star');
    launchConfettiBurst();
    speakEnglish(`Awesome! ${ card.en }!`, 0.95);
  } else {
    state.learnedIds.delete(card.id);
    state.stars = Math.max(0, state.stars - 1);
    playSoundEffect('pop');
  }

  saveProgress();
  updateHeaderAndMissionUI();
  if (typeof window.refreshJourneyUI === 'function') window.refreshJourneyUI();
  renderCurrentFlashcard(false);
  if (justLearned) window.CardLife?.mastered();
}

/* ==========================================================================
   Listening Mini-Quiz Mode (Interactive Audio Challenge)
   ========================================================================== */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startTopicQuiz(cardsPool) {
  const allCards = TOPICS_DATA.flatMap(t => t.cards);
  const sourceCards = cardsPool && cardsPool.length >= 4 ? cardsPool : allCards;

  state.quiz.pool = shuffleArray(sourceCards).slice(0, 8);
  state.quiz.currentIndex = 0;
  state.quiz.streak = 0;

  withCardArt(state.quiz.pool, renderQuizQuestion);
}

function renderQuizQuestion() {
  const qIndex = state.quiz.currentIndex;
  const totalQ = state.quiz.pool.length;
  const targetCard = state.quiz.pool[qIndex];
  state.quiz.currentAnswer = targetCard;
  state.quiz.answered = false;
  state.quiz.missed = false;

  document.getElementById('quiz-progress-label').textContent = `Câu ${ qIndex + 1 } / ${ totalQ }`;
  document.getElementById('quiz-streak-label').textContent = `🔥 Chuỗi đúng: ${ state.quiz.streak }`;

  const wordReveal = document.getElementById('quiz-word-reveal');
  wordReveal.textContent = targetCard.en;
  wordReveal.classList.add('hidden');

  document.getElementById('quiz-feedback-banner').classList.add('hidden');
  window.StoryLook?.sync();

  // Build 4 options (1 target + 3 distractors with distinct visual keys from the same topic/CEFR level)
  const curTopic = getCurrentTopic();
  const sameLevelCards = TOPICS_DATA
    .filter(t => !curTopic || t.level === curTopic.level)
    .flatMap(t => t.cards);
  const preferredPool = (state.quiz.pool && state.quiz.pool.length >= 4)
    ? state.quiz.pool
    : (curTopic && curTopic.cards.length >= 4 ? curTopic.cards : sameLevelCards);

  const usedIds = new Set([targetCard.id]);
  const usedVisuals = new Set([window.getCardVisualKey(targetCard)]);
  const distractors = [];

  const pickFrom = (pool, requireUniqueVisual) => {
    for (const c of shuffleArray(pool)) {
      if (distractors.length >= 3) break;
      if (usedIds.has(c.id)) continue;
      const vKey = window.getCardVisualKey(c);
      if (requireUniqueVisual && usedVisuals.has(vKey)) continue;
      usedIds.add(c.id);
      usedVisuals.add(vKey);
      distractors.push(c);
    }
  };

  pickFrom(preferredPool, true);
  // Storybook pictures all differ, even for "dog" and "puppy", so the round never needs cards from outside
  if (preferredPool.every(c => window.StoryLook?.characterFor(c))) pickFrom(preferredPool, false);
  if (distractors.length < 3) pickFrom(sameLevelCards, true);
  if (distractors.length < 3) pickFrom(preferredPool, false);
  if (distractors.length < 3) pickFrom(sameLevelCards, false);

  const options = shuffleArray([targetCard, ...distractors]);

  const grid = document.getElementById('quiz-options-grid');
  grid.innerHTML = '';
  grid.classList.remove('is-solved');
  window.CardLife?.join(document.getElementById('quiz-prompt-area'), 'curious', state.quiz.pool, 'toby');
  window.CardLife?.expect(null);

  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-option-btn';
    btn.dataset.cardId = opt.id;
    const storyArt = window.StoryLook?.cardArt(opt);
    if (storyArt) btn.dataset.ch = window.StoryLook.characterFor(opt); // brings the colours of the character
    const visualHTML = typeof window.renderCardArtHTML === 'function'
      ? `<span class="opt-art-wrap">${ buildLivelyArtHTML(opt, storyArt || window.renderCardArtHTML(opt, 'compact')) }</span>`
      : opt.colorHex
        ? `<span class="opt-swatch" style="background:${ opt.colorHex }"></span>`
        : typeof opt.numberVal === 'number'
          ? `<span class="opt-num-badge">${ opt.numberVal }</span>`
          : `<span class="opt-emoji">${ opt.emoji }</span>`;
    btn.innerHTML = `
      ${ visualHTML }
      <span class="opt-vi-label">${ opt.vi }</span>
    `;

    btn.addEventListener('click', () => handleQuizOptionClick(btn, opt));
    grid.appendChild(btn);
  });

  setTimeout(() => speakEnglish(targetCard.en, 0.86), 220);
}

function handleQuizOptionClick(clickedBtn, chosenCard) {
  if (state.quiz.answered) return;
  const target = state.quiz.currentAnswer;

  if (chosenCard.id === target.id) {
    state.quiz.answered = true;
    state.quiz.streak += 1;
    state.stars += 2;
    if (!state.quiz.missed) {
      // Known at once: the word comes back for review tomorrow, or later when it is already on its way
      if (window.getSrsRecord(target.id)) window.srsRecordAnswer(target.id, 3);
      else window.enrollCardInSrs(target.id);
      state.learnedIds.add(target.id);
    }
    saveProgress();
    updateHeaderAndMissionUI();
    if (typeof window.refreshJourneyUI === 'function') window.refreshJourneyUI();

    clickedBtn.classList.add('correct');
    playSoundEffect('correct');
    launchConfettiBurst();
    speakEnglish(`Great job! ${ target.en }!`, 0.95);
    window.CardLife?.right(document.getElementById('quiz-options-grid'), clickedBtn, target);
    window.CardLife?.replay(document.getElementById('quiz-streak-label'), 'is-bumped', 600);

    const wordReveal = document.getElementById('quiz-word-reveal');
    wordReveal.classList.remove('hidden');

    const banner = document.getElementById('quiz-feedback-banner');
    const msg = document.getElementById('quiz-feedback-msg');
    const nextBtn = document.getElementById('btn-quiz-next');

    const isLast = state.quiz.currentIndex >= state.quiz.pool.length - 1;
    msg.textContent = `🎉 Giỏi quá! "${ target.en }" là ${ target.vi }! (+2 Sao)`;
    nextBtn.textContent = isLast ? '🏆 Hoàn thành & Chơi lại' : 'Câu tiếp theo ➔';
    banner.classList.remove('hidden');
    document.getElementById('quiz-streak-label').textContent = `🔥 Chuỗi đúng: ${ state.quiz.streak }`;
  } else {
    state.quiz.streak = 0;
    document.getElementById('quiz-streak-label').textContent = `🔥 Chuỗi đúng: 0`;
    if (!state.quiz.missed) window.flagWordForSrs(target.id, { dueNow: true, isMistake: true });
    state.quiz.missed = true;
    clickedBtn.classList.add('wrong');
    clickedBtn.disabled = true;
    playSoundEffect('wrong');
    if (!window.WhyWrong?.cards?.({ picked: chosenCard, right: target })) speakEnglish(target.en, 0.85);
    window.CardLife?.wrong(clickedBtn);
  }
}

/* ==========================================================================
   Celebration Confetti Particle System
   ========================================================================== */
function launchConfettiBurst() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#FF7A00', '#FFC700', '#22C55E', '#22A2F2', '#FF4D8D', '#A855F7'];
  const particles = Array.from({ length: 55 }, () => ({
    x: canvas.width / 2 + (Math.random() - 0.5) * 140,
    y: canvas.height * 0.45,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 13 - 4,
    size: Math.random() * 9 + 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    rotation: Math.random() * 360,
    vRot: (Math.random() - 0.5) * 12,
    gravity: 0.42
  }));

  let frameCount = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let activeParticles = 0;

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rotation += p.vRot;

      if (p.y < canvas.height + 30) {
        activeParticles++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
    });

    frameCount++;
    if (activeParticles > 0 && frameCount < 110) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  requestAnimationFrame(animate);
}

/* ==========================================================================
   Event Listeners & Initialization
   ========================================================================== */
function bindEvents() {
  // Navigation back to Home
  const goHome = () => {
    playSoundEffect('pop');
    openView('view-home');
    updateHeaderAndMissionUI();
    renderRecentActivityCard();
  };

  document.getElementById('btn-home-logo').addEventListener('click', goHome);
  document.getElementById('btn-vocab-hub-back').addEventListener('click', goHome);
  document.getElementById('btn-stories-hub-back').addEventListener('click', goHome);
  document.getElementById('btn-games-hub-back').addEventListener('click', goHome);

  // From Flashcard Deck -> back to Vocabulary Library
  document.getElementById('btn-back-to-home').addEventListener('click', () => {
    playSoundEffect('pop');
    openVocabHub();
  });

  // 6 Main Content Hub buttons on Home
  document.getElementById('hub-btn-vocab').addEventListener('click', () => {
    playSoundEffect('pop');
    openVocabHub('age');
  });
  const srsHubBtn = document.getElementById('hub-btn-srs');
  if (srsHubBtn) {
    srsHubBtn.addEventListener('click', () => {
      playSoundEffect('pop');
      if (typeof window.openSrsHub === 'function') window.openSrsHub();
    });
  }
  const msHubBtn = document.getElementById('hub-btn-milestones');
  if (msHubBtn) {
    msHubBtn.addEventListener('click', () => {
      playSoundEffect('pop');
      if (typeof window.openMilestonesHub === 'function') window.openMilestonesHub();
    });
  }
  const cefrMsBtn = document.getElementById('btn-cefr-open-milestones');
  if (cefrMsBtn) {
    cefrMsBtn.addEventListener('click', () => {
      playSoundEffect('pop');
      if (typeof window.openMilestonesHub === 'function') window.openMilestonesHub();
    });
  }
  document.getElementById('hub-btn-stories').addEventListener('click', () => {
    playSoundEffect('pop');
    openView('view-stories-hub');
  });
  document.getElementById('hub-btn-games').addEventListener('click', () => {
    playSoundEffect('pop');
    openView('view-games-hub');
  });
  const hubBtnBoardgames = document.getElementById('hub-btn-boardgames');
  if (hubBtnBoardgames) {
    hubBtnBoardgames.addEventListener('click', () => {
      playSoundEffect('pop');
      if (typeof window.openBoardGame === 'function') {
        window.openBoardGame(null, 'view-home');
      } else {
        openView('view-boardgames');
      }
    });
  }
  document.getElementById('hub-btn-phonics').addEventListener('click', () => {
    playSoundEffect('pop');
    if (typeof window.openPhonicsView === 'function') {
      window.openPhonicsView('board');
    } else {
      openView('view-phonics');
    }
  });

  // Continue Learning (Bài mới nhất vừa học)
  document.getElementById('btn-continue-recent').addEventListener('click', () => {
    playSoundEffect('pop');
    const act = state.lastActivity;
    if (!act) {
      const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
      openTopicDeck((ag && ag.starterTopicId) || TOPICS_DATA[0].id, 'learn', 0);
      return;
    }
    if (act.kind === 'srs' && typeof window.openSrsHub === 'function') {
      window.openSrsHub();
    } else if (act.kind === 'milestone' && typeof window.openMilestonesHub === 'function') {
      window.openMilestonesHub();
    } else if (act.kind === 'story' && typeof window.openStoryEpisode === 'function') {
      window.openStoryEpisode(act.epIndex || 0);
    } else if (act.kind === 'book' && typeof window.openBookReader === 'function') {
      window.openBookReader(act.bookId, 0);
    } else if (act.kind === 'game' && typeof window.openMiniGame === 'function') {
      window.openMiniGame(act.gameName || 'memory');
    } else if (act.kind === 'phonics' && typeof window.openPhonicsView === 'function') {
      window.openPhonicsView(act.tab || 'board');
    } else if (act.kind === 'writing' && typeof window.openWritingStudio === 'function') {
      window.openWritingStudio({ topicId: act.topicId, mode: act.mode });
    } else if (act.kind === 'talk' && typeof window.openTalkMission === 'function') {
      window.openTalkMission(act.missionId);
    } else if (act.kind === 'journey' && typeof window.openJourneyLevel === 'function') {
      window.openJourneyLevel(act.level, act.unitId);
    } else {
      openTopicDeck(act.topicId || TOPICS_DATA[0].id, 'learn', act.cardIndex);
    }
  });

  // CEFR Level Filter Pills inside Vocabulary Library
  document.querySelectorAll('#cefr-filter-bar [data-cefr]').forEach(btn => {
    btn.addEventListener('click', () => {
      playSoundEffect('pop');
      state.activeCefrFilter = btn.dataset.cefr;
      document.querySelectorAll('#cefr-filter-bar [data-cefr]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderTopicsGrid();
    });
  });

  // Quick Quiz button inside Vocabulary Library (respects active CEFR / age filter!)
  document.getElementById('btn-quick-quiz-all').addEventListener('click', () => {
    playSoundEffect('pop');
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    const isLittle = typeof window.isLittleKidsMode === 'function' && window.isLittleKidsMode();
    let targetTopics = TOPICS_DATA;
    let label = 'Ôn Tập Tất Cả Chủ Đề';
    if (isLittle) {
      targetTopics = TOPICS_DATA.filter(t => t.level === 'Pre-A1');
      label = 'Ôn Tập Nhanh (Pre-A1 • Bé Nhỏ)';
    } else if (state.activeCefrFilter === 'age' && ag && ag.levels) {
      targetTopics = TOPICS_DATA.filter(t => ag.levels.includes(t.level));
      label = `Ôn Tập Hợp Tuổi (${ ag.levels.join('–') })`;
    } else if (state.activeCefrFilter && state.activeCefrFilter !== 'all') {
      targetTopics = TOPICS_DATA.filter(t => t.level === state.activeCefrFilter);
      label = `Ôn Tập Trình Độ ${ state.activeCefrFilter }`;
    }
    const pool = targetTopics.flatMap(t => t.cards);
    openTopicDeck((targetTopics[0] || TOPICS_DATA[0]).id, 'quiz');
    document.getElementById('current-topic-icon').textContent = '🎮';
    document.getElementById('current-topic-title').textContent = label;
    startTopicQuiz(pool);
  });

  // Sound toggle
  document.getElementById('btn-sound-toggle').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveProgress();
    updateHeaderAndMissionUI();
    if (state.soundEnabled) playSoundEffect('pop');
    else window.AnimalSounds?.stop();
  });

  // Mode tabs inside Flashcard Deck
  document.getElementById('tab-mode-learn').addEventListener('click', () => {
    playSoundEffect('pop');
    switchMode('learn');
  });

  const tabMont = document.getElementById('tab-mode-montessori');
  if (tabMont) {
    tabMont.addEventListener('click', () => {
      playSoundEffect('pop');
      switchMode('montessori');
    });
  }

  document.getElementById('tab-mode-quiz').addEventListener('click', () => {
    playSoundEffect('pop');
    switchMode('quiz');
  });

  // Flashcard 3D flip interactions
  const flashcard3d = document.getElementById('flashcard-3d');
  flashcard3d.addEventListener('click', e => {
    if (e.target.closest('button')) return;
    flipFlashcard();
  });

  flashcard3d.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      flipFlashcard();
    }
  });

  document.getElementById('btn-toggle-flip').addEventListener('click', flipFlashcard);

  // Audio & Pronunciation Mic controls on card
  document.getElementById('btn-speak-normal').addEventListener('click', e => {
    e.stopPropagation();
    const card = getCurrentTopic().cards[state.currentCardIndex];
    if (card) speakEnglish(card.en, 0.9);
  });

  document.getElementById('btn-speak-slow').addEventListener('click', e => {
    e.stopPropagation();
    const card = getCurrentTopic().cards[state.currentCardIndex];
    if (card) speakEnglish(card.en, 0.55);
  });

  document.getElementById('btn-speak-spell').addEventListener('click', e => {
    e.stopPropagation();
    const card = getCurrentTopic().cards[state.currentCardIndex];
    if (card) spellWordOutLoud(card.en);
  });

  document.getElementById('btn-speak-practice-card')?.addEventListener('click', e => {
    e.stopPropagation();
    const card = getCurrentTopic().cards[state.currentCardIndex];
    if (card) startFlashcardMicPractice(card.en, false, 'card-mic-feedback', 'btn-speak-practice-card');
  });

  document.getElementById('btn-speak-sentence').addEventListener('click', e => {
    e.stopPropagation();
    const card = getCurrentTopic().cards[state.currentCardIndex];
    if (card) speakEnglish(card.exampleEn, 0.85);
  });

  document.getElementById('btn-speak-practice-sentence')?.addEventListener('click', e => {
    e.stopPropagation();
    const card = getCurrentTopic().cards[state.currentCardIndex];
    if (card) startFlashcardMicPractice(card.exampleEn, true, 'card-sent-mic-feedback', 'btn-speak-practice-sentence');
  });

  // Prev / Next Card Arrows + Keyboard Arrows
  document.getElementById('btn-prev-card').addEventListener('click', () => navigateCard(-1));
  document.getElementById('btn-next-card').addEventListener('click', () => navigateCard(1));

  window.addEventListener('keydown', e => {
    const inFlashcardView = document.getElementById('view-flashcard').classList.contains('active');
    if (!inFlashcardView || state.activeMode !== 'learn') return;
    if (e.key === 'ArrowRight') navigateCard(1);
    if (e.key === 'ArrowLeft') navigateCard(-1);
  });

  // Mark as Learned button
  document.getElementById('btn-mark-learned').addEventListener('click', toggleMarkCardLearned);

  // Quiz Buttons
  document.getElementById('btn-quiz-replay').addEventListener('click', () => {
    if (state.quiz.currentAnswer) {
      speakEnglish(state.quiz.currentAnswer.en, 0.85);
    }
  });

  document.getElementById('btn-quiz-show-word').addEventListener('click', () => {
    document.getElementById('quiz-word-reveal').classList.remove('hidden');
  });

  document.getElementById('btn-quiz-next').addEventListener('click', () => {
    playSoundEffect('pop');
    if (state.quiz.currentIndex < state.quiz.pool.length - 1) {
      state.quiz.currentIndex += 1;
      renderQuizQuestion();
    } else {
      startTopicQuiz(getCurrentTopic().cards);
    }
  });

  // Roadmap Modal
  const roadmapModal = document.getElementById('roadmap-modal');
  const openRoadmap = () => {
    playSoundEffect('pop');
    roadmapModal.classList.remove('hidden');
  };
  const closeRoadmap = () => {
    playSoundEffect('pop');
    roadmapModal.classList.add('hidden');
  };

  document.getElementById('btn-roadmap-modal').addEventListener('click', openRoadmap);
  document.getElementById('btn-close-roadmap').addEventListener('click', closeRoadmap);
  document.getElementById('btn-ok-roadmap').addEventListener('click', closeRoadmap);

  document.getElementById('btn-reset-progress').addEventListener('click', () => {
    const runReset = () => {
      const prof = typeof window.getActiveProfile === 'function' ? window.getActiveProfile() : null;
      const profName = (prof && prof.name) ? prof.name : 'bé hiện tại';
      if (!window.confirm(`Đặt lại toàn bộ sao, từ vựng, ôn tập và nhà trên cây của "${ profName }"?\n\nHành động này không thể hoàn tác.`)) {
        return;
      }
      state.stars = 0;
      state.learnedIds.clear();
      state.learnedLetters.clear();
      state.tracedLetters.clear();
      state.spokenIds.clear();
      state.writingCompleted.clear();
      state.completedEpisodes.clear();
      state.completedBooks.clear();
      state.completedTalkMissions.clear();
      state.journey = { completedSteps: {}, completedUnits: [], activeLevel: null, selectedUnitId: null, current: null };
      state.lastActivity = null;
      state.srs = {
        cards: {},
        stats: { todayDate: '', reviewedToday: 0, newToday: 0, streakDays: 0, lastStudyDate: null, totalReviews: 0, dailyNewLimit: 20 }
      };
      state.milestones = { results: {}, placement: null };
      state.quest = { days: [], stickersSeen: [] };
      state.treehouse = {
        starsSpent: 0,
        ownedItems: [],
        activeMascot: 'leo',
        equippedAccessory: null,
        placedDecor: [],
        placedPets: []
      };
      state.activityLog = {};
      state.scavenger = { completedOffline: [], capturedWords: [] };
      state.speechStats = { totalAttempts: 0, totalScore: 0, weakWords: {} };
      state.bedtimeStats = { pagesListened: 0, vocabListened: 0 };
      state.deck = { topicId: null, places: {} };
      _lastLoggedStars = 0;
      _lastLoggedLearned = 0;
      saveProgress();
      updateHeaderAndMissionUI();
      renderRecentActivityCard();
      renderTopicsGrid();
      if (typeof window.refreshPhonicsUI === 'function') window.refreshPhonicsUI();
      if (typeof window.refreshBooksUI === 'function') window.refreshBooksUI();
      if (typeof window.refreshTalkUI === 'function') window.refreshTalkUI();
      if (typeof window.refreshWritingUI === 'function') window.refreshWritingUI();
      if (typeof window.refreshJourneyUI === 'function') window.refreshJourneyUI();
      if (typeof window.refreshSrsUI === 'function') window.refreshSrsUI();
      if (typeof window.refreshMilestonesUI === 'function') window.refreshMilestonesUI();
      if (typeof window.refreshStoriesUI === 'function') window.refreshStoriesUI();
      if (typeof window.refreshQuestUI === 'function') window.refreshQuestUI();
      if (typeof window.refreshTreehouseUI === 'function') window.refreshTreehouseUI();
      if (typeof window.refreshParentDashboardUI === 'function') window.refreshParentDashboardUI();
      if (typeof window.refreshScavengerUI === 'function') window.refreshScavengerUI();
      if (typeof window.refreshGamesUI === 'function') window.refreshGamesUI(true);
      if (typeof window.refreshLittleModeUI === 'function') window.refreshLittleModeUI();
      closeRoadmap();
    };

    if (typeof window.requireParentGate === 'function') {
      window.requireParentGate(runReset, {
        title: '🔄 Đặt Lại Tiến Độ Học',
        subtitle: 'Xác nhận Phụ huynh trước khi xóa tiến độ của bé hiện tại.'
      });
    } else {
      runReset();
    }
  });
}

function bindVocabSearch() {
  const input = document.getElementById('vocab-search-input');
  const resultsBox = document.getElementById('vocab-search-results');
  const clearBtn = document.getElementById('btn-clear-search');
  if (!input || !resultsBox) return;

  const renderSearch = () => {
    const q = input.value.trim().toLowerCase();
    if (clearBtn) clearBtn.classList.toggle('hidden', q.length === 0);

    if (q.length < 2) {
      resultsBox.classList.add('hidden');
      resultsBox.innerHTML = '';
      return;
    }

    const matches = [];
    for (const topic of TOPICS_DATA) {
      for (let idx = 0; idx < topic.cards.length; idx++) {
        const card = topic.cards[idx];
        if (card.en.toLowerCase().includes(q) || card.vi.toLowerCase().includes(q)) {
          matches.push({ topic, card, idx });
          if (matches.length >= 12) break;
        }
      }
      if (matches.length >= 12) break;
    }

    resultsBox.classList.remove('hidden');
    if (matches.length === 0) {
      resultsBox.innerHTML = '<div class="search-empty">Không tìm thấy từ phù hợp. Bé thử gõ từ khác nhé! 🔍</div>';
      return;
    }

    resultsBox.innerHTML = '';
    matches.forEach(({ topic, card, idx }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-result-item';
      btn.innerHTML = `
        <span class="sri-emoji">${ window.renderCardArtHTML?.(card, 'compact') || card.emoji }</span>
        <div class="sri-text">
          <strong>${ card.en }</strong>
          <span>${ card.vi } • <em>${ topic.titleVi } (${ topic.level || 'A1' })</em></span>
        </div>
        <span class="sri-go">Mở thẻ ➔</span>
      `;
      btn.addEventListener('click', () => {
        playSoundEffect('pop');
        input.value = '';
        resultsBox.classList.add('hidden');
        if (clearBtn) clearBtn.classList.add('hidden');
        openTopicDeck(topic.id, 'learn', idx);
      });
      resultsBox.appendChild(btn);
    });
  };

  input.addEventListener('input', renderSearch);
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      renderSearch();
      input.focus();
    });
  }
}

// Preload SpeechSynthesis voices on browsers that load them asynchronously
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

document.addEventListener('DOMContentLoaded', () => {
  loadProgress();
  updateHeaderAndMissionUI();
  renderRecentActivityCard();
  renderTopicsGrid();
  bindEvents();
  bindVocabSearch();
});
