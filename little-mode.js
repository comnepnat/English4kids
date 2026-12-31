/**
 * English4Kids — Little Kids Mode (3–5 tuổi) (little-mode.js)
 * -----------------------------------------------------------
 * Ultra-simple, large pictorial button interface with 1-tap toggle ON/OFF:
 * - Persisted in localStorage (e4k_little_kids_mode_v1)
 * - 1-tap header toggle (#btn-little-mode-toggle) + bottom parent switch bar
 * - Distraction-free header & giant candy-colored pictorial Home Playground (#little-kids-home)
 * - Direct 1-tap access to Letter Tracing, Pre-A1 Storybooks, Pre-A1 Flashcards,
 *   ABC Song & Board, Pre-A1 Animated Stories, and Easy Games
 * - Quick 1-tap picture topic bubbles (Animals, Fruits, Colors, Numbers)
 */
(function () {
  'use strict';

  const LEGACY_STORAGE_KEY = 'e4k_little_kids_mode_v1';
  const STORAGE_MAP_KEY = 'e4k_little_kids_mode_map_v2';
  const $ = id => document.getElementById(id);

  let isLittleMode = false;

  function getActiveProfileId() {
    if (typeof window.getActiveProfile === 'function') {
      const prof = window.getActiveProfile();
      if (prof && prof.id) return prof.id;
    }
    return 'prof_default';
  }

  function loadModeMap() {
    try {
      const raw = localStorage.getItem(STORAGE_MAP_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
      }
    } catch { /* ignore */ }
    return {};
  }

  function saveModeMap(map) {
    try {
      localStorage.setItem(STORAGE_MAP_KEY, JSON.stringify(map));
    } catch { /* ignore */ }
  }

  function loadPreferenceForActiveProfile() {
    if (window.FocusMode?.isOn()) return false; // the lesson of the day is on the full home page
    const pid = getActiveProfileId();
    const map = loadModeMap();
    if (Object.prototype.hasOwnProperty.call(map, pid)) {
      return Boolean(map[pid]);
    }
    // One-time migration from legacy device-wide key
    try {
      if (Object.keys(map).length === 0) {
        const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacy !== null) {
          const val = legacy === '1';
          map[pid] = val;
          saveModeMap(map);
          localStorage.removeItem(LEGACY_STORAGE_KEY);
          return val;
        }
      }
    } catch { /* ignore */ }
    const prof = typeof window.getActiveProfile === 'function' ? window.getActiveProfile() : null;
    return Boolean(prof && prof.ageGroup === 'age_4_5');
  }

  function savePreferenceForActiveProfile(val) {
    const pid = getActiveProfileId();
    const map = loadModeMap();
    map[pid] = Boolean(val);
    saveModeMap(map);
  }

  function clearLittleModeForProfile(pid) {
    if (!pid) return;
    const map = loadModeMap();
    if (Object.prototype.hasOwnProperty.call(map, pid)) {
      delete map[pid];
      saveModeMap(map);
    }
  }

  function syncToggleButtonsUI() {
    document.body.classList.toggle('little-kids-mode', isLittleMode);

    const hdrBtn = $('btn-little-mode-toggle');
    if (hdrBtn) {
      hdrBtn.classList.toggle('is-active', isLittleMode);
      hdrBtn.setAttribute('aria-pressed', String(isLittleMode));
      hdrBtn.title = isLittleMode
        ? 'Đang bật Chế độ Bé Nhỏ (3–5 tuổi) — Cần bố mẹ xác nhận để tắt'
        : 'Bật Chế độ Bé Nhỏ (3–5 tuổi) — Giao diện nút hình lớn tối giản';
      const labelEl = hdrBtn.querySelector('.little-toggle-label');
      if (labelEl) {
        labelEl.textContent = isLittleMode ? 'Bé Nhỏ: BẬT' : 'Bé 3–5t';
      }
    }

    const littleHome = $('little-kids-home');
    if (littleHome) {
      littleHome.setAttribute('aria-hidden', String(!isLittleMode));
    }

    // Update greeting with active child's name if available
    const greetName = $('little-greet-name');
    if (greetName && typeof window.getActiveProfile === 'function') {
      const prof = window.getActiveProfile();
      greetName.textContent = prof && prof.name ? prof.name : 'Bé yêu';
    }
  }

  function setLittleKidsMode(enabled, { announce = true, goHome = true } = {}) {
    isLittleMode = Boolean(enabled);
    savePreferenceForActiveProfile(isLittleMode);
    syncToggleButtonsUI();

    if (typeof playSoundEffect === 'function') playSoundEffect('pop');

    if (goHome && typeof openView === 'function') {
      // Stop active audio/timers cleanly before showing the clean playground
      if (typeof window.stopTracingDemo === 'function') window.stopTracingDemo();
      openView('view-home');
    }

    if (typeof window.refreshGamesUI === 'function') {
      window.refreshGamesUI(true);
    }

    if (isLittleMode) {
      // Gently default game difficulty to Easy for 3–5 year olds
      const easyBtn = $('btn-diff-easy');
      if (easyBtn && !easyBtn.classList.contains('active')) {
        easyBtn.click();
      }
      if (announce && typeof window.speakEnglish === 'function') {
        window.speakEnglish("Hello! Let's play!", 0.9);
      }
    }
  }

  function requestExitLittleKidsMode() {
    const exit = () => setLittleKidsMode(false, { announce: false, goHome: true });
    if (typeof window.requireParentGate === 'function') {
      window.requireParentGate(exit, {
        title: '👨‍👩‍👧 Tắt Chế Độ Bé Nhỏ (3–5t)',
        subtitle: 'Xác nhận Phụ huynh để chuyển sang giao diện đầy đủ.'
      });
    } else {
      exit();
    }
  }

  function toggleLittleKidsMode() {
    if (isLittleMode) {
      requestExitLittleKidsMode();
    } else {
      setLittleKidsMode(true, { announce: true, goHome: true });
    }
  }

  function bindLittleKidsEvents() {
    // Restore active profile's saved mode (or age_4_5 default) on startup
    isLittleMode = loadPreferenceForActiveProfile();
    syncToggleButtonsUI();
    if (isLittleMode && typeof window.refreshGamesUI === 'function') {
      window.refreshGamesUI(true);
    }

    $('btn-little-mode-toggle')?.addEventListener('click', toggleLittleKidsMode);
    $('btn-little-exit-mode')?.addEventListener('click', requestExitLittleKidsMode);

    // Interactive Leo mascot greeting button
    $('little-leo-btn')?.addEventListener('click', () => {
      const btn = $('little-leo-btn');
      if (btn) {
        btn.classList.remove('is-bouncing');
        void btn.offsetWidth;
        btn.classList.add('is-bouncing');
      }
      if (typeof playSoundEffect === 'function') playSoundEffect('star');
      if (typeof window.speakEnglish === 'function') {
        window.speakEnglish("Hello! I'm Leo! Tap a big picture to play!", 0.9);
      }
    });

    // 6 Giant Pictorial Home Buttons
    $('little-btn-trace')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof window.openLetterTracing === 'function') {
        window.openLetterTracing();
      } else if (typeof window.openPhonicsView === 'function') {
        window.openPhonicsView('trace');
      }
    });

    $('little-btn-books')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof window.openBooksHub === 'function') {
        window.openBooksHub('Pre-A1');
      }
    });

    $('little-btn-vocab')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof openVocabHub === 'function') {
        openVocabHub('Pre-A1');
      }
    });

    $('little-btn-abc')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof window.openPhonicsView === 'function') {
        window.openPhonicsView('board');
      }
    });

    $('little-btn-stories')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof openView === 'function') openView('view-stories-hub');
      const preBtn = document.querySelector('#stories-cefr-filter [data-slevel="Pre-A1"]');
      if (preBtn && !preBtn.classList.contains('active')) preBtn.click();
    });

    $('little-btn-games')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof window.refreshGamesUI === 'function') window.refreshGamesUI(true);
      const easyBtn = $('btn-diff-easy');
      if (easyBtn && !easyBtn.classList.contains('active')) easyBtn.click();
      if (typeof openView === 'function') openView('view-games-hub');
    });

    $('little-btn-bedtime')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof window.openBedtimeAudioView === 'function') {
        window.openBedtimeAudioView();
      } else if (typeof openView === 'function') {
        openView('view-bedtime-audio');
      }
    });

    $('little-btn-scavenger')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof window.openScavengerView === 'function') {
        window.openScavengerView('offline');
      } else if (typeof openView === 'function') {
        openView('view-scavenger');
      }
    });

    // 4 Quick 1-Tap Picture Topic Bubbles (direct into Flashcards!)
    document.querySelectorAll('#little-quick-topics [data-little-topic]').forEach(btn => {
      btn.addEventListener('click', () => {
        const topicId = btn.dataset.littleTopic;
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        if (typeof openTopicDeck === 'function' && topicId) {
          openTopicDeck(topicId);
        }
      });
    });
  }

  window.isLittleKidsMode = () => isLittleMode;
  window.setLittleKidsMode = setLittleKidsMode;
  window.toggleLittleKidsMode = toggleLittleKidsMode;
  window.clearLittleModeForProfile = clearLittleModeForProfile;
  window.refreshLittleModeUI = function () {
    isLittleMode = loadPreferenceForActiveProfile();
    syncToggleButtonsUI();
  };

  document.addEventListener('DOMContentLoaded', bindLittleKidsEvents);
})();
