/**
 * English4Kids - "Lesson first, then play" (focus-mode.js)
 *
 * Parents switch it on per child in the Parent Dashboard. While it is on:
 *  - the child has a lesson for today: 1-3 steps of the journey, and Leo's quest if the parents want it;
 *  - games, films, the scavenger hunt and the treehouse stay locked until that lesson is done;
 *  - the journey is walked in order, from the unit the parents chose;
 *  - parents can open everything for the rest of the day behind the parent gate.
 *
 * Settings and today's steps live in `state.focus`, so they belong to one child and travel with the backup.
 * A film or game that is itself the current step stays open: journey.js tells which one (getJourneyLesson).
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const PLAY_VIEWS = {
    'view-games-hub': 'hub', 'view-stories-hub': 'hub',
    'view-games': 'game', 'view-stories': 'story',
    'view-boardgames': 'play', 'view-scavenger': 'play', 'view-treehouse': 'play'
  };
  // Buttons that open a locked place wear a padlock
  const PLAY_BUTTONS = '#hub-btn-games, #hub-btn-boardgames, #hub-btn-stories, #hub-btn-scavenger, #hub-btn-treehouse, #star-counter-pill, .sb-sign[data-sign="games"], .sb-sign[data-sign="stories"]';
  const STEP_CHOICES = [1, 2, 3];
  const DEFAULT_STEPS = 2;

  function today() {
    const d = new Date();
    return `${ d.getFullYear() }-${ String(d.getMonth() + 1).padStart(2, '0') }-${ String(d.getDate()).padStart(2, '0') }`;
  }

  const padlock = () => `<b class="fm-lock" aria-hidden="true">${ window.StorybookArt?.sign?.('🔒') || '' }</b>`;

  /* ------------------------------------------------------------------
     Settings and today's lesson
     ------------------------------------------------------------------ */
  /** Saved data of any age or origin, made complete. */
  function normalize(raw) {
    const f = raw && typeof raw === 'object' ? raw : {};
    return {
      on: f.on === true,
      steps: STEP_CHOICES.includes(f.steps) ? f.steps : DEFAULT_STEPS,
      quest: f.quest === true,
      startUnit: typeof f.startUnit === 'string' ? f.startUnit : null,
      openDate: typeof f.openDate === 'string' ? f.openDate : '',
      day: typeof f.day === 'string' ? f.day : '',
      done: Array.isArray(f.done) ? f.done.filter(s => typeof s === 'string') : []
    };
  }

  const current = () => normalize(typeof state !== 'undefined' ? state.focus : null);
  const activeId = () => window.getActiveProfile?.()?.id || null;
  const progressKey = profileId => `english4kids_progress_${ profileId }`;

  function readProgress(profileId) {
    try {
      return JSON.parse(localStorage.getItem(progressKey(profileId))) || {};
    } catch {
      return {};
    }
  }

  const settingsOf = profileId => (!profileId || profileId === activeId() ? current() : normalize(readProgress(profileId).focus));

  function saveSettings(profileId, patch) {
    const next = { ...settingsOf(profileId), ...patch };
    if (!profileId || profileId === activeId()) {
      state.focus = next;
      if (typeof saveProgress === 'function') saveProgress();
      window.refreshLittleModeUI?.(); // the little kids' page has no journey, so it steps aside
      window.refreshJourneyUI?.();
      refresh();
    } else {
      try {
        localStorage.setItem(progressKey(profileId), JSON.stringify({ ...readProgress(profileId), focus: next }));
      } catch { /* storage is full or blocked: nothing was changed */ }
    }
    return next;
  }

  /** Where today's lesson stands. `open` = the play area is open. */
  function status(f = current()) {
    const doneSteps = f.day === today() ? f.done.length : 0;
    const roadEnds = !window.getNextLesson?.();
    const stepsLeft = roadEnds ? 0 : Math.max(0, f.steps - doneSteps);
    const questLeft = f.quest && !(state.quest?.days || []).includes(today());
    const byParent = openedByParent(f);
    return { steps: f.steps, doneSteps, stepsLeft, quest: f.quest, questLeft, byParent, open: byParent || (!stepsLeft && !questLeft) };
  }

  const isOn = () => current().on;
  const isLocked = () => isOn() && !status().open;
  const openedByParent = f => f.openDate === today();
  /** Asked while the next lesson is looked up, so it must not ask for the status, which looks it up too. */
  const keepsOrder = () => isOn() && !openedByParent(current());

  /** A step of the journey was finished: it counts for today. Returns true when it opened the play area. */
  function recordStep(unitId, stepKey) {
    const wasLocked = isLocked();
    const f = current();
    if (f.day !== today()) {
      f.day = today();
      f.done = [];
    }
    const step = `${ unitId }:${ stepKey }`;
    if (!f.done.includes(step)) f.done.push(step);
    state.focus = f;
    return wasLocked && !isLocked();
  }

  /* ------------------------------------------------------------------
     Guards
     ------------------------------------------------------------------ */
  /** True for the film or game of the step the child is on right now. */
  function isLessonPlay(kind, info = {}) {
    const lesson = window.getJourneyLesson?.();
    if (!lesson || lesson.stepKey !== 'listen' || lesson.completed || lesson.alreadyDone || lesson.listenMode !== kind) return false;
    if (kind === 'game') return !info.gameName || info.gameName === lesson.gameName;
    return info.storyIdx === undefined || info.storyIdx === lesson.storyIdx;
  }

  /** Called before something playful starts. Returns true, and says why, when it has to wait. */
  function stops(kind, info) {
    if (!isLocked() || isLessonPlay(kind, info)) return false;
    explain('play');
    return true;
  }

  /** Called by openView: the screen to show, 'view-home' on the way back out of a lesson, or '' to stay. */
  function gate(viewId) {
    const kind = PLAY_VIEWS[viewId];
    if (!kind || !isLocked() || isLessonPlay(kind)) return viewId;
    const from = document.querySelector('.view-section.active');
    if (kind === 'hub' && from && PLAY_VIEWS[from.id]) return 'view-home';
    explain('play');
    return '';
  }

  /** While the lesson waits, a child cannot slip into a profile without a lesson. */
  function guardsProfile(profileId) {
    return isLocked() && !(profileId && settingsOf(profileId).on);
  }

  /* ------------------------------------------------------------------
     "Not yet" popup
     ------------------------------------------------------------------ */
  const leftText = s => [
    s.stepsLeft ? `${ s.stepsLeft } bước trên bản đồ` : '',
    s.questLeft ? 'Nhiệm vụ của Leo' : ''
  ].filter(Boolean).join(' và ');

  function continueLesson() {
    const s = status();
    if (!s.stepsLeft && s.questLeft) $('btn-start-quest')?.click();
    else window.openNextLesson?.();
  }

  function explain(why) {
    const modal = $('focus-lock-modal');
    if (!modal) return;
    const s = status();
    const ahead = why === 'ahead';
    $('focus-lock-title').textContent = ahead ? 'Bước này chưa mở' : 'Học xong rồi chơi nhé!';
    $('focus-lock-text').textContent = ahead
      ? 'Bé học bước đang sáng trên bản đồ trước, rồi tới bước này.'
      : `Còn ${ leftText(s) } nữa là khu chơi mở cửa.`;
    modal.classList.remove('hidden');
    if (typeof playSoundEffect === 'function') playSoundEffect('pop');
  }

  function closePopup() {
    $('focus-lock-modal')?.classList.add('hidden');
  }

  function openForToday() {
    saveSettings(null, { openDate: today() });
    closePopup();
  }

  /* ------------------------------------------------------------------
     "Today's lesson" card on the home page
     ------------------------------------------------------------------ */
  function renderToday() {
    const card = $('focus-today');
    if (!card) return;
    const f = current();
    card.classList.toggle('hidden', !f.on);
    if (!f.on) return;

    const s = status(f);
    const beads = Array.from({ length: s.steps }, (_, i) => {
      const done = i < s.doneSteps;
      return `<span class="ft-bead ${ done ? 'is-done' : i === s.doneSteps ? 'is-next' : '' }">${ done ? '✔' : i + 1 }</span>`;
    });
    if (s.quest) beads.push(`<span class="ft-bead ${ s.questLeft ? '' : 'is-done' }">${ s.questLeft ? '🦁' : '✔' }</span>`);

    card.classList.toggle('is-open', s.open);
    card.innerHTML = `
      <div class="ft-copy">
        <strong>${ s.open ? (s.byParent ? 'Bố mẹ đã mở khu chơi hôm nay!' : 'Xong bài hôm nay rồi!') : 'Bài học hôm nay' }</strong>
        <span>${ s.open ? 'Khu chơi đang mở cửa.' : `Còn ${ leftText(s) } nữa là được chơi!` }</span>
      </div>
      <div class="ft-road" role="img" aria-label="Đã xong ${ Math.min(s.doneSteps, s.steps) }/${ s.steps } bước hôm nay">
        ${ beads.join('') }
        <span class="ft-gift">${ window.StorybookArt?.icon?.('game') || '' }${ s.open ? '' : padlock() }</span>
      </div>
      <button type="button" class="ft-go" id="btn-focus-go">${ s.open ? 'Vào khu chơi' : 'Học tiếp' } ➔</button>`;
    $('btn-focus-go').addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (status().open) openView('view-games-hub');
      else continueLesson();
    });
  }

  function refresh() {
    const on = isOn();
    const locked = isLocked();
    document.body.classList.toggle('focus-on', on);
    document.body.classList.toggle('focus-locked', locked);
    if (locked) {
      document.querySelectorAll(PLAY_BUTTONS).forEach(btn => {
        if (!btn.querySelector('.fm-lock')) btn.insertAdjacentHTML('beforeend', padlock());
      });
    }
    renderToday();
  }

  /* ------------------------------------------------------------------
     Card in the Parent Dashboard
     ------------------------------------------------------------------ */
  function pills(name, options, chosen) {
    return `<div class="cefr-filter-bar pd-limit-pills" role="group">${ options.map(([value, label]) =>
      `<button type="button" class="filter-pill ${ value === chosen ? 'active' : '' }" aria-pressed="${ value === chosen }" data-focus-set="${ name }" data-value="${ value }">${ label }</button>`).join('') }</div>`;
  }

  function firstUnitFor(profileId) {
    if (!profileId || profileId === activeId()) return window.getNextLesson?.()?.unit.id || 'unit_01';
    const progress = readProgress(profileId);
    const unitId = progress.journey?.current?.unitId || progress.journey?.selectedUnitId;
    if (unitId) return unitId;
    const child = window.getAllProfilesBundle?.().profiles.find(p => p.id === profileId);
    const age = (window.AGE_GROUPS_DATA || []).find(a => a.id === child?.ageGroup);
    return (window.getJourneyUnits?.() || []).find(u => u.level === age?.defaultCefr)?.id || 'unit_01';
  }

  function renderParentCard(profileId, hasPin) {
    const box = $('pd-focus-box');
    if (!box) return;
    const f = settingsOf(profileId);
    const mine = !profileId || profileId === activeId();
    const units = window.getJourneyUnits?.() || [];
    const levels = [...new Set(units.map(u => u.level))];
    const s = f.on && mine ? status(f) : null;

    box.innerHTML = `
      ${ pills('on', [['0', 'Tắt'], ['1', 'Bật']], f.on ? '1' : '0') }
      ${ f.on ? `
        <div class="pd-focus-row"><strong>Mỗi ngày học</strong>${ pills('steps', STEP_CHOICES.map(n => [String(n), `${ n } bước`]), String(f.steps)) }</div>
        <div class="pd-focus-row"><strong>Thêm Nhiệm vụ của Leo (ôn từ cũ)</strong>${ pills('quest', [['0', 'Không'], ['1', 'Có']], f.quest ? '1' : '0') }</div>
        <div class="pd-focus-row">
          <label for="pd-focus-start"><strong>Bắt đầu từ chặng</strong></label>
          <select id="pd-focus-start" class="pd-focus-select">${ levels.map(level => `
            <optgroup label="${ level }">${ units.filter(u => u.level === level).map(u =>
              `<option value="${ u.id }" ${ u.id === f.startUnit ? 'selected' : '' }>${ u.num }. ${ u.titleVi }</option>`).join('') }</optgroup>`).join('') }
          </select>
        </div>
        ${ s ? `<div class="pd-timer-footer">
          <span class="pd-timer-status">${ s.byParent ? 'Hôm nay bố mẹ đã mở khóa.' : `Hôm nay: xong ${ s.doneSteps }/${ s.steps } bước. ${ s.open ? 'Khu chơi đang mở.' : 'Khu chơi đang khóa.' }` }</span>
          ${ s.byParent
            ? '<button type="button" class="btn-secondary-pill" data-focus-set="openDate" data-value="">Khóa lại</button>'
            : s.open ? '' : `<button type="button" class="btn-secondary-pill" data-focus-set="openDate" data-value="${ today() }">Mở khóa hôm nay</button>` }
        </div>` : '' }
        ${ hasPin ? '' : '<p class="pd-help-text"><strong>Nên đặt mã PIN bên dưới:</strong> chưa có PIN thì cổng phụ huynh chỉ là một phép nhân, bé lớn tự giải được.</p>' }` : '' }`;

    const set = patch => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      saveSettings(profileId, patch);
      renderParentCard(profileId, hasPin);
    };
    box.querySelectorAll('[data-focus-set]').forEach(btn => btn.addEventListener('click', () => {
      const { focusSet: name, value } = btn.dataset;
      if (name === 'on') set({ on: value === '1', startUnit: f.startUnit || firstUnitFor(profileId) });
      else if (name === 'steps') set({ steps: Number(value) });
      else if (name === 'quest') set({ quest: value === '1' });
      else set({ openDate: value });
    }));
    $('pd-focus-start')?.addEventListener('change', e => set({ startUnit: e.target.value }));
  }

  function bindEvents() {
    $('btn-close-focus-lock')?.addEventListener('click', closePopup);
    $('btn-focus-lock-learn')?.addEventListener('click', () => {
      closePopup();
      continueLesson();
    });
    $('btn-focus-lock-parent')?.addEventListener('click', () => {
      window.requireParentGate?.(openForToday, {
        title: '🔓 Mở khóa hôm nay',
        subtitle: 'Bố mẹ xác nhận để mở mọi trò chơi, phim và cả bản đồ cho bé tới hết hôm nay.'
      });
    });
    refresh();
  }

  window.FocusMode = {
    isOn, isLocked, keepsOrder, status, stops, gate, explain, recordStep, refresh, guardsProfile, renderParentCard, saveSettings,
    /** The unit the road starts from, while the order is kept. */
    startUnitId: () => (keepsOrder() ? current().startUnit : null)
  };

  document.addEventListener('DOMContentLoaded', bindEvents);
})();
