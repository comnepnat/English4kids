/**
 * English4Kids — Guided 50-Unit Adventure Map & 4-Skill Closed-Loop Curriculum (journey.js)
 * -----------------------------------------------------------------------------------------
 * Priority 1 Upgrade:
 *  - Organizes all 50 topics (2,500 words, Pre-A1 -> B2) into 50 sequential Adventure Units
 *    across 5 CEFR Worlds (10 Units per World).
 *  - Every Unit guides the learner through a balanced 5-Step 4-Skill Loop:
 *      1. 📚 Từ mới & Mẫu câu (Vocabulary + Core Sentence Grammar)
 *      2. 👂 Nghe & Tương tác (Interactive Story Episode or Topic Listening Game)
 *      3. 📖 Đọc sáng đèn (Karaoke Read-Aloud Picture Book)
 *      4. 🗣️ Phản xạ Nói (Roleplay Mission or Flashcard Pronunciation Mic)
 *      5. ✍️ Luyện Viết & Câu (Word Tracing / Sentence Scramble / Audio Dictation)
 *  - Drawn as a winding road, one world at a time: every Unit is a sign with its 5 steps as round stops below it.
 *    The next lesson glows; a stop opens a small card with the start button.
 *  - Flexible Unlock: every stop can be opened at any time, unless the parents keep the order (focus-mode.js).
 *  - Persistent Guided Step Bar (#journey-active-bar) when inside an activity launched from the Map.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);

  const WORLD_META = {
    'Pre-A1': {
      code: 'Pre-A1',
      icon: '🌱',
      worldName: 'Vùng Đất Mầm Xanh',
      ageHint: '4–6 tuổi • Chặng 1–10',
      place: 'hills',
      color: '#16A34A',
      border: '#4ADE80',
      bg: '#DCFCE7',
      desc: 'Làm quen từ vựng cốt lõi, giác quan Montessori, tô từ ngắn & mẫu câu giao tiếp đầu đời.'
    },
    'A1': {
      code: 'A1',
      icon: '🌿',
      worldName: 'Thung Lũng Khám Phá',
      ageHint: '6–8 tuổi (Starters) • Chặng 11–20',
      place: 'forest',
      color: '#0284C7',
      border: '#38BDF8',
      bg: '#E0F2FE',
      desc: 'Giao tiếp sinh hoạt hằng ngày, thời tiết, phương tiện, thực vật học & phản xạ câu hoàn chỉnh.'
    },
    'A2': {
      code: 'A2',
      icon: '🌳',
      worldName: 'Đảo Phiêu Lưu Kỳ Thú',
      ageHint: '8–10 tuổi (Movers/Flyers) • Chặng 21–30',
      place: 'beach',
      color: '#D97706',
      border: '#FBBF24',
      bg: '#FEF3C7',
      desc: 'Mở rộng mô tả cảm xúc, đại dương, vũ trụ, nghề nghiệp, châu lục & sắp xếp câu phức.'
    },
    'B1': {
      code: 'B1',
      icon: '🚀',
      worldName: 'Thành Phố Khoa Học',
      ageHint: '10–13 tuổi (PET) • Chặng 31–40',
      place: 'future',
      color: '#2563EB',
      border: '#60A5FA',
      bg: '#DBEAFE',
      desc: 'Khoa học công nghệ, sinh thái, du lịch thế giới, y học, lịch sử & diễn đạt quan điểm.'
    },
    'B2': {
      code: 'B2',
      icon: '🏆',
      worldName: 'Đỉnh Cao Học Thuật',
      ageHint: '13–15 tuổi (FCE) • Chặng 41–50',
      place: 'castle',
      color: '#7C3AED',
      border: '#A78BFA',
      bg: '#EDE9FE',
      desc: 'Tư duy phản biện, tranh biện học thuật, tâm lý, kinh tế, văn học & lãnh đạo toàn cầu.'
    }
  };

  /* Curated 1-to-1 curriculum pairing for all 50 topics */
  const UNIT_CURRICULUM_MAP = {
    // --- Pre-A1 (Units 1–10) ---
    animals:                   { storyIdx: 0,  listenMode: 'story', bookId: 'book_tortoise_hare', talkId: 'talk_hello',          writeMode: 'wordtrace' },
    fruits_veggies:            { storyIdx: 2,  listenMode: 'story', bookId: 'book_mimi_garden',   talkId: 'talk_fruit_shop',     writeMode: 'wordtrace' },
    family_people:             { storyIdx: 19, listenMode: 'story', bookId: 'book_rainy_tea',     talkId: 'talk_family_home',    writeMode: 'wordtrace' },
    body_health:               { storyIdx: 0,  listenMode: 'game',  gameName: 'balloon',          bookId: 'book_red_ball',       talkId: 'talk_hello',          writeMode: 'wordtrace' },
    colors_shapes:             { storyIdx: 1,  listenMode: 'story', bookId: 'book_red_ball',      talkId: 'talk_colors_toys',    writeMode: 'wordtrace' },
    numbers_time:              { storyIdx: 3,  listenMode: 'story', bookId: 'book_tortoise_hare', talkId: 'talk_fruit_shop',     writeMode: 'scramble'  },
    school:                    { storyIdx: 1,  listenMode: 'game',  gameName: 'match',            bookId: 'book_mimi_garden',    talkId: 'talk_colors_toys',    writeMode: 'wordtrace' },
    pre_a1_everyday:           { storyIdx: 2,  listenMode: 'game',  gameName: 'balloon',          bookId: 'book_rainy_tea',      talkId: 'talk_hello',          writeMode: 'scramble'  },
    pre_a1_montessori_sensory: { storyIdx: 18, listenMode: 'story', bookId: 'book_mimi_garden',   talkId: 'talk_colors_toys',    writeMode: 'scramble'  },
    pre_a1_practical_life:     { storyIdx: 19, listenMode: 'story', bookId: 'book_rainy_tea',     talkId: 'talk_family_home',    writeMode: 'scramble'  },

    // --- A1 (Units 11–20) ---
    food_drinks:      { storyIdx: 6,  listenMode: 'story', bookId: 'book_ant_grasshopper', talkId: 'talk_morning_routine', writeMode: 'scramble'  },
    clothes:          { storyIdx: 5,  listenMode: 'game',  gameName: 'sorting',            bookId: 'book_three_pigs',      talkId: 'talk_weather_play',    writeMode: 'dictation' },
    home:             { storyIdx: 5,  listenMode: 'story', bookId: 'book_three_pigs',      talkId: 'talk_morning_routine', writeMode: 'scramble'  },
    toys_play:        { storyIdx: 7,  listenMode: 'game',  gameName: 'balloon',            bookId: 'book_lost_puppy',      talkId: 'talk_pet_friend',      writeMode: 'wordtrace' },
    vehicles:         { storyIdx: 4,  listenMode: 'story', bookId: 'book_blue_lake',       talkId: 'talk_weather_play',    writeMode: 'scramble'  },
    nature_weather:   { storyIdx: 6,  listenMode: 'story', bookId: 'book_blue_lake',       talkId: 'talk_weather_play',    writeMode: 'scramble'  },
    actions_daily:    { storyIdx: 5,  listenMode: 'story', bookId: 'book_lost_puppy',      talkId: 'talk_doctor_visit',    writeMode: 'scramble'  },
    a1_sports_music:  { storyIdx: 7,  listenMode: 'story', bookId: 'book_ant_grasshopper', talkId: 'talk_pet_friend',      writeMode: 'dictation' },
    a1_nature_botany: { storyIdx: 20, listenMode: 'story', bookId: 'book_ant_grasshopper', talkId: 'talk_weather_play',    writeMode: 'scramble'  },
    a1_crafts_diy:    { storyIdx: 7,  listenMode: 'game',  gameName: 'match',              bookId: 'book_three_pigs',      talkId: 'talk_doctor_visit',    writeMode: 'dictation' },

    // --- A2 (Units 21–30) ---
    sea_bugs:                { storyIdx: 9,  listenMode: 'story', bookId: 'book_coral_reef',      talkId: 'talk_school',          writeMode: 'scramble'  },
    places:                  { storyIdx: 10, listenMode: 'game',  gameName: 'balloon',            bookId: 'book_red_riding_hood', talkId: 'talk_city_directions', writeMode: 'scramble'  },
    actions_play:            { storyIdx: 11, listenMode: 'game',  gameName: 'sentence',           bookId: 'book_little_kite',     talkId: 'talk_school',          writeMode: 'scramble'  },
    feelings:                { storyIdx: 11, listenMode: 'story', bookId: 'book_lion_mouse',      talkId: 'talk_school',          writeMode: 'scramble'  },
    opposites:               { storyIdx: 9,  listenMode: 'game',  gameName: 'match',              bookId: 'book_lion_mouse',      talkId: 'talk_cafe',            writeMode: 'dictation' },
    space_magic:             { storyIdx: 8,  listenMode: 'story', bookId: 'book_little_kite',     talkId: 'talk_school',          writeMode: 'scramble'  },
    a2_shopping_cooking:     { storyIdx: 10, listenMode: 'story', bookId: 'book_red_riding_hood', talkId: 'talk_cafe',            writeMode: 'scramble'  },
    a2_jobs_city:            { storyIdx: 10, listenMode: 'game',  gameName: 'sentence',           bookId: 'book_little_kite',     talkId: 'talk_city_directions', writeMode: 'dictation' },
    a2_geography_continents: { storyIdx: 21, listenMode: 'story', bookId: 'book_coral_reef',      talkId: 'talk_city_directions', writeMode: 'scramble'  },
    a2_math_geometry:        { storyIdx: 21, listenMode: 'game',  gameName: 'sorting',            bookId: 'book_coral_reef',      talkId: 'talk_cafe',            writeMode: 'dictation' },

    // --- B1 (Units 31–40) ---
    b1_science_tech:          { storyIdx: 14, listenMode: 'story', bookId: 'book_starlight_library', talkId: 'talk_eco_science', writeMode: 'scramble'  },
    b1_environment:           { storyIdx: 12, listenMode: 'story', bookId: 'book_green_valley',      talkId: 'talk_eco_science', writeMode: 'scramble'  },
    b1_lifestyle_travel:      { storyIdx: 13, listenMode: 'story', bookId: 'book_jack_beanstalk',    talkId: 'talk_dream_trip',  writeMode: 'scramble'  },
    b1_communication:         { storyIdx: 13, listenMode: 'game',  gameName: 'sentence',             bookId: 'book_starlight_library', talkId: 'talk_storybook', writeMode: 'dictation' },
    b1_health_medicine:       { storyIdx: 14, listenMode: 'game',  gameName: 'match',                bookId: 'book_green_valley',      talkId: 'talk_eco_science', writeMode: 'scramble'  },
    b1_media_arts:            { storyIdx: 13, listenMode: 'game',  gameName: 'balloon',              bookId: 'book_starlight_library', talkId: 'talk_storybook', writeMode: 'scramble'  },
    b1_work_finance:          { storyIdx: 14, listenMode: 'game',  gameName: 'sentence',             bookId: 'book_jack_beanstalk',    talkId: 'talk_dream_trip',  writeMode: 'dictation' },
    b1_history_culture:       { storyIdx: 13, listenMode: 'story', bookId: 'book_starlight_library', talkId: 'talk_dream_trip',  writeMode: 'scramble'  },
    b1_ecology_biology:       { storyIdx: 22, listenMode: 'story', bookId: 'book_green_valley',      talkId: 'talk_eco_science', writeMode: 'scramble'  },
    b1_inventors_engineering: { storyIdx: 14, listenMode: 'story', bookId: 'book_jack_beanstalk',    talkId: 'talk_storybook',   writeMode: 'dictation' },

    // --- B2 (Units 41–50) ---
    b2_critical_thinking:   { storyIdx: 16, listenMode: 'story', bookId: 'book_mind_choices',  talkId: 'talk_media_literacy', writeMode: 'scramble'  },
    b2_society_community:   { storyIdx: 17, listenMode: 'story', bookId: 'book_global_voices', talkId: 'talk_global_leader',  writeMode: 'scramble'  },
    b2_future_innovation:   { storyIdx: 15, listenMode: 'story', bookId: 'book_future_cities', talkId: 'talk_startup_pitch',  writeMode: 'scramble'  },
    b2_academic_debate:     { storyIdx: 17, listenMode: 'game',  gameName: 'sentence',           bookId: 'book_clockmaker',    talkId: 'talk_debate_ai',      writeMode: 'dictation' },
    b2_psychology_mind:     { storyIdx: 16, listenMode: 'game',  gameName: 'match',              bookId: 'book_mind_choices',  talkId: 'talk_media_literacy', writeMode: 'scramble'  },
    b2_economics_law:       { storyIdx: 17, listenMode: 'game',  gameName: 'sentence',           bookId: 'book_global_voices', talkId: 'talk_global_leader',  writeMode: 'dictation' },
    b2_earth_cosmos:        { storyIdx: 15, listenMode: 'game',  gameName: 'balloon',            bookId: 'book_future_cities', talkId: 'talk_startup_pitch',  writeMode: 'scramble'  },
    b2_academic_verbs:      { storyIdx: 23, listenMode: 'game',  gameName: 'sentence',           bookId: 'book_mind_choices',  talkId: 'talk_media_literacy', writeMode: 'dictation' },
    b2_literature_rhetoric: { storyIdx: 16, listenMode: 'story', bookId: 'book_clockmaker',    talkId: 'talk_debate_ai',      writeMode: 'scramble'  },
    b2_global_leadership:   { storyIdx: 23, listenMode: 'story', bookId: 'book_global_voices', talkId: 'talk_global_leader',  writeMode: 'scramble'  }
  };

  const STEP_KEYS = ['vocab', 'listen', 'read', 'speak', 'write'];

  let jUnitsCache = null;
  let activeHomeTab = 'journey'; // 'journey' | 'library'
  let guidedSession = null;      // { unitId, stepKey, stepNum, stepLabel }
  let shownProfileId = null;     // whose map is on the home page
  let bannerToastTimer = null;
  let initialized = false;

  /* ==========================================================================
     1. BUILD 50 JOURNEY UNITS & STATE HELPERS
     ========================================================================== */
  function getJourneyUnits() {
    if (jUnitsCache) return jUnitsCache;
    if (typeof TOPICS_DATA === 'undefined') return [];

    const levelOrder = ['Pre-A1', 'A1', 'A2', 'B1', 'B2'];
    const orderedTopics = [];
    levelOrder.forEach(lvl => {
      TOPICS_DATA.filter(t => t.level === lvl).forEach(t => orderedTopics.push(t));
    });

    jUnitsCache = orderedTopics.map((topic, idx) => {
      const unitNum = idx + 1;
      const unitId = `unit_${ String(unitNum).padStart(2, '0') }`;
      const cfg = UNIT_CURRICULUM_MAP[topic.id] || {
        storyIdx: 0,
        listenMode: 'story',
        bookId: 'book_red_ball',
        talkId: 'talk_hello',
        writeMode: 'scramble'
      };
      return {
        id: unitId,
        num: unitNum,
        worldIdx: (idx % 10) + 1,
        level: topic.level || 'Pre-A1',
        topicId: topic.id,
        icon: topic.icon || '🌟',
        titleVi: topic.titleVi,
        titleEn: topic.titleEn,
        description: topic.description,
        theme: topic.theme || {},
        storyIdx: cfg.storyIdx,
        listenMode: cfg.listenMode || 'story',
        gameName: cfg.gameName || 'balloon',
        bookId: cfg.bookId,
        talkId: cfg.talkId,
        writeMode: cfg.writeMode || 'scramble'
      };
    });
    return jUnitsCache;
  }

  window.getJourneyUnits = getJourneyUnits;

  function ensureJourneyState() {
    if (typeof state === 'undefined') {
      return { completedSteps: {}, completedUnits: [], activeLevel: null, selectedUnitId: null, current: null };
    }
    if (!state.journey || typeof state.journey !== 'object') {
      state.journey = { completedSteps: {}, completedUnits: [], activeLevel: null, selectedUnitId: null, current: null };
    }
    if (!state.journey.completedSteps || typeof state.journey.completedSteps !== 'object') {
      state.journey.completedSteps = {};
    }
    if (!Array.isArray(state.journey.completedUnits)) {
      state.journey.completedUnits = [];
    }
    return state.journey;
  }

  function getRecommendedWorldLevel() {
    if (typeof state !== 'undefined' && state.milestones && state.milestones.placement && state.milestones.placement.recommendedLevel) {
      const rec = state.milestones.placement.recommendedLevel;
      if (WORLD_META[rec]) return rec;
    }
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    if (ag) {
      if (ag.defaultCefr && WORLD_META[ag.defaultCefr]) return ag.defaultCefr;
      if (Array.isArray(ag.levels) && ag.levels[0] && WORLD_META[ag.levels[0]]) return ag.levels[0];
    }
    return 'Pre-A1';
  }

  function getActiveWorldLevel() {
    const j = ensureJourneyState();
    if (j.activeLevel && WORLD_META[j.activeLevel]) return j.activeLevel;
    const rec = getRecommendedWorldLevel();
    j.activeLevel = rec;
    return rec;
  }

  function isStepCompleted(unit, stepKey) {
    const j = ensureJourneyState();
    const explicitList = Array.isArray(j.completedSteps[unit.id]) ? j.completedSteps[unit.id] : [];
    if (explicitList.includes(stepKey)) return true;

    // Topic-unique automatic completion detection so natural learning also lights up the map!
    if (typeof state !== 'undefined') {
      const topicObj = typeof TOPICS_DATA !== 'undefined' ? TOPICS_DATA.find(t => t.id === unit.topicId) : null;
      if (stepKey === 'vocab' && topicObj && state.learnedIds instanceof Set) {
        const learnedInTopic = topicObj.cards.filter(c => state.learnedIds.has(c.id)).length;
        if (learnedInTopic >= 5) return true;
      }
      if (stepKey === 'speak' && topicObj && state.spokenIds instanceof Set) {
        const spokenInTopic = topicObj.cards.filter(c => state.spokenIds.has(c.id)).length;
        if (spokenInTopic >= 2) return true;
      }
      if (stepKey === 'write' && state.writingCompleted instanceof Set) {
        if (state.writingCompleted.has(`topic:${ unit.topicId }`)) return true;
      }
    }
    return false;
  }

  function getUnitCompletedStepCount(unit) {
    return STEP_KEYS.filter(k => isStepCompleted(unit, k)).length;
  }

  function isUnitCompleted(unit) {
    const j = ensureJourneyState();
    if (j.completedUnits.includes(unit.id)) return true;
    return getUnitCompletedStepCount(unit) === STEP_KEYS.length;
  }

  function getActiveUnitForLevel(levelId) {
    const units = getJourneyUnits().filter(u => u.level === levelId);
    if (!units.length) return null;
    const j = ensureJourneyState();
    if (j.selectedUnitId) {
      const found = units.find(u => u.id === j.selectedUnitId);
      if (found) return found;
    }
    // First incomplete unit in this world, or last unit if all 10 are complete
    const firstIncomplete = units.find(u => !isUnitCompleted(u)) || units[0];
    j.selectedUnitId = firstIncomplete.id;
    return firstIncomplete;
  }

  /** The lesson that comes next: { unit, stepKey }, or null when the whole road is done. */
  function getNextLesson() {
    const units = getJourneyUnits();
    const start = window.FocusMode?.startUnitId?.();
    const todo = u => !isUnitCompleted(u);
    // The step the child opened last and did not finish, whatever world is on the screen
    const { current } = ensureJourneyState();
    const begun = !start && current && units.find(u => u.id === current.unitId);
    if (begun && todo(begun) && STEP_KEYS.includes(current.stepKey) && !isStepCompleted(begun, current.stepKey)) {
      return { unit: begun, stepKey: current.stepKey };
    }
    const from = start ? units.findIndex(u => u.id === start) : units.indexOf(begun || getActiveUnitForLevel(getActiveWorldLevel()));
    // The parents' order never leads back to units they skipped; without it the skipped ones come last
    const unit = units.slice(Math.max(0, from)).find(todo) || (start ? null : units.find(todo));
    return unit ? { unit, stepKey: STEP_KEYS.find(k => !isStepCompleted(unit, k)) } : null;
  }

  /** Has the child done or opened any step yet? */
  function isUnderway() {
    const j = ensureJourneyState();
    return Boolean(j.current || j.completedUnits.length || Object.values(j.completedSteps).some(list => list.length) || getJourneyUnits().some(getUnitCompletedStepCount));
  }

  /** 'open', or why a step has to wait while the parents keep the order: 'ahead' of the lesson, or a film or game to 'play' again. */
  function stepAccess(unit, stepKey, next = getNextLesson()) {
    if (!window.FocusMode?.keepsOrder()) return 'open';
    if (isUnitCompleted(unit) || isStepCompleted(unit, stepKey)) {
      return stepKey === 'listen' && window.FocusMode.isLocked() ? 'play' : 'open';
    }
    return next && next.unit.id === unit.id && next.stepKey === stepKey ? 'open' : 'ahead';
  }

  function getStepDetails(unit) {
    const topicObj = typeof TOPICS_DATA !== 'undefined' ? TOPICS_DATA.find(t => t.id === unit.topicId) : null;
    const learnedCount = (topicObj && typeof state !== 'undefined' && state.learnedIds)
      ? topicObj.cards.filter(c => state.learnedIds.has(c.id)).length
      : 0;

    const storyEp = (typeof STORY_EPISODES !== 'undefined' && STORY_EPISODES[unit.storyIdx])
      ? STORY_EPISODES[unit.storyIdx]
      : null;
    const bookObj = typeof BOOKS_DATA !== 'undefined'
      ? BOOKS_DATA.find(b => b.id === unit.bookId)
      : null;
    const talkList = typeof TALK_MISSIONS !== 'undefined' ? TALK_MISSIONS : (window.TALK_MISSIONS || []);
    const talkObj = talkList.find(m => m.id === unit.talkId) || null;

    const gameTitleMap = {
      balloon: 'Bắt Bóng Nghe Từ',
      sorting: 'Giỏ Phân Loại Montessori',
      match: 'Nối Hình & Chữ',
      sentence: 'Nghe & Ghép Câu Giao Tiếp',
      memory: 'Lật Thẻ Trí Nhớ'
    };

    const writeTitleMap = {
      wordtrace: 'Tập Tô Từ Ngắn Có Dẫn Nét',
      scramble: 'Sắp Xếp Từ Thành Câu',
      dictation: 'Nghe & Viết Chính Tả'
    };

    return [
      {
        key: 'vocab',
        num: 1,
        skillTag: 'Từ vựng & Ngữ pháp',
        icon: '📚',
        title: `10 Từ cốt lõi: ${ unit.titleVi }`,
        sub: `Đã thuộc ${ learnedCount }/${ topicObj ? topicObj.cards.length : 50 } từ • Khung mẫu câu chủ đề`,
        cta: 'Học thẻ từ ➔'
      },
      {
        key: 'listen',
        num: 2,
        skillTag: 'Kỹ năng Nghe',
        icon: unit.listenMode === 'story' ? '🎬' : '🎧',
        title: unit.listenMode === 'story' && storyEp
          ? `Phim: ${ storyEp.titleVi }`
          : `Game Nghe: ${ gameTitleMap[unit.gameName] || 'Bắt Bóng Nghe Từ' }`,
        sub: unit.listenMode === 'story' && storyEp
          ? `${ storyEp.num } • Chạm tương tác đa giác quan`
          : `Luyện phản xạ tai nghe đúng chủ đề ${ unit.titleVi }`,
        cta: unit.listenMode === 'story' ? 'Xem & Tương tác ➔' : 'Chơi luyện nghe ➔'
      },
      {
        key: 'read',
        num: 3,
        skillTag: 'Kỹ năng Đọc',
        icon: '📖',
        title: bookObj ? `Truyện: ${ bookObj.titleVi }` : 'Truyện Tranh Sáng Đèn',
        sub: bookObj ? `${ bookObj.titleEn } • Karaoke sáng đèn từng từ` : 'Đọc sáng đèn từng từ & hiểu câu chuyện',
        cta: 'Đọc truyện ➔'
      },
      {
        key: 'speak',
        num: 4,
        skillTag: 'Kỹ năng Nói',
        icon: '🎙️',
        title: talkObj ? `Hội thoại: ${ talkObj.titleVi }` : 'Phản Xạ Nói Cùng Micro',
        sub: talkObj ? `Nhập vai 4 lượt cùng nhân vật (${ talkObj.level })` : 'Luyện nói phát âm chuẩn nhận 3 sao',
        cta: 'Luyện nói ➔'
      },
      {
        key: 'write',
        num: 5,
        skillTag: 'Kỹ năng Viết',
        icon: '✍️',
        title: writeTitleMap[unit.writeMode] || 'Sắp Xếp Câu & Chính Tả',
        sub: `Thực hành viết từ & mẫu câu chủ đề ${ unit.titleVi }`,
        cta: 'Luyện viết ➔'
      }
    ];
  }

  /* ==========================================================================
     2. GUIDED STEP LAUNCHER & TOP FLOATING BAR (#journey-active-bar)
     ========================================================================== */
  function getActiveProfileId() {
    if (typeof window.getActiveProfile === 'function') {
      const prof = window.getActiveProfile();
      return prof && prof.id ? prof.id : null;
    }
    return null;
  }

  function launchUnitStep(unit, stepKey) {
    const access = stepAccess(unit, stepKey);
    if (access !== 'open') {
      window.FocusMode.explain(access);
      return;
    }
    if (!isStepCompleted(unit, stepKey)) {
      const j = ensureJourneyState();
      j.activeLevel = unit.level;
      j.selectedUnitId = unit.id;
      j.current = { unitId: unit.id, stepKey };
      if (typeof saveProgress === 'function') saveProgress();
    }

    const steps = getStepDetails(unit);
    const stepMeta = steps.find(s => s.key === stepKey) || steps[0];

    guidedSession = {
      unitId: unit.id,
      unitNum: unit.num,
      unitTitleVi: unit.titleVi,
      level: unit.level,
      stepKey: stepMeta.key,
      stepNum: stepMeta.num,
      stepTitle: stepMeta.title,
      skillTag: stepMeta.skillTag,
      listenMode: unit.listenMode,
      storyIdx: unit.storyIdx,
      gameName: unit.gameName,
      profileId: getActiveProfileId(),
      alreadyDone: isStepCompleted(unit, stepMeta.key),
      completed: false,
      starsEarned: 0,
      crownedNow: false,
      openedPlay: false
    };

    if (typeof window.recordActivity === 'function') {
      window.recordActivity({
        kind: 'journey',
        unitId: unit.id,
        level: unit.level,
        icon: unit.icon,
        title: `Chặng ${ unit.num }: ${ unit.titleVi } (${ unit.level })`,
        subtitle: `Đang học Bước ${ stepMeta.num }/5 • ${ stepMeta.skillTag }`
      });
    }

    if (stepKey === 'vocab') {
      // "Học lại" starts from the first card, an unfinished step from the card the child stopped at
      if (typeof openTopicDeck === 'function') openTopicDeck(unit.topicId, 'learn', guidedSession.alreadyDone ? 0 : undefined);
    } else if (stepKey === 'listen') {
      if (unit.listenMode === 'story' && typeof window.openStoryEpisode === 'function') {
        window.openStoryEpisode(unit.storyIdx);
      } else if (typeof window.openMiniGameForTopic === 'function') {
        window.openMiniGameForTopic(unit.gameName || 'balloon', unit.topicId);
      } else if (typeof window.openMiniGame === 'function') {
        window.openMiniGame(unit.gameName || 'balloon');
      }
    } else if (stepKey === 'read') {
      if (typeof window.openBookReader === 'function') {
        window.openBookReader(unit.bookId, 0);
      }
    } else if (stepKey === 'speak') {
      if (typeof window.openTalkMission === 'function') {
        window.openTalkMission(unit.talkId);
      } else if (typeof openTopicDeck === 'function') {
        openTopicDeck(unit.topicId, 'learn', 0);
      }
    } else if (stepKey === 'write') {
      if (typeof window.openWritingStudio === 'function') {
        window.openWritingStudio({ topicId: unit.topicId, mode: unit.writeMode });
      }
    }

    renderGuidedActiveBar();
  }

  function markGuidedStepDone() {
    if (!guidedSession || guidedSession.completed || guidedSession.alreadyDone) return;
    const currentProfId = getActiveProfileId();
    if (guidedSession.profileId && currentProfId && guidedSession.profileId !== currentProfId) {
      guidedSession = null;
      renderGuidedActiveBar();
      return;
    }

    const units = getJourneyUnits();
    const unit = units.find(u => u.id === guidedSession.unitId);
    if (!unit) {
      guidedSession = null;
      renderGuidedActiveBar();
      return;
    }

    const j = ensureJourneyState();
    if (!Array.isArray(j.completedSteps[unit.id])) {
      j.completedSteps[unit.id] = [];
    }

    let starsEarned = 0;
    if (!j.completedSteps[unit.id].includes(guidedSession.stepKey)) {
      j.completedSteps[unit.id].push(guidedSession.stepKey);
      starsEarned += 3;
    }

    // Check if all 5 steps of this Unit are now complete!
    let crownedNow = false;
    if (getUnitCompletedStepCount(unit) >= STEP_KEYS.length && !j.completedUnits.includes(unit.id)) {
      j.completedUnits.push(unit.id);
      starsEarned += 10;
      crownedNow = true;

      // Auto-advance selectedUnitId to the next unit in this level (or next level)
      const nextUnit = units.find(u => u.num === unit.num + 1);
      if (nextUnit) {
        j.activeLevel = nextUnit.level;
        j.selectedUnitId = nextUnit.id;
      }
    } else {
      j.activeLevel = unit.level;
      j.selectedUnitId = unit.id;
    }

    if (starsEarned > 0 && typeof state !== 'undefined') {
      state.stars = (state.stars || 0) + starsEarned;
    }
    const openedPlay = Boolean(window.FocusMode?.recordStep(unit.id, guidedSession.stepKey));
    if (typeof saveProgress === 'function') saveProgress();
    if (typeof updateHeaderAndMissionUI === 'function') updateHeaderAndMissionUI();

    if (crownedNow) {
      if (typeof playSoundEffect === 'function') playSoundEffect('star');
      if (typeof launchConfettiBurst === 'function') launchConfettiBurst();
      if (typeof window.speakEnglish === 'function') {
        setTimeout(() => window.speakEnglish(`Hooray! Unit ${ unit.num } completed!`, 0.95), 180);
      }
    }

    guidedSession.completed = true;
    guidedSession.starsEarned = starsEarned;
    guidedSession.crownedNow = crownedNow;
    guidedSession.openedPlay = openedPlay;
    if (openedPlay) window.FocusMode.refresh(); // the padlocks go at once
    renderGuidedActiveBar();
  }

  function checkGuidedVocabStep() {
    if (!guidedSession || guidedSession.completed || guidedSession.alreadyDone) return;
    if (guidedSession.stepKey !== 'vocab') return;
    const currentProfId = getActiveProfileId();
    if (guidedSession.profileId && currentProfId && guidedSession.profileId !== currentProfId) return;
    const unit = getJourneyUnits().find(u => u.id === guidedSession.unitId);
    if (unit && isStepCompleted(unit, 'vocab')) {
      markGuidedStepDone();
    }
  }

  window.notifyJourneyActivityDone = function (kind, info = {}) {
    if (!guidedSession || guidedSession.completed || guidedSession.alreadyDone) return;
    const currentProfId = getActiveProfileId();
    if (guidedSession.profileId && currentProfId && guidedSession.profileId !== currentProfId) return;

    const unit = getJourneyUnits().find(u => u.id === guidedSession.unitId);
    if (!unit) return;

    let matched = false;
    if (guidedSession.stepKey === 'listen') {
      if (unit.listenMode === 'story' && kind === 'story') {
        matched = info.storyIdx === unit.storyIdx;
      } else if (unit.listenMode === 'game' && kind === 'game') {
        matched = info.gameName === unit.gameName && info.topicId === unit.topicId && Number(info.rating) >= 1;
      }
    } else if (guidedSession.stepKey === 'read' && kind === 'book') {
      matched = info.bookId === unit.bookId;
    } else if (guidedSession.stepKey === 'speak' && kind === 'talk') {
      matched = info.talkId === unit.talkId;
    } else if (guidedSession.stepKey === 'write' && kind === 'writing') {
      matched = info.topicId === unit.topicId;
    }

    if (matched) {
      markGuidedStepDone();
    }
  };

  function showJourneyCelebrationBanner(msg) {
    const toast = $('journey-toast-banner');
    if (!toast) return;
    if (bannerToastTimer) clearTimeout(bannerToastTimer);
    toast.textContent = msg;
    toast.classList.remove('hidden');
    bannerToastTimer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 6000);
  }

  function renderGuidedActiveBar() {
    const bar = $('journey-active-bar');
    if (!bar) return;

    const currentProfId = getActiveProfileId();
    if (guidedSession && guidedSession.profileId && currentProfId && guidedSession.profileId !== currentProfId) {
      guidedSession = null;
    }

    const homeActive = $('view-home')?.classList.contains('active');
    if (!guidedSession || homeActive) {
      bar.classList.add('hidden');
      return;
    }

    let statusText = '';
    let btnLabel = '🗺️ Về Lộ trình';
    if (guidedSession.completed) {
      statusText = guidedSession.crownedNow
        ? `👑 Chinh phục trọn Chặng ${ guidedSession.unitNum }! +${ guidedSession.starsEarned } ⭐`
        : `✅ Đã xong Bước ${ guidedSession.stepNum }/5! +${ guidedSession.starsEarned } ⭐`;
      if (guidedSession.openedPlay) statusText += ' • Khu chơi đã mở!';
      btnLabel = '🗺️ Học bước tiếp ➔';
    } else if (guidedSession.alreadyDone) {
      statusText = `${ guidedSession.skillTag }: ${ guidedSession.stepTitle } • Ôn lại bước đã xong (không cộng thêm sao)`;
    } else {
      statusText = `${ guidedSession.skillTag }: ${ guidedSession.stepTitle } • Học xong là tự nhận +3 ⭐`;
    }

    bar.classList.remove('hidden');
    bar.innerHTML = `
      <div class="jab-left">
        <span class="jab-pill">🗺️ Chặng ${ guidedSession.unitNum } (${ guidedSession.level }) • Bước ${ guidedSession.stepNum }/5</span>
        <strong class="jab-title">${ statusText }</strong>
      </div>
      <div class="jab-actions">
        <button type="button" class="btn-jab-complete" id="btn-jab-complete">${ btnLabel }</button>
        <button type="button" class="btn-jab-dismiss" id="btn-jab-dismiss" title="Tắt thanh dẫn đường">✕</button>
      </div>
    `;

    $('btn-jab-complete')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
      if (typeof openView === 'function') openView('view-home');
      switchHomeMainTab('journey');
      scrollToLesson();
    });

    $('btn-jab-dismiss')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      guidedSession = null;
      bar.classList.add('hidden');
    });
  }

  /* ==========================================================================
     3. RENDER HOME ADVENTURE MAP (#home-pane-journey)
     ========================================================================== */
  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function renderPlacementBanner() {
    const box = $('journey-placement-card');
    if (!box) return;

    const placement = (typeof state !== 'undefined' && state.milestones && state.milestones.placement)
      ? state.milestones.placement
      : null;
    const prof = typeof window.getActiveProfile === 'function' ? window.getActiveProfile() : null;
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    const allUnits = getJourneyUnits();
    const doneUnitsCount = allUnits.filter(u => isUnitCompleted(u)).length;
    const safeName = prof ? escapeHtml(prof.name) : 'bé';

    const spendable = typeof window.getTreehouseSpendableStars === 'function'
      ? window.getTreehouseSpendableStars()
      : (typeof state !== 'undefined' ? state.stars : 0);

    if (!placement) {
      box.innerHTML = `
        <div class="jp-card is-onboarding">
          <div class="jp-left">
            <span class="jp-icon" aria-hidden="true">🧭</span>
            <div class="jp-copy">
              <strong>Định vị đúng Chặng cho ${ safeName } (${ ag ? ag.label : '4–15 tuổi' })</strong>
              <p>Làm bài Kiểm tra xếp chặng nhanh 2 phút để Leo mở sẵn vùng đất vừa sức nhất — hoặc bé chọn chặng bất kỳ trên bản đồ!</p>
            </div>
          </div>
          <div class="jp-actions">
            <button type="button" class="btn-jp-treehouse" id="journey-treehouse-pill">🌳 Nhà Trên Cây (${ spendable } ⭐)</button>
            <button type="button" class="btn-jp-start" id="btn-journey-start-placement">🧭 Kiểm tra xếp chặng (2 phút) ➔</button>
          </div>
        </div>
      `;
    } else {
      const rec = placement.recommendedLevel || 'Pre-A1';
      const wMeta = WORLD_META[rec] || WORLD_META['Pre-A1'];
      box.innerHTML = `
        <div class="jp-card is-placed">
          <div class="jp-left">
            <span class="jp-icon" aria-hidden="true">${ wMeta.icon }</span>
            <div class="jp-copy">
              <strong>Lộ trình của ${ safeName }: Gợi ý từ ${ rec } (${ wMeta.worldName }) • Đã chinh phục 👑 ${ doneUnitsCount }/50 chặng</strong>
              <p>Mỗi chặng gồm 5 bước khép kín đủ <strong>Nghe – Nói – Đọc – Viết &amp; Ngữ pháp</strong>. Bé có thể chuyển tự do giữa cả 50 chặng bất cứ lúc nào.</p>
            </div>
          </div>
          <div class="jp-actions">
            <button type="button" class="btn-jp-treehouse" id="journey-treehouse-pill">🌳 Nhà Trên Cây (${ spendable } ⭐)</button>
            <button type="button" class="btn-secondary-pill" id="btn-journey-start-placement">🔄 Thi lại xếp chặng</button>
          </div>
        </div>
      `;
    }

    $('journey-treehouse-pill')?.addEventListener('click', () => {
      if (typeof window.openTreehouseView === 'function') {
        window.openTreehouseView();
      }
    });

    $('btn-journey-start-placement')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof window.startPlacementExamDirectly === 'function') {
        window.startPlacementExamDirectly();
      } else if (typeof window.openMilestonesHub === 'function') {
        window.openMilestonesHub();
      }
    });
  }

  function renderWorldSelectorBar(activeLevel) {
    const bar = $('journey-world-bar');
    if (!bar) return;
    const allUnits = getJourneyUnits();
    const recLevel = getRecommendedWorldLevel();

    bar.innerHTML = Object.values(WORLD_META).map(w => {
      const unitsInWorld = allUnits.filter(u => u.level === w.code);
      const doneInWorld = unitsInWorld.filter(u => isUnitCompleted(u)).length;
      const isActive = w.code === activeLevel;
      const isRec = w.code === recLevel;
      return `
        <button type="button"
                class="journey-world-tab ${ isActive ? 'active' : '' } ${ doneInWorld === 10 ? 'is-complete' : '' }"
                data-jworld="${ w.code }"
                style="--jw-color:${ w.color }; --jw-border:${ w.border }; --jw-bg:${ w.bg };">
          <div class="jwt-top">
            <span class="jwt-icon">${ doneInWorld === 10 ? '👑' : w.icon }</span>
            <strong class="jwt-code">${ w.code }</strong>
            ${ isRec ? '<span class="jwt-fit">Gợi ý</span>' : '' }
          </div>
          <span class="jwt-name">${ w.worldName }</span>
          <span class="jwt-prog">${ doneInWorld } / ${ unitsInWorld.length } chặng</span>
        </button>
      `;
    }).join('');

    bar.querySelectorAll('[data-jworld]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        const lvl = btn.dataset.jworld;
        const j = ensureJourneyState();
        // Looking around in another world does not lose the place on the road
        const next = !j.current && isUnderway() && getNextLesson();
        if (next) j.current = { unitId: next.unit.id, stepKey: next.stepKey };
        j.activeLevel = lvl;
        j.selectedUnitId = null; // auto-pick first incomplete unit in that world
        if (typeof saveProgress === 'function') saveProgress();
        renderJourneyMap();
      });
    });
  }

  /* Where the stops of a unit stand, in % of the width: out to one side and back, the next unit to the other side */
  const LANES = [50, 75, 50, 25, 50];
  const STOP_COLORS = { vocab: '#FFC83D', listen: '#FF9DB8', read: '#7CCBE8', speak: '#7ED0AE', write: '#FFB27A' };
  const STOP_ICONS = { vocab: 'cards', listen: 'film', read: 'story', speak: 'talk', write: 'write' };
  const STOP_NAMES = { vocab: 'Từ mới', listen: 'Nghe', read: 'Đọc', speak: 'Nói', write: 'Viết' };
  const FRIENDS = ['mimi', 'toby', 'lulu', 'duck', 'cat', 'leo', 'dog', 'bear', 'frog', 'tiger'];

  let currentStopWatcher = null;

  const art = (what, name) => window.StorybookArt?.[what]?.(name) || '';
  const stopIcon = (unit, key) => art('icon', key === 'listen' && unit.listenMode === 'game' ? 'game' : STOP_ICONS[key]);
  const laneOf = (unit, i) => (unit.worldIdx % 2 ? LANES[i] : 100 - LANES[i]);
  const patternOf = unit => window.getTopicSentencePattern?.(unit.topicId) || null;

  /** Half of the road between two stops: from the edge of the row `in` to the stop, or from the stop `out` to the edge. */
  function roadHtml(part, x, other, done) {
    const side = other === x ? 'is-straight' : other > x ? 'is-right' : 'is-left';
    return `<span class="jm-road is-${ part } ${ side } ${ done ? 'is-done' : '' }" style="--from:${ Math.min(x, (x + other) / 2) }%;--span:${ Math.abs(x - other) / 2 }%" aria-hidden="true"></span>`;
  }

  function stopHtml(unit, key, i, next) {
    const done = isUnitCompleted(unit) || isStepCompleted(unit, key);
    const isNext = Boolean(next) && next.unit.id === unit.id && next.stepKey === key;
    const locked = stepAccess(unit, key, next) !== 'open';
    const x = laneOf(unit, i);
    const look = isNext ? 'is-next' : done ? 'is-done' : 'is-todo';
    const status = done ? 'đã xong' : isNext ? 'bài tiếp theo' : locked ? 'chưa mở' : 'chưa học';
    return `
      <li class="jm-stop" style="--x:${ x }%">
        ${ roadHtml('in', x, i ? laneOf(unit, i - 1) : x, done || isNext) }
        ${ roadHtml('out', x, i < STEP_KEYS.length - 1 ? laneOf(unit, i + 1) : x, done) }
        ${ i === 1 ? `<span class="jm-friend" aria-hidden="true">${ art('figure', FRIENDS[(unit.num - 1) % FRIENDS.length]) }</span>` : '' }
        <button type="button" class="jm-node ${ look } ${ locked ? 'is-locked' : '' }" data-junit="${ unit.id }" data-jstep="${ key }"
                aria-haspopup="dialog" aria-label="Chặng ${ unit.num }, bước ${ i + 1 }: ${ STOP_NAMES[key] }, ${ status }" ${ isNext ? 'aria-current="step"' : '' }>
          ${ isNext ? '<span class="jm-here">Học nào!</span>' : '' }
          <span class="jm-disc" style="--c:${ STOP_COLORS[key] }">
            ${ stopIcon(unit, key) }
            ${ done ? '<i class="jm-badge is-done">✔</i>' : locked ? `<i class="jm-badge">${ art('sign', '🔒') }</i>` : '' }
          </span>
          <span class="jm-label">${ STOP_NAMES[key] }</span>
        </button>
      </li>`;
  }

  function unitHtml(unit, next) {
    const done = isUnitCompleted(unit);
    const pat = patternOf(unit);
    return `
      <section class="jm-unit ${ done ? 'is-done' : '' }" aria-label="Chặng ${ unit.num }: ${ unit.titleVi }">
        <header class="jm-sign">
          <span class="jm-sign-icon">${ done ? '👑' : (window.StoryLook?.topicIcon?.(unit.topicId) || unit.icon) }</span>
          <div class="jm-sign-copy">
            <small>Chặng ${ unit.num } • ${ done ? 'Đã xong' : `${ getUnitCompletedStepCount(unit) }/5 bước` }</small>
            <strong>${ unit.titleVi }</strong>
            ${ pat ? `<span>${ pat.formula }</span>` : '' }
          </div>
          ${ pat ? `<button type="button" class="jm-say" data-jsay="${ unit.id }" aria-label="Nghe mẫu câu của chặng ${ unit.num }">🔊</button>` : '' }
        </header>
        <ol>${ STEP_KEYS.map((key, i) => stopHtml(unit, key, i, next)).join('') }</ol>
      </section>`;
  }

  function renderRoad(level) {
    const map = $('journey-map');
    if (!map) return;
    const meta = WORLD_META[level] || WORLD_META['Pre-A1'];
    const units = getJourneyUnits().filter(u => u.level === level);
    const next = getNextLesson();
    const allDone = units.every(isUnitCompleted);

    map.style.setProperty('--jm-color', meta.color);
    map.innerHTML = `
      <div class="jm-scene" aria-hidden="true">${ art('placeStill', meta.place) }</div>
      <div class="jm-path">
        <div class="jm-world"><strong>${ meta.icon } ${ meta.worldName }</strong><span>${ meta.desc }</span></div>
        ${ units.map(u => unitHtml(u, next)).join('') }
        <div class="jm-end">
          <button type="button" class="jm-node ${ allDone ? 'is-done' : 'is-todo' }" id="btn-jm-exam">
            <span class="jm-disc" style="--c:#FFC83D">${ art('icon', 'medal') }</span>
            <span class="jm-label">Thi vượt mốc ${ level }</span>
          </button>
        </div>
      </div>
      <div class="jm-bar">
        <button type="button" class="jm-find hidden" id="btn-jm-find" aria-label="Về bài đang học">📍</button>
        <button type="button" class="btn-jus-primary" id="btn-jus-continue-next">${ next
          ? `▶ Học tiếp: Chặng ${ next.unit.num } • ${ STOP_NAMES[next.stepKey] }`
          : '👑 Bé đã đi hết bản đồ!' }</button>
      </div>`;

    $('btn-jus-continue-next').addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      openNextLesson();
    });
    $('btn-jm-exam').addEventListener('click', () => window.openMilestonesHub?.());
    $('btn-jm-find').addEventListener('click', () => scrollToLesson());
    map.querySelectorAll('[data-jstep]').forEach(btn => btn.addEventListener('click', () => {
      openStopCard(units.find(u => u.id === btn.dataset.junit), btn.dataset.jstep);
    }));
    map.querySelectorAll('[data-jsay]').forEach(btn => btn.addEventListener('click', () => {
      const pat = patternOf(units.find(u => u.id === btn.dataset.jsay));
      if (pat && typeof window.speakEnglish === 'function') window.speakEnglish(pat.en, 0.88);
    }));
    watchCurrentStop(Boolean(next));
  }

  /** The 📍 button shows up while the current stop is off the screen, or in another world. */
  function watchCurrentStop(hasNext) {
    currentStopWatcher?.disconnect();
    currentStopWatcher = null;
    const find = $('btn-jm-find');
    const node = document.querySelector('#journey-map .jm-node.is-next');
    if (!find || !hasNext) return;
    if (!node) find.classList.remove('hidden');
    else if (typeof IntersectionObserver === 'function') {
      currentStopWatcher = new IntersectionObserver(([entry]) => find.classList.toggle('hidden', entry.isIntersecting));
      currentStopWatcher.observe(node);
    }
  }

  /** Shows the world of the next lesson with its stop in the middle of the screen. */
  function scrollToLesson({ behavior = 'smooth' } = {}) {
    const next = getNextLesson();
    if (next) {
      const j = ensureJourneyState();
      j.activeLevel = next.unit.level;
      j.selectedUnitId = next.unit.id;
      renderJourneyMap();
    }
    const target = document.querySelector('#journey-map .jm-node.is-next') || $('journey-map');
    target?.scrollIntoView({ behavior, block: next ? 'center' : 'start' });
  }

  /** The map comes up at the stop where the child is; a child who has not begun sees the page from the top. */
  function showLessonPlace() {
    if (activeHomeTab !== 'journey' || !$('view-home')?.classList.contains('active') || !$('home-pane-journey')?.offsetParent) return;
    if (isUnderway()) scrollToLesson({ behavior: 'instant' });
  }

  /** At the start the page still grows while its pictures and letters load, so the place is found again after that. */
  function showLessonPlaceAtStart() {
    let touched = false;
    const touch = () => { touched = true; };
    const signs = ['pointerdown', 'wheel', 'keydown'];
    signs.forEach(sign => window.addEventListener(sign, touch, { once: true, passive: true }));
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    setTimeout(showLessonPlace); // after little-mode.js has put its own page up
    window.addEventListener('load', () => setTimeout(() => {
      if (!touched) showLessonPlace();
      signs.forEach(sign => window.removeEventListener(sign, touch));
    }, 60));
  }

  function openNextLesson() {
    const next = getNextLesson();
    if (next) launchUnitStep(next.unit, next.stepKey);
  }

  /* The card of one stop */
  function openStopCard(unit, stepKey) {
    const modal = $('journey-stop-modal');
    if (!modal || !unit) return;
    if (typeof playSoundEffect === 'function') playSoundEffect('pop');
    const access = stepAccess(unit, stepKey);
    if (access !== 'open') {
      window.FocusMode.explain(access);
      return;
    }
    const step = getStepDetails(unit).find(s => s.key === stepKey);
    const done = isUnitCompleted(unit) || isStepCompleted(unit, stepKey);
    $('journey-stop-body').innerHTML = `
      <span class="jm-disc" style="--c:${ STOP_COLORS[stepKey] }" aria-hidden="true">${ stopIcon(unit, stepKey) }</span>
      <small>Chặng ${ unit.num } • Bước ${ step.num }/5 • ${ step.skillTag }</small>
      <h2 id="journey-stop-title">${ step.title }</h2>
      <p>${ step.sub }</p>
      <p class="jm-card-state">${ done ? '✅ Bé đã học bước này' : 'Học xong nhận 3 ⭐' }</p>
      <button type="button" class="btn-primary-modal" id="btn-journey-stop-go">${ done ? 'Học lại ↻' : step.cta }</button>`;
    $('btn-journey-stop-go').addEventListener('click', () => {
      closeStopCard();
      launchUnitStep(unit, stepKey);
    });
    modal.classList.remove('hidden');
  }

  function closeStopCard() {
    $('journey-stop-modal')?.classList.add('hidden');
  }

  function renderJourneyMap() {
    const activeLevel = getActiveWorldLevel();
    renderPlacementBanner();
    renderWorldSelectorBar(activeLevel);
    renderRoad(activeLevel);
  }

  /* ==========================================================================
     4. HOME 2-TAB SWITCHER (🗺️ Lộ Trình Theo Chặng vs 📚 Thư Viện Tự Do)
     ========================================================================== */
  function switchHomeMainTab(tabName) {
    activeHomeTab = tabName === 'library' ? 'library' : 'journey';
    const paneJourney = $('home-pane-journey');
    const paneLibrary = $('home-pane-library');
    const btnJourney = $('home-tab-journey');
    const btnLibrary = $('home-tab-library');

    if (paneJourney) paneJourney.classList.toggle('hidden', activeHomeTab !== 'journey');
    if (paneLibrary) paneLibrary.classList.toggle('hidden', activeHomeTab !== 'library');

    if (btnJourney) {
      btnJourney.classList.toggle('active', activeHomeTab === 'journey');
      btnJourney.setAttribute('aria-selected', activeHomeTab === 'journey' ? 'true' : 'false');
    }
    if (btnLibrary) {
      btnLibrary.classList.toggle('active', activeHomeTab === 'library');
      btnLibrary.setAttribute('aria-selected', activeHomeTab === 'library' ? 'true' : 'false');
    }

    if (activeHomeTab === 'journey') {
      renderJourneyMap();
    }
  }

  function bindJourneyEvents() {
    if (initialized) return;
    initialized = true;

    $('home-tab-journey')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      switchHomeMainTab('journey');
      scrollToLesson();
    });
    $('btn-close-journey-stop')?.addEventListener('click', closeStopCard);

    $('home-tab-library')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      switchHomeMainTab('library');
    });

    switchHomeMainTab('journey');
    renderGuidedActiveBar();
    shownProfileId = getActiveProfileId();
    showLessonPlaceAtStart();
  }

  /* ==========================================================================
     5. PUBLIC EXPORTS
     ========================================================================== */
  window.switchHomeMainTab = switchHomeMainTab;

  window.openJourneyLevel = function (levelId, unitId = null) {
    const j = ensureJourneyState();
    if (levelId && WORLD_META[levelId]) {
      j.activeLevel = levelId;
    }
    j.selectedUnitId = unitId || null;
    if (j.current?.unitId !== unitId) j.current = null;
    if (typeof saveProgress === 'function') saveProgress();
    if (typeof openView === 'function') openView('view-home');
    switchHomeMainTab('journey');
    scrollToLesson();
  };

  window.getNextLesson = getNextLesson;
  window.openNextLesson = openNextLesson;
  /** The step the child opened from the map and has not left yet. */
  window.getJourneyLesson = () => guidedSession;

  window.refreshJourneyUI = function () {
    checkGuidedVocabStep();
    // Away from home the map is not seen; openView draws it again on the way back
    if ($('view-home')?.classList.contains('active')) renderJourneyMap();
    renderGuidedActiveBar();
  };

  window.notifyViewChangedForJourney = function (viewId, fromViewId = null) {
    checkGuidedVocabStep();
    if (viewId === 'view-home') {
      const currentProfId = getActiveProfileId();
      if (guidedSession && guidedSession.profileId && currentProfId && guidedSession.profileId !== currentProfId) {
        guidedSession = null;
      }
      window.FocusMode?.refresh();
      if (guidedSession && guidedSession.completed) {
        const opened = guidedSession.openedPlay ? ' Khu chơi đã mở!' : '';
        const msg = guidedSession.crownedNow
          ? `👑 Chúc mừng bé chinh phục trọn vẹn Chặng ${ guidedSession.unitNum }: ${ guidedSession.unitTitleVi }! (+${ guidedSession.starsEarned } ⭐)`
          : `✅ Đã hoàn thành Bước ${ guidedSession.stepNum }/5 của Chặng ${ guidedSession.unitNum }! (+${ guidedSession.starsEarned } ⭐)`;
        guidedSession = null;
        renderJourneyMap();
        showJourneyCelebrationBanner(msg + opened);
      } else {
        renderJourneyMap();
      }
      // The logo on the home page itself goes to the top of the page
      if (fromViewId !== 'view-home' || shownProfileId !== currentProfId) requestAnimationFrame(showLessonPlace); // once the cards above it have their new size
      shownProfileId = currentProfId;
    }
    renderGuidedActiveBar();
  };

  document.addEventListener('DOMContentLoaded', bindJourneyEvents);
})();
