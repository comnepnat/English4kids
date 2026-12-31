/**
 * English4Kids - Multi-Sensory & Montessori Interactive Video Theatre Engine
 * 24 Multi-Scene Episodes (Pre-A1 -> B2) with 4 Animated Hosts (Leo, Mimi, Toby, Lulu),
 * 5 Interactive Checkpoint Mechanics ('interact', 'count', 'sequence', 'dialogue', 'classify'),
 * Scene Key Vocabulary Bar, Timeline Scrubber with Checkpoint Stars, Bilingual Toggle & Natural Voiceover!
 */
(function () {
  const EPISODES = typeof STORY_EPISODES !== 'undefined' ? STORY_EPISODES : [];
  const HOSTS = typeof STORY_HOSTS !== 'undefined' ? STORY_HOSTS : {
    leo: { name: 'Leo', emoji: '🦁', role: 'Nhà Thám Hiểm' }
  };

  const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];

  const sState = {
    epIndex: 0,
    sceneIndex: 0,
    playing: false,
    waitingForTap: false,
    solvedInEp: new Set(),
    activeLevelFilter: 'all',
    showViSubtitles: true,
    // Interactive sub-states
    countedIds: new Set(),
    classifiedIds: new Set(),
    seqStep: 0,
    timer: null
  };

  const $ = id => document.getElementById(id);
  const motion = window.StageMotion || null;
  let hostActor = null; // the storyteller on the stage (StoryActor in storybook.js)

  function stopAudioCleanly() {
    if (typeof window.stopAllSpeech === 'function') {
      window.stopAllSpeech();
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function clearStoryTimer() {
    if (sState.timer) {
      if (typeof sState.timer.cancel === 'function') sState.timer.cancel();
      else clearTimeout(sState.timer);
      sState.timer = null;
    }
  }

  // Wait until the narrator has finished the sentence (never cut it off), keeping at least
  // `minMs` per scene so short lines still leave time to look at the picture.
  function scheduleAfterNarration(fn, minMs) {
    clearStoryTimer();
    if (typeof window.afterSpeech === 'function') {
      sState.timer = window.afterSpeech(fn, { gap: 700, min: minMs, max: 25000 });
    } else {
      sState.timer = setTimeout(fn, minMs);
    }
  }

  function isInteractiveScene(sc) {
    return sc && sc.type !== 'story';
  }

  window.getStoriesTotalCount = function () {
    return EPISODES.length;
  };

  /* ------------------------------------------------------------------
     Stories Hub Grid with CEFR Filters & Watched Badges
     ------------------------------------------------------------------ */
  function renderEpisodesGrid() {
    const grid = $('stories-home-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    const allMapped = EPISODES.map((ep, idx) => ({ ep, idx }));
    let filtered = allMapped;
    if (sState.activeLevelFilter === 'age' && ag) {
      filtered = allMapped.filter(x => ag.levels.includes(x.ep.level));
    } else if (sState.activeLevelFilter !== 'all') {
      filtered = allMapped.filter(x => x.ep.level === sState.activeLevelFilter);
    }

    filtered.forEach(({ ep, idx }) => {
      const host = HOSTS[ep.host] || HOSTS.leo;
      const watched = state.completedEpisodes && state.completedEpisodes.has(ep.id);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `story-ep-card ${ watched ? 'is-watched' : '' }`;
      card.id = `story-ep-${ ep.id }`;
      card.style.setProperty('--ep-color', ep.color);
      card.style.setProperty('--ep-bg', ep.bgSoft);
      card.innerHTML = `
        <div class="ep-thumb has-scene-art">
          <div class="ep-thumb-bg">${ window.StorybookArt.placeStill(ep.place) }</div>
          <span class="ep-num-badge">${ ep.num }</span>
          <span class="ep-host-mini" aria-hidden="true">${ window.StoryLook.figure(ep.host, { still: true }) }</span>
          <span class="ep-emoji" aria-hidden="true">${ window.renderEmojiArt(ep.icon, ep.id, 'sm') }</span>
          <span class="ep-play-circle">${ watched ? '✓' : '▶' }</span>
        </div>
        <div class="ep-meta">
          <div class="ep-title-row">
            <h3>${ ep.titleVi }</h3>
            <span class="ep-level-pill cefr-${ (ep.level || 'Pre-A1').toLowerCase() }">${ ep.level || 'Pre-A1' }</span>
          </div>
          <span class="ep-en">${ ep.titleEn }</span>
          <div class="ep-foot-row">
            <span class="ep-dur">🎬 ${ ep.duration }</span>
            <span class="ep-host-tag">${ host.emoji } ${ host.name }</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => {
        playSoundEffect('pop');
        openEpisode(idx);
      });
      grid.appendChild(card);
    });
  }

  window.refreshStoriesUI = renderEpisodesGrid;

  /* ------------------------------------------------------------------
     Open Episode & Timeline Scrubber
     ------------------------------------------------------------------ */
  function updateStoryHostVisual(hostId, mood) {
    const actor = $('story-leo-actor');
    if (!actor) return;
    actor.className = `story-leo-actor is-svg-actor mood-${ mood || 'wave' }`;
    const actorEmoji = actor.querySelector('.leo-actor-emoji');
    const actorName = actor.querySelector('.leo-name-tag');
    const host = HOSTS[hostId] || HOSTS.leo;
    if (actorEmoji) hostActor = window.StoryLook.mountActor(actorEmoji, hostId, mood || 'wave');
    window.StoryLook.lead(hostId); // the others on the stage listen
    if (actorName) actorName.textContent = host.name;
  }

  function openEpisode(epIdx) {
    if (!EPISODES[epIdx]) epIdx = 0;
    if (window.FocusMode?.stops('story', { storyIdx: epIdx })) return;
    clearStoryTimer();
    stopAudioCleanly();
    sState.epIndex = epIdx;
    sState.sceneIndex = 0;
    sState.playing = true;
    sState.waitingForTap = false;
    sState.solvedInEp = new Set();

    if (typeof openView === 'function') {
      openView('view-stories');
    } else {
      document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
      $('view-stories').classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const ep = EPISODES[epIdx];
    const host = HOSTS[ep.host] || HOSTS.leo;
    $('story-ep-icon').textContent = ep.icon;
    $('story-ep-title').textContent = `${ ep.num } [${ ep.level }]: ${ ep.titleVi }`;

    updateStoryHostVisual(ep.host, 'wave');

    if (typeof window.recordActivity === 'function') {
      window.recordActivity({
        kind: 'story',
        epIndex: epIdx,
        icon: ep.icon,
        title: `${ ep.num }: ${ ep.titleVi } (${ ep.level })`,
        subtitle: `Phim tương tác cùng ${ host.emoji } ${ host.name } • ${ ep.titleEn }`
      });
    }

    renderStoryTimeline();
    renderStoryScene();
  }

  window.openStoryEpisode = openEpisode;

  function renderStoryTimeline() {
    const ep = EPISODES[sState.epIndex];
    const bar = $('story-timeline-dots');
    if (!bar) return;
    bar.innerHTML = '';

    const typeIcons = { interact: '⭐', count: '🔢', sequence: '🧩', dialogue: '💬', classify: '🧺' };

    ep.scenes.forEach((sc, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      const interactive = isInteractiveScene(sc);
      dot.className = `timeline-dot ${ interactive ? 'is-checkpoint' : '' }`;
      if (idx < sState.sceneIndex) dot.classList.add('passed');
      if (idx === sState.sceneIndex) dot.classList.add('current');
      dot.textContent = interactive ? (typeIcons[sc.type] || '⭐') : String(idx + 1);
      dot.title = interactive ? 'Thử thách tương tác' : `Cảnh ${ idx + 1 }`;
      dot.addEventListener('click', () => {
        clearStoryTimer();
        playSoundEffect('pop');
        sState.sceneIndex = idx;
        sState.playing = true;
        renderStoryScene();
      });
      bar.appendChild(dot);
    });

    const pct = Math.round(((sState.sceneIndex + 1) / ep.scenes.length) * 100);
    const fill = $('story-progress-fill');
    if (fill) fill.style.width = `${ pct }%`;
  }

  function updatePlayPauseBtn() {
    const btn = $('btn-story-playpause');
    if (!btn) return;
    if (sState.waitingForTap) {
      btn.textContent = '👆 Hoàn thành tương tác trên màn hình!';
      btn.classList.add('waiting');
    } else if (sState.playing) {
      btn.textContent = '⏸ Tạm dừng';
      btn.classList.remove('waiting');
    } else {
      btn.textContent = '▶ Tiếp tục phát';
      btn.classList.remove('waiting');
    }
  }

  function setSubtitles(en, vi) {
    $('story-sub-en').textContent = en || '';
    const viEl = $('story-sub-vi');
    if (viEl) {
      viEl.textContent = vi || '';
      viEl.classList.toggle('hidden', !sState.showViSubtitles);
    }
    const bubble = $('story-speech-bubble');
    if (bubble) {
      const changed = bubble.textContent !== (en || '');
      bubble.textContent = en || '';
      bubble.classList.toggle('hidden', !en);
      if (changed && en) replayClass(bubble, 'is-popping');
    }
  }

  function replayClass(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /* ------------------------------------------------------------------
     Scene Key Vocabulary Chips Bar (Tap any word to hear pronunciation)
     ------------------------------------------------------------------ */
  let _vocabByLowerEn = null;
  function getVocabMapByWord() {
    if (!_vocabByLowerEn && typeof window.getAllVocabCards === 'function') {
      _vocabByLowerEn = new Map();
      window.getAllVocabCards().forEach(c => {
        const key = c.en.toLowerCase().trim();
        if (!_vocabByLowerEn.has(key)) _vocabByLowerEn.set(key, c);
      });
    }
    return _vocabByLowerEn;
  }

  function extractSceneVocabChips(scene) {
    const vMap = getVocabMapByWord();
    const chips = [];
    const seen = new Set();

    const addChip = (en, emoji, vi) => {
      const clean = (en || '').trim();
      if (!clean) return;
      const lower = clean.toLowerCase();
      if (seen.has(lower)) return;
      seen.add(lower);
      const found = vMap ? (vMap.get(lower) || vMap.get(lower.split(/\s+/).pop())) : null;
      chips.push({
        en: clean,
        emoji: emoji || (found ? found.emoji : '🔊'),
        vi: vi || (found ? found.vi : '')
      });
    };

    if (Array.isArray(scene.items)) {
      scene.items.forEach(item => {
        if (item && item.label) addChip(item.label, item.emoji, '');
      });
    }

    const textEn = `${ scene.en || '' } ${ scene.promptEn || '' } ${ scene.successEn || '' }`;
    const words = textEn.replace(/[^a-zA-Z\s-]/g, ' ').split(/\s+/).filter(w => w.length >= 4);
    if (vMap) {
      for (const w of words) {
        if (chips.length >= 5) break;
        const lower = w.toLowerCase();
        const singular = lower.endsWith('s') ? lower.slice(0, -1) : lower;
        const card = vMap.get(lower) || vMap.get(singular);
        if (card) addChip(card.en, card.emoji, card.vi);
      }
    }

    return chips.slice(0, 5);
  }

  function renderSceneVocabBar(scene) {
    const bar = $('story-scene-vocab');
    if (!bar) return;
    const chips = extractSceneVocabChips(scene);
    if (chips.length === 0) {
      bar.innerHTML = '';
      return;
    }
    bar.innerHTML = `<span class="sv-label">📚 Từ vựng trong cảnh (Chạm để nghe):</span>`;
    chips.forEach(ch => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scene-vocab-chip';
      btn.innerHTML = `<span>${ ch.emoji }</span><strong>${ ch.en }</strong>${ ch.vi ? `<em>${ ch.vi }</em>` : '' }<span>🔊</span>`;
      btn.addEventListener('click', () => {
        playSoundEffect('pop');
        speakEnglish(ch.en, 0.88, { instant: true });
      });
      bar.appendChild(btn);
      if (typeof window.prefetchWordAudio === 'function') window.prefetchWordAudio(ch.en);
    });
  }

  function advanceAfterSuccess(scene, hitEl) {
    sState.waitingForTap = false;
    $('story-props-layer').classList.add('is-solved');
    if (motion && hitEl) motion.burst($('story-stage'), hitEl);
    const ep = EPISODES[sState.epIndex];
    updateStoryHostVisual(ep ? ep.host : 'leo', 'celebrate');
    $('story-checkpoint-badge').textContent = '🎉 Xuất sắc! (+2 Sao vàng)';
    setSubtitles(scene.successEn, scene.successVi);

    if (!sState.solvedInEp.has(sState.sceneIndex)) {
      sState.solvedInEp.add(sState.sceneIndex);
      state.stars += 2;
      saveProgress();
      updateHeaderAndMissionUI();
    }

    playSoundEffect('star');
    launchConfettiBurst();
    speakEnglish(scene.successEn, 0.94);
    updatePlayPauseBtn();

    scheduleAfterNarration(() => {
      const curEp = EPISODES[sState.epIndex];
      if (sState.sceneIndex < curEp.scenes.length - 1) {
        sState.sceneIndex += 1;
        sState.playing = true;
        renderStoryScene();
      } else {
        finishEpisode();
      }
    }, 2500);
  }

  /* ------------------------------------------------------------------
     Scene Renderer (Supports story, interact, count, sequence, dialogue, classify)
     ------------------------------------------------------------------ */
  function renderStoryScene() {
    clearStoryTimer();
    const ep = EPISODES[sState.epIndex];
    const scene = ep.scenes[sState.sceneIndex];
    if (!scene) return;

    sState.countedIds = new Set();
    sState.classifiedIds = new Set();
    sState.seqStep = 0;

    const stage = $('story-stage');
    stage.className = `story-stage theme-${ ep.theme } is-scene-${ scene.type }`;

    // Keep the same backdrop between scenes of one episode so it can glide instead of blinking
    const bgLayer = $('story-backdrop-layer');
    const sameBackdrop = bgLayer && bgLayer.dataset.place === ep.place;
    if (bgLayer && !sameBackdrop) {
      bgLayer.innerHTML = window.StorybookArt.place(ep.place);
      bgLayer.dataset.place = ep.place;
    }
    if (motion) {
      motion.moveCamera(bgLayer, sState.sceneIndex);
      motion.setTheme($('story-ambient-layer'), ep.theme);
      motion.swoosh(stage);
    }

    const propsLayer = $('story-props-layer');
    propsLayer.innerHTML = '';
    propsLayer.classList.remove('is-solved');

    updateStoryHostVisual(ep.host, scene.leoMood || 'wave');

    const badge = $('story-checkpoint-badge');

    if (scene.type === 'story') {
      sState.waitingForTap = false;
      badge.classList.add('hidden');
      setSubtitles(scene.en, scene.vi);

      (scene.props || []).forEach((p, i) => {
        const el = document.createElement('div');
        const picture = window.StoryLook.stagePicture(p.emoji);
        const alive = picture.includes('data-actor');
        el.className = `stage-prop ${ p.y < 45 ? 'is-aloft' : '' }`;
        el.style.setProperty('--x', p.x);
        el.style.setProperty('--y', p.y);
        el.style.setProperty('--size', (p.size || 3) * (alive ? 1.5 : 1));
        el.style.setProperty('--i', i);
        if (motion) el.dataset.names = motion.namesFor(p.emoji).join(' ');
        el.innerHTML = `<span class="stage-idle ${ alive ? 'is-alive' : idleClass(p.emoji) }"><span class="stage-prop-art">${ picture }</span></span>`;
        propsLayer.appendChild(el);
      });

      speakEnglish(scene.en, 0.92);
      if (sState.playing) {
        scheduleAfterNarration(() => {
          if (!sState.playing) return;
          if (sState.sceneIndex < ep.scenes.length - 1) {
            sState.sceneIndex += 1;
            renderStoryScene();
          } else {
            finishEpisode();
          }
        }, scene.durationMs || 4300);
      }
    } else if (scene.type === 'interact') {
      sState.waitingForTap = true;
      badge.classList.remove('hidden');
      badge.textContent = '⭐ TƯƠNG TÁC: Chạm vào hình đúng trên màn hình!';
      setSubtitles(scene.promptEn, scene.promptVi);

      scene.items.forEach((item, i) => {
        const btn = buildStageItemButton(item, i);
        btn.addEventListener('click', () => handleInteractTap(btn, item, scene));
        propsLayer.appendChild(btn);
      });
      speakEnglish(scene.promptEn, 0.90);
    } else if (scene.type === 'count') {
      sState.waitingForTap = true;
      badge.classList.remove('hidden');
      badge.textContent = `🔢 TẬP ĐẾM (0 / ${ scene.items.length }): Chạm từng hình để cùng đếm!`;
      setSubtitles(scene.promptEn, scene.promptVi);

      scene.items.forEach((item, i) => {
        const btn = buildStageItemButton(item, i);
        btn.classList.add('is-count-item');
        btn.addEventListener('click', () => handleCountTap(btn, item, scene));
        propsLayer.appendChild(btn);
      });
      speakEnglish(scene.promptEn, 0.90);
    } else if (scene.type === 'sequence') {
      sState.waitingForTap = true;
      badge.classList.remove('hidden');
      badge.textContent = `🧩 SẮP XẾP THỨ TỰ (Bước 1 / ${ scene.order.length })`;
      setSubtitles(scene.promptEn, scene.promptVi);

      scene.items.forEach((item, i) => {
        const btn = buildStageItemButton(item, i);
        btn.classList.add('is-seq-item');
        btn.addEventListener('click', () => handleSequenceTap(btn, item, scene));
        propsLayer.appendChild(btn);
      });
      speakEnglish(scene.promptEn, 0.90);
    } else if (scene.type === 'classify') {
      sState.waitingForTap = true;
      badge.classList.remove('hidden');
      const totalNeeded = (scene.targetIds || []).length;
      badge.textContent = `${ scene.basketLabel || '🧺 PHÂN LOẠI MONTESSORI' } (0 / ${ totalNeeded })`;
      setSubtitles(scene.promptEn, scene.promptVi);

      scene.items.forEach((item, i) => {
        const btn = buildStageItemButton(item, i);
        btn.classList.add('is-classify-item');
        btn.addEventListener('click', () => handleClassifyTap(btn, item, scene));
        propsLayer.appendChild(btn);
      });
      speakEnglish(scene.promptEn, 0.90);
    } else if (scene.type === 'dialogue') {
      sState.waitingForTap = true;
      badge.classList.remove('hidden');
      badge.textContent = '💬 HỘI THOẠI: Chọn câu trả lời tiếng Anh hay nhất!';
      setSubtitles(scene.promptEn, scene.promptVi);

      const box = document.createElement('div');
      box.className = 'stage-dialogue-stack';
      scene.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stage-dialogue-btn';
        btn.style.setProperty('--i', i);
        btn.dataset.itemId = opt.id;
        btn.innerHTML = `
          <span class="sdb-emoji">${ opt.emoji }</span>
          <span class="sdb-texts">
            <strong>${ opt.en }</strong>
            ${ sState.showViSubtitles ? `<small>${ opt.vi }</small>` : '' }
          </span>
        `;
        btn.addEventListener('click', () => handleDialogueTap(btn, opt, scene));
        box.appendChild(btn);
      });
      propsLayer.appendChild(box);
      speakEnglish(scene.promptEn, 0.90);
    }

    propsLayer.style.setProperty('--count', (scene.items || []).length || 3);
    window.StoryLook.wakeStage(propsLayer, ep.host);

    renderSceneVocabBar(scene);
    renderStoryTimeline();
    updatePlayPauseBtn();
  }

  function idleClass(emoji) {
    return motion ? `idle-${ motion.motionFor(emoji) }` : '';
  }

  function buildStageItemButton(item, i = 0) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stage-interactive-item';
    btn.dataset.itemId = item.id;
    btn.style.setProperty('--x', item.x);
    btn.style.setProperty('--y', item.y);
    btn.style.setProperty('--i', i);
    const picture = window.StoryLook.stagePicture(item.emoji);
    const visual = item.colorHex
      ? `<span class="sii-swatch" style="background:${ item.colorHex }">${ window.StorybookArt.sign(item.emoji) || item.emoji }</span>`
      : `<span class="sii-art-wrap">${ picture }</span>`;
    btn.innerHTML = `<span class="stage-idle ${ picture.includes('data-actor') ? 'is-alive' : idleClass(item.emoji) }">${ visual }</span><span class="sii-label">${ item.label }</span>`;
    return btn;
  }

  function handleInteractTap(btn, item, scene) {
    if (!sState.waitingForTap) return;
    if (item.id === scene.targetId) {
      btn.classList.add('correct-hit');
      window.AnimalSounds?.call(btn);
      advanceAfterSuccess(scene, btn);
    } else {
      const goal = scene.items.find(x => x.id === scene.targetId);
      triggerWrongBounce(btn, `Try again! ${ scene.promptEn }`, {
        pic: whyPair(item, goal),
        lines: [
          ['picked', `Bé chạm vào ${ labelText(item) }.`],
          ['right', `Câu hỏi cần tìm ${ labelText(goal) }.`]
        ],
        ask: scene.promptVi
      });
    }
  }

  function handleClassifyTap(btn, item, scene) {
    if (!sState.waitingForTap || sState.classifiedIds.has(item.id)) return;
    const targets = scene.targetIds || [];
    if (targets.includes(item.id)) {
      sState.classifiedIds.add(item.id);
      const done = sState.classifiedIds.size;
      btn.classList.add('correct-hit');
      window.AnimalSounds?.call(btn);
      const chkBadge = document.createElement('span');
      chkBadge.className = 'sii-order-badge';
      chkBadge.textContent = '✓';
      btn.appendChild(chkBadge);
      playSoundEffect('pop');

      const badge = $('story-checkpoint-badge');
      badge.textContent = `${ scene.basketLabel || '🧺 PHÂN LOẠI MONTESSORI' } (${ done } / ${ targets.length })`;

      if (done >= targets.length) {
        advanceAfterSuccess(scene, btn);
      } else {
        speakEnglish(`${ item.label }!`, 0.95, { instant: true });
      }
    } else {
      triggerWrongBounce(btn, `Hmm, ${ item.label } does not belong in this basket!`, {
        pic: whySide(item, 'Bé chọn', 'picked'),
        lines: [
          ['picked', `${ labelText(item) } không thuộc <b>${ scene.basketLabel || 'giỏ này' }</b>.`],
          ['right', `Giỏ này cần: ${ scene.items.filter(x => targets.includes(x.id)).map(labelText).join(' và ') }.`]
        ]
      });
    }
  }

  function handleCountTap(btn, item, scene) {
    if (!sState.waitingForTap || sState.countedIds.has(item.id)) return;
    sState.countedIds.add(item.id);
    const num = sState.countedIds.size;

    btn.classList.add('correct-hit', 'counted');
    window.AnimalSounds?.call(btn);
    const numBadge = document.createElement('span');
    numBadge.className = 'sii-order-badge';
    numBadge.textContent = String(num);
    btn.appendChild(numBadge);

    playSoundEffect('pop');
    const badge = $('story-checkpoint-badge');
    badge.textContent = `🔢 TẬP ĐẾM (${ num } / ${ scene.items.length }): ${ NUMBER_WORDS[num] || num }!`;

    if (num >= scene.items.length) {
      advanceAfterSuccess(scene, btn);
    } else {
      speakEnglish(`${ NUMBER_WORDS[num] || num }!`, 0.96, { instant: true });
    }
  }

  function handleSequenceTap(btn, item, scene) {
    if (!sState.waitingForTap || btn.classList.contains('correct-hit')) return;
    const expectedId = scene.order[sState.seqStep];

    if (item.id === expectedId) {
      sState.seqStep += 1;
      btn.classList.add('correct-hit');
      window.AnimalSounds?.call(btn);
      const stepBadge = document.createElement('span');
      stepBadge.className = 'sii-order-badge';
      stepBadge.textContent = String(sState.seqStep);
      btn.appendChild(stepBadge);

      playSoundEffect('pop');
      if (sState.seqStep >= scene.order.length) {
        advanceAfterSuccess(scene, btn);
      } else {
        $('story-checkpoint-badge').textContent = `🧩 SẮP XẾP THỨ TỰ (Bước ${ sState.seqStep + 1 } / ${ scene.order.length })`;
        speakEnglish(`${ item.label }!`, 0.95, { instant: true });
      }
    } else {
      const next = scene.items.find(x => x.id === expectedId);
      triggerWrongBounce(btn, `Not yet! ${ scene.promptEn }`, {
        pic: whyPair(item, next, `Bước ${ scene.order.indexOf(item.id) + 1 }`, `Bước ${ sState.seqStep + 1 }`),
        lines: [
          ['picked', `${ labelText(item) } là bước ${ scene.order.indexOf(item.id) + 1 }, chưa đến lượt.`],
          ['right', `Bây giờ là bước ${ sState.seqStep + 1 }: ${ labelText(next) }.`]
        ],
        ask: scene.promptVi
      });
    }
  }

  function handleDialogueTap(btn, opt, scene) {
    if (!sState.waitingForTap) return;
    if (opt.id === scene.targetId) {
      btn.classList.add('correct-hit');
      window.AnimalSounds?.call(btn);
      advanceAfterSuccess(scene, btn);
    } else {
      const answer = scene.options.find(x => x.id === scene.targetId);
      triggerWrongBounce(btn, `Hmm, try another answer!`, {
        lines: [
          ['picked', `Bé chọn: <b>${ opt.en }</b> – ${ opt.vi }`],
          ['right', `Câu hợp nhất: <b>${ answer.en }</b> – ${ answer.vi }`]
        ],
        ask: scene.whyVi
      });
    }
  }

  const labelVi = item => (typeof STORY_LABELS_VI !== 'undefined' && STORY_LABELS_VI[item.label]) || window.WhyWrong?.translate?.(item.label) || '';
  const labelText = item => `<b>${ item.label }</b>${ labelVi(item) ? ` (${ labelVi(item) })` : '' }`;
  const whyPicture = item => {
    if (item.colorHex) return `<span class="why-swatch" style="background:${ item.colorHex }"></span>`;
    const friend = window.StorybookArt.castOf(item.emoji);
    return friend ? window.StoryLook.figure(friend) : window.StoryLook.stagePicture(item.emoji);
  };
  const whySide = (item, label, kind) =>
    window.WhyWrong?.side?.({ label, kind, en: item.label, vi: labelVi(item), pic: whyPicture(item) }) || '';
  const whyPair = (picked, right, pickedLabel = 'Bé chọn', rightLabel = 'Đáp án đúng') =>
    window.WhyWrong?.pair?.(whySide(picked, pickedLabel, 'picked'), whySide(right, rightLabel, 'right')) || '';

  function triggerWrongBounce(btn, retryVoice, why) {
    btn.classList.remove('wrong-hit');
    void btn.offsetWidth;
    btn.classList.add('wrong-hit');
    playSoundEffect('wrong');
    if (!window.WhyWrong?.note?.({ ...why, say: retryVoice })) speakEnglish(retryVoice, 0.90);
  }

  function finishEpisode() {
    clearStoryTimer();
    sState.playing = false;
    sState.waitingForTap = false;
    const ep = EPISODES[sState.epIndex];
    if (ep && state.completedEpisodes) {
      state.completedEpisodes.add(ep.id);
    }
    state.stars += 3;
    saveProgress();
    updateHeaderAndMissionUI();
    renderEpisodesGrid();
    if (typeof window.notifyJourneyActivityDone === 'function') {
      window.notifyJourneyActivityDone('story', { storyIdx: sState.epIndex });
    }
    playSoundEffect('star');
    launchConfettiBurst();

    const badge = $('story-checkpoint-badge');
    badge.classList.remove('hidden');
    badge.textContent = '🏆 Hoàn thành tập phim! (+3 Sao thưởng)';
    updatePlayPauseBtn();
  }

  function stopStories() {
    clearStoryTimer();
    sState.playing = false;
    sState.waitingForTap = false;
    stopAudioCleanly();
  }
  window.stopStories = stopStories;

  function bindStoryEvents() {
    // CEFR Filter pills inside #view-stories-hub
    document.querySelectorAll('#stories-cefr-filter [data-slevel]').forEach(btn => {
      btn.addEventListener('click', () => {
        playSoundEffect('pop');
        sState.activeLevelFilter = btn.dataset.slevel;
        document.querySelectorAll('#stories-cefr-filter [data-slevel]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderEpisodesGrid();
      });
    });

    // Bilingual subtitle toggle inside player
    const subToggle = $('btn-story-sub-toggle');
    if (subToggle) {
      subToggle.addEventListener('click', () => {
        playSoundEffect('pop');
        sState.showViSubtitles = !sState.showViSubtitles;
        subToggle.textContent = sState.showViSubtitles ? '🇻🇳 Phụ đề Việt: Bật' : '🇬🇧 Chỉ Tiếng Anh';
        const viEl = $('story-sub-vi');
        if (viEl) viEl.classList.toggle('hidden', !sState.showViSubtitles);
      });
    }

    $('btn-stories-back').addEventListener('click', () => {
      stopStories();
      playSoundEffect('pop');
      if (typeof openView === 'function') {
        openView('view-stories-hub');
      } else {
        document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
        $('view-stories-hub').classList.add('active');
      }
      renderEpisodesGrid();
    });

    $('btn-home-logo').addEventListener('click', stopStories);

    $('btn-story-playpause').addEventListener('click', () => {
      if (sState.waitingForTap) {
        const sc = EPISODES[sState.epIndex].scenes[sState.sceneIndex];
        if (sc) speakEnglish(sc.promptEn, 0.90);
        return;
      }
      playSoundEffect('pop');
      sState.playing = !sState.playing;
      if (sState.playing) {
        const ep = EPISODES[sState.epIndex];
        if (sState.sceneIndex >= ep.scenes.length - 1) {
          sState.sceneIndex = 0;
        }
        renderStoryScene();
      } else {
        clearStoryTimer();
        stopAudioCleanly();
        updatePlayPauseBtn();
      }
    });

    $('btn-story-prev').addEventListener('click', () => {
      clearStoryTimer();
      playSoundEffect('pop');
      sState.sceneIndex = Math.max(0, sState.sceneIndex - 1);
      sState.playing = true;
      renderStoryScene();
    });

    $('btn-story-next').addEventListener('click', () => {
      clearStoryTimer();
      playSoundEffect('pop');
      const ep = EPISODES[sState.epIndex];
      if (sState.sceneIndex < ep.scenes.length - 1) {
        sState.sceneIndex += 1;
        sState.playing = true;
        renderStoryScene();
      } else {
        finishEpisode();
      }
    });

    $('btn-story-replay-voice').addEventListener('click', () => {
      const sc = EPISODES[sState.epIndex].scenes[sState.sceneIndex];
      if (!sc) return;
      speakEnglish(isInteractiveScene(sc) ? sc.promptEn : sc.en, 0.90);
    });

    $('btn-story-next-ep').addEventListener('click', () => {
      playSoundEffect('pop');
      const nextIdx = (sState.epIndex + 1) % EPISODES.length;
      openEpisode(nextIdx);
    });
  }

  function bindStageLife() {
    // The host's eyes follow the child's finger
    const stage = $('story-stage');
    if (stage) {
      const follow = ev => { if (hostActor) hostActor.lookAt(ev.clientX, ev.clientY); };
      stage.addEventListener('pointermove', follow, { passive: true });
      stage.addEventListener('pointerdown', follow, { passive: true });
    }
    // In story scenes, a picture jumps when its name is spoken and the host looks at it.
    // (Not in challenges: that would give the answer away.)
    if (motion && typeof window.onMascotWord === 'function') {
      window.onMascotWord(word => {
        const hit = motion.cheerNamed($('story-props-layer'), word);
        if (!hit || !hostActor) return;
        const box = hit.getBoundingClientRect();
        if (box.width) hostActor.lookAt(box.left + box.width / 2, box.top + box.height / 2, 1000);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderEpisodesGrid();
    bindStoryEvents();
    bindStageLife();
  });
})();
