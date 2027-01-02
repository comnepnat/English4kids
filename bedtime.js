/**
 * English4Kids — Hands-Free Car & Bedtime Audio Player (bedtime.js)
 * -----------------------------------------------------------------
 * Continuous screen-free listening mode designed for car rides & bedtime:
 * 1. Continuous 16-Book Studio Audio Playlist using all 96 pre-generated Kokoro MP3s
 *    (`assets/audio/books/${bookId}_p${pageNum}.mp3`) with graceful TTS fallback.
 * 2. Passive Vocabulary & Sentence Playlist across all 50 topics (defaults to active Journey unit).
 * 3. Optional EN-only vs EN -> VI bilingual narration (`vi-VN` voice when available).
 * 4. Eye-friendly warm dark Night Mode (default ON) + 10 / 20 / 30 min Sleep Timer.
 * 5. Lock-screen & car stereo integration via `navigator.mediaSession`.
 */
(function () {
  'use strict';

  const PREFS_KEY = 'e4k_bedtime_prefs_v1';
  const $ = id => document.getElementById(id);

  let prefs = {
    source: 'books',       // 'books' | 'vocab'
    bookFilter: 'all',     // 'age' | 'all' | 'fairytale' | 'fable'
    vocabTopicId: 'animals',
    bilingual: false,
    nightMode: true,
    disabledBooks: []
  };

  let isPlaying = false;
  let playToken = 0;
  let audioEl = null;
  let pauseTimer = null;
  let sleepInterval = null;
  let sleepRemainingSec = 0;
  let sleepSelectedMin = 0;

  let bookPlaylist = [];
  let bookIdx = 0;
  let pageIdx = 0;
  let vocabIdx = 0;
  let currentAudioUrl = '';

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          prefs = { ...prefs, ...parsed };
          if (!Array.isArray(prefs.disabledBooks)) prefs.disabledBooks = [];
        }
      }
    } catch { /* ignore */ }
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch { /* ignore */ }
  }

  function getDefaultJourneyTopicId() {
    try {
      if (typeof window.getJourneyUnits === 'function' && typeof state !== 'undefined' && state.journey) {
        const units = window.getJourneyUnits();
        const sel = units.find(u => u.id === state.journey.selectedUnitId);
        if (sel && sel.topicId) return sel.topicId;
        const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
        if (ag && ag.starterTopicId) return ag.starterTopicId;
      }
    } catch { /* ignore */ }
    return (typeof TOPICS_DATA !== 'undefined' && TOPICS_DATA[0]) ? TOPICS_DATA[0].id : 'animals';
  }

  function getFilteredBooks() {
    if (typeof BOOKS_DATA === 'undefined' || !Array.isArray(BOOKS_DATA)) return [];
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    if (prefs.bookFilter === 'age' && ag) {
      const matched = BOOKS_DATA.filter(b => ag.levels.includes(b.level));
      return matched.length ? matched : BOOKS_DATA;
    }
    if (prefs.bookFilter === 'fairytale') {
      return BOOKS_DATA.filter(b => b.category === 'fairytale');
    }
    if (prefs.bookFilter === 'fable') {
      return BOOKS_DATA.filter(b => b.category === 'fable');
    }
    return BOOKS_DATA;
  }

  function rebuildBookPlaylist() {
    const filtered = getFilteredBooks();
    const enabled = filtered.filter(b => !prefs.disabledBooks.includes(b.id));
    bookPlaylist = enabled.length ? enabled : filtered;
    if (bookIdx >= bookPlaylist.length) {
      bookIdx = 0;
      pageIdx = 0;
    }
  }

  function getActiveVocabTopic() {
    if (typeof TOPICS_DATA === 'undefined' || !Array.isArray(TOPICS_DATA)) return null;
    return TOPICS_DATA.find(t => t.id === prefs.vocabTopicId) || TOPICS_DATA[0];
  }

  /* ==========================================================================
     AUDIO ENGINE HELPERS (KOKORO STUDIO MP3 + TTS FALLBACK + VI BILINGUAL)
     ========================================================================== */
  function clearActiveAudio() {
    if (pauseTimer) {
      clearTimeout(pauseTimer);
      pauseTimer = null;
    }
    if (audioEl) {
      try {
        audioEl.onended = null;
        audioEl.onerror = null;
        audioEl.pause();
        audioEl.src = '';
      } catch { /* ignore */ }
      audioEl = null;
    }
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
  }

  function waitMs(ms, token) {
    return new Promise(resolve => {
      pauseTimer = setTimeout(() => {
        pauseTimer = null;
        resolve(token === playToken && isPlaying);
      }, ms);
    });
  }

  function playStudioMp3(url, fallbackText, token) {
    currentAudioUrl = url;
    const metaEl = $('bt-audio-source-tag');
    if (metaEl) metaEl.dataset.audioSrc = url;

    return new Promise(resolve => {
      if (token !== playToken || !isPlaying) {
        resolve(false);
        return;
      }

      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        if (audioEl === audio) audioEl = null;
        resolve(ok && token === playToken && isPlaying);
      };

      const fallbackToTts = () => {
        if (settled || token !== playToken || !isPlaying) {
          done(false);
          return;
        }
        if (typeof window.speakEnglish === 'function') {
          window.speakEnglish(fallbackText, 0.9);
          if (typeof window.afterSpeech === 'function') {
            window.afterSpeech(() => done(true), { gap: 400, max: 14000 });
          } else {
            setTimeout(() => done(true), 2400);
          }
        } else {
          setTimeout(() => done(true), 2000);
        }
      };

      if (!url) {
        fallbackToTts();
        return;
      }

      const audio = new Audio();
      audioEl = audio;
      audio.preload = 'auto';
      const spd = typeof window.getSpeechSpeed === 'function' ? window.getSpeechSpeed() : 1.0;
      audio.playbackRate = Math.max(0.65, Math.min(1.4, spd));
      if ('preservesPitch' in audio) audio.preservesPitch = true;
      audio.src = url;

      audio.onended = () => done(true);
      audio.onerror = () => fallbackToTts();

      try {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => fallbackToTts());
        }
      } catch {
        fallbackToTts();
      }
    });
  }

  function speakEnglishAsync(text, rate, token) {
    return new Promise(resolve => {
      if (token !== playToken || !isPlaying || !text) {
        resolve(false);
        return;
      }
      if (typeof window.speakEnglish === 'function') {
        window.speakEnglish(text, rate);
        if (typeof window.afterSpeech === 'function') {
          window.afterSpeech(() => resolve(token === playToken && isPlaying), { gap: 300, max: 14000 });
          return;
        }
      }
      setTimeout(() => resolve(token === playToken && isPlaying), 1800);
    });
  }

  function speakVietnameseAsync(text, token) {
    return new Promise(resolve => {
      if (token !== playToken || !isPlaying || !text) {
        resolve(false);
        return;
      }
      if (!('speechSynthesis' in window)) {
        setTimeout(() => resolve(token === playToken && isPlaying), 900);
        return;
      }
      try {
        const voices = window.speechSynthesis.getVoices() || [];
        const viVoice = voices.find(v => /^vi/i.test(v.lang || ''));
        if (!viVoice) {
          // Graceful pause when device has no Vietnamese TTS voice installed
          setTimeout(() => resolve(token === playToken && isPlaying), 1100);
          return;
        }
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = 'vi-VN';
        utt.voice = viVoice;
        utt.rate = 0.95;
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          resolve(token === playToken && isPlaying);
        };
        utt.onend = finish;
        utt.onerror = finish;
        window.speechSynthesis.speak(utt);
        // Safety cap so a stuck synth never freezes bedtime playback
        setTimeout(finish, 12000);
      } catch {
        setTimeout(() => resolve(token === playToken && isPlaying), 900);
      }
    });
  }

  /* ==========================================================================
     MEDIA SESSION (LOCK SCREEN & CAR STEREO CONTROLS)
     ========================================================================== */
  function updateMediaSession(title, artist, artworkSrc) {
    if (!('mediaSession' in navigator)) return;
    try {
      if (typeof MediaMetadata !== 'undefined') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: title || 'English4Kids Audio',
          artist: artist || 'English4Kids • Nghe Rảnh Tay',
          album: prefs.source === 'books' ? '19 Truyện Tranh Giọng Studio' : 'Chuỗi Từ Vựng Theo Chặng',
          artwork: artworkSrc ? [{ src: artworkSrc, sizes: '512x512', type: 'image/webp' }] : []
        });
      }
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => startPlayback());
      navigator.mediaSession.setActionHandler('pause', () => pausePlayback());
      navigator.mediaSession.setActionHandler('previoustrack', () => stepTrack(-1));
      navigator.mediaSession.setActionHandler('nexttrack', () => stepTrack(1));
    } catch { /* ignore unsupported environments */ }
  }

  /* ==========================================================================
     CONTINUOUS PLAYBACK LOOP
     ========================================================================== */
  async function runPlaybackLoop(token) {
    while (isPlaying && token === playToken) {
      if (prefs.source === 'books') {
        rebuildBookPlaylist();
        if (bookPlaylist.length === 0) {
          pausePlayback();
          return;
        }
        const book = bookPlaylist[bookIdx] || bookPlaylist[0];
        const pages = book.pages || [];
        if (pageIdx >= pages.length) {
          pageIdx = 0;
          bookIdx = (bookIdx + 1) % bookPlaylist.length;
          continue;
        }
        const page = pages[pageIdx];
        const mp3Url = book.hasStudioMp3 === false ? '' : `assets/audio/books/${ book.id }_p${ pageIdx + 1 }.mp3`;
        renderNowPlaying();
        updateMediaSession(
          `${ book.titleEn } (Trang ${ pageIdx + 1 }/${ pages.length })`,
          book.titleVi,
          'assets/icons/icon-512-v2.png'
        );

        const okEn = await playStudioMp3(mp3Url, page.en, token);
        if (!okEn) return;
        if (typeof window.recordBedtimeProgress === 'function') window.recordBedtimeProgress('page');

        if (prefs.bilingual && page.vi) {
          const okGap = await waitMs(500, token);
          if (!okGap) return;
          const okVi = await speakVietnameseAsync(page.vi, token);
          if (!okVi) return;
        }

        const okNext = await waitMs(1100, token);
        if (!okNext) return;

        pageIdx += 1;
        if (pageIdx >= pages.length) {
          pageIdx = 0;
          bookIdx = (bookIdx + 1) % bookPlaylist.length;
        }
      } else {
        const topic = getActiveVocabTopic();
        if (!topic || !topic.cards || topic.cards.length === 0) {
          pausePlayback();
          return;
        }
        if (vocabIdx >= topic.cards.length) vocabIdx = 0;
        const card = topic.cards[vocabIdx];
        currentAudioUrl = '';
        renderNowPlaying();
        updateMediaSession(
          `${ card.en } — ${ card.vi }`,
          `${ topic.titleVi } (${ topic.level })`,
          'assets/icons/icon-512-v2.png'
        );

        const okWord = await speakEnglishAsync(card.en, 0.88, token);
        if (!okWord) return;

        const okPause1 = await waitMs(850, token);
        if (!okPause1) return;

        if (card.exampleEn) {
          const okSent = await speakEnglishAsync(card.exampleEn, 0.88, token);
          if (!okSent) return;
        }

        if (prefs.bilingual && card.vi) {
          const okPause2 = await waitMs(450, token);
          if (!okPause2) return;
          const okVi = await speakVietnameseAsync(card.vi, token);
          if (!okVi) return;
        }

        if (typeof window.recordBedtimeProgress === 'function') window.recordBedtimeProgress('vocab');

        const okPause3 = await waitMs(1200, token);
        if (!okPause3) return;

        vocabIdx = (vocabIdx + 1) % topic.cards.length;
      }
    }
  }

  function startPlayback() {
    if (isPlaying) return;
    isPlaying = true;
    playToken += 1;
    const token = playToken;
    renderPlayerControls();
    runPlaybackLoop(token);
  }

  function pausePlayback(statusNote = '') {
    isPlaying = false;
    playToken += 1;
    clearActiveAudio();
    renderPlayerControls();
    if (statusNote) {
      const statusEl = $('bt-status-banner');
      if (statusEl) {
        statusEl.textContent = statusNote;
        statusEl.classList.remove('hidden');
      }
    }
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.playbackState = 'paused'; } catch { /* ignore */ }
    }
  }

  function togglePlayPause() {
    if (isPlaying) {
      pausePlayback();
    } else {
      const statusEl = $('bt-status-banner');
      if (statusEl) statusEl.classList.add('hidden');
      startPlayback();
    }
  }

  function stepTrack(delta) {
    const wasPlaying = isPlaying;
    clearActiveAudio();
    playToken += 1;

    if (prefs.source === 'books') {
      rebuildBookPlaylist();
      if (bookPlaylist.length === 0) return;
      const curBook = bookPlaylist[bookIdx] || bookPlaylist[0];
      const pagesCount = (curBook.pages || []).length || 6;
      pageIdx += delta;
      if (pageIdx >= pagesCount) {
        pageIdx = 0;
        bookIdx = (bookIdx + 1) % bookPlaylist.length;
      } else if (pageIdx < 0) {
        bookIdx = (bookIdx - 1 + bookPlaylist.length) % bookPlaylist.length;
        const prevBook = bookPlaylist[bookIdx];
        pageIdx = Math.max(0, ((prevBook.pages || []).length || 6) - 1);
      }
    } else {
      const topic = getActiveVocabTopic();
      const len = topic && topic.cards ? topic.cards.length : 1;
      vocabIdx = (vocabIdx + delta + len) % len;
    }

    renderNowPlaying();
    renderPlaylistDrawer();
    if (wasPlaying) {
      isPlaying = true;
      runPlaybackLoop(playToken);
    }
  }

  /* ==========================================================================
     SLEEP TIMER (10 / 20 / 30 MIN)
     ========================================================================== */
  function formatCountdown(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${ String(m).padStart(2, '0') }:${ String(s).padStart(2, '0') }`;
  }

  function setSleepTimer(minutes) {
    sleepSelectedMin = minutes;
    if (sleepInterval) {
      clearInterval(sleepInterval);
      sleepInterval = null;
    }
    if (minutes <= 0) {
      sleepRemainingSec = 0;
      renderSleepTimerUI();
      return;
    }
    sleepRemainingSec = minutes * 60;
    renderSleepTimerUI();
    sleepInterval = setInterval(() => {
      if (sleepRemainingSec <= 1) {
        clearInterval(sleepInterval);
        sleepInterval = null;
        sleepRemainingSec = 0;
        sleepSelectedMin = 0;
        pausePlayback('🌙 Hết giờ hẹn tắt — Chúc bé ngủ thật ngon nhé!');
        renderSleepTimerUI();
        return;
      }
      sleepRemainingSec -= 1;
      renderSleepTimerUI();
    }, 1000);
  }

  function renderSleepTimerUI() {
    document.querySelectorAll('#bt-sleep-pills [data-bt-sleep]').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.btSleep) === sleepSelectedMin);
    });
    const badge = $('bt-sleep-countdown');
    if (badge) {
      if (sleepRemainingSec > 0) {
        badge.textContent = `⏲️ Tự tắt sau ${ formatCountdown(sleepRemainingSec) }`;
        badge.classList.remove('hidden');
      } else {
        badge.textContent = '';
        badge.classList.add('hidden');
      }
    }
  }

  /* ==========================================================================
     UI RENDERING
     ========================================================================== */
  function syncNightModeUI() {
    const view = $('view-bedtime-audio');
    if (view) view.classList.toggle('is-night-mode', !!prefs.nightMode);
    const btn = $('btn-bt-night-toggle');
    if (btn) {
      btn.textContent = prefs.nightMode ? '🌙 Nền Tối: BẬT' : '☀️ Nền Sáng';
      btn.setAttribute('aria-pressed', String(!!prefs.nightMode));
    }
  }

  function syncBilingualUI() {
    const btnEn = $('btn-bt-lang-en');
    const btnBi = $('btn-bt-lang-bi');
    if (btnEn) btnEn.classList.toggle('active', !prefs.bilingual);
    if (btnBi) btnBi.classList.toggle('active', !!prefs.bilingual);
  }

  function renderPlayerControls() {
    const playBtn = $('btn-bt-play');
    if (playBtn) {
      playBtn.textContent = isPlaying ? '⏸ Tạm dừng' : '▶ Phát ngay';
      playBtn.classList.toggle('is-playing', isPlaying);
    }
  }

  function renderNowPlaying() {
    const artBox = $('bt-cover-art');
    const titleEl = $('bt-now-title');
    const subEl = $('bt-now-subtitle');
    const enEl = $('bt-caption-en');
    const viEl = $('bt-caption-vi');
    const tagEl = $('bt-audio-source-tag');

    if (prefs.source === 'books') {
      rebuildBookPlaylist();
      const book = bookPlaylist[bookIdx] || bookPlaylist[0];
      if (!book) return;
      const page = (book.pages && book.pages[pageIdx]) || book.pages[0];
      const mp3Url = `assets/audio/books/${ book.id }_p${ pageIdx + 1 }.mp3`;
      currentAudioUrl = mp3Url;

      if (artBox) {
        const Art = window.StorybookArt;
        const first = (page.chars || [])[0]?.id || (page.props || []).filter(p => p.role === 'actor').map(p => Art.castOf(p.emoji, p.who))[0] || 'leo';
        artBox.innerHTML = `
          ${ Art.placeStill(page.place) }
          <span class="bt-cover-friend" role="img" aria-label="${ escapeHtml(book.titleVi) }">${ window.StoryLook.figure(first, { still: true }) }</span>
          <span class="bt-cover-badge">${ escapeHtml(book.level) } • Trang ${ pageIdx + 1 }/${ book.pages.length }</span>
        `;
      }
      if (titleEl) titleEl.textContent = `${ book.coverEmoji || '📖' } ${ book.titleVi }`;
      if (subEl) subEl.textContent = `${ book.titleEn } • Cuốn ${ bookIdx + 1 }/${ bookPlaylist.length }`;
      if (enEl) enEl.textContent = page ? page.en : '';
      if (viEl) viEl.textContent = page ? page.vi : '';
      if (tagEl) {
        tagEl.textContent = `🎙️ Giọng Studio Kokoro MP3 • ${ book.id }_p${ pageIdx + 1 }.mp3`;
        tagEl.dataset.audioSrc = mp3Url;
      }
    } else {
      const topic = getActiveVocabTopic();
      if (!topic) return;
      const card = topic.cards[vocabIdx] || topic.cards[0];
      if (!card) return;

      if (artBox) {
        artBox.innerHTML = `
          <div class="bt-vocab-art-card">
            <span class="bt-vocab-big-emoji" aria-hidden="true">${ window.renderCardArtHTML?.(card, 'compact') || card.emoji || topic.icon || '📚' }</span>
            <span class="bt-vocab-ipa">${ escapeHtml(card.phonetic || '') }</span>
          </div>
          <span class="bt-cover-badge">${ escapeHtml(topic.level) } • Từ ${ vocabIdx + 1 }/${ topic.cards.length }</span>
        `;
      }
      if (titleEl) titleEl.textContent = `${ card.en } — ${ card.vi }`;
      if (subEl) subEl.textContent = `${ topic.icon } ${ topic.titleVi } (${ topic.titleEn })`;
      if (enEl) enEl.textContent = card.exampleEn || card.en;
      if (viEl) viEl.textContent = card.exampleVi || card.vi;
      if (tagEl) {
        tagEl.textContent = `📚 Nghe thụ động từ vựng • ${ topic.titleVi }`;
        tagEl.dataset.audioSrc = '';
      }
    }
  }

  function renderSourcePanels() {
    document.querySelectorAll('#bt-source-tabs [data-bt-source]').forEach(btn => {
      const active = btn.dataset.btSource === prefs.source;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    const booksPane = $('bt-books-options');
    const vocabPane = $('bt-vocab-options');
    if (booksPane) booksPane.classList.toggle('hidden', prefs.source !== 'books');
    if (vocabPane) vocabPane.classList.toggle('hidden', prefs.source !== 'vocab');

    document.querySelectorAll('#bt-book-filter-pills [data-bt-bfilter]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.btBfilter === prefs.bookFilter);
    });

    // Populate 50-topic dropdown once or sync selection
    const sel = $('bt-vocab-topic-select');
    if (sel && typeof TOPICS_DATA !== 'undefined') {
      if (sel.options.length === 0) {
        sel.innerHTML = TOPICS_DATA.map(t => (
          `<option value="${ escapeHtml(t.id) }">[${ escapeHtml(t.level) }] ${ t.icon } ${ escapeHtml(t.titleVi) } (${ escapeHtml(t.titleEn) })</option>`
        )).join('');
      }
      sel.value = prefs.vocabTopicId;
    }

    renderPlaylistDrawer();
  }

  function renderPlaylistDrawer() {
    const listEl = $('bt-playlist-grid');
    if (!listEl) return;

    if (prefs.source === 'books') {
      const filtered = getFilteredBooks();
      rebuildBookPlaylist();
      const activeBook = bookPlaylist[bookIdx];

      listEl.innerHTML = filtered.map(book => {
        const disabled = prefs.disabledBooks.includes(book.id);
        const isCurrent = activeBook && activeBook.id === book.id;
        return `
          <div class="bt-pl-row ${ isCurrent ? 'is-current' : '' } ${ disabled ? 'is-muted' : '' }">
            <button type="button" class="bt-pl-pick" data-bt-pick-book="${ escapeHtml(book.id) }">
              <span class="bt-pl-icon">${ book.coverEmoji || '📖' }</span>
              <div class="bt-pl-copy">
                <strong>${ escapeHtml(book.titleVi) }</strong>
                <span>${ escapeHtml(book.titleEn) } • ${ escapeHtml(book.level) } (6 trang MP3)</span>
              </div>
            </button>
            <button type="button" class="bt-pl-toggle" data-bt-toggle-book="${ escapeHtml(book.id) }" title="Bật/tắt cuốn này trong danh sách phát">
              ${ disabled ? '➕ Bật' : '✅ Có' }
            </button>
          </div>
        `;
      }).join('');

      listEl.querySelectorAll('[data-bt-pick-book]').forEach(btn => {
        btn.addEventListener('click', () => {
          const bId = btn.dataset.btPickBook;
          prefs.disabledBooks = prefs.disabledBooks.filter(id => id !== bId);
          savePrefs();
          rebuildBookPlaylist();
          const idx = bookPlaylist.findIndex(b => b.id === bId);
          if (idx >= 0) {
            bookIdx = idx;
            pageIdx = 0;
          }
          const wasPlaying = isPlaying;
          clearActiveAudio();
          playToken += 1;
          renderNowPlaying();
          renderPlaylistDrawer();
          if (wasPlaying) {
            isPlaying = true;
            runPlaybackLoop(playToken);
          } else {
            startPlayback();
          }
        });
      });

      listEl.querySelectorAll('[data-bt-toggle-book]').forEach(btn => {
        btn.addEventListener('click', () => {
          const bId = btn.dataset.btToggleBook;
          if (prefs.disabledBooks.includes(bId)) {
            prefs.disabledBooks = prefs.disabledBooks.filter(id => id !== bId);
          } else {
            prefs.disabledBooks.push(bId);
          }
          savePrefs();
          rebuildBookPlaylist();
          renderPlaylistDrawer();
        });
      });
    } else {
      const topic = getActiveVocabTopic();
      if (!topic) return;
      listEl.innerHTML = topic.cards.slice(0, 20).map((card, i) => `
        <button type="button" class="bt-pl-row is-vocab-row ${ i === vocabIdx ? 'is-current' : '' }" data-bt-pick-word="${ i }">
          <span class="bt-pl-icon">${ window.renderCardArtHTML?.(card, 'compact') || card.emoji || '✨' }</span>
          <div class="bt-pl-copy">
            <strong>${ escapeHtml(card.en) } <small>${ escapeHtml(card.phonetic || '') }</small></strong>
            <span>${ escapeHtml(card.vi) }</span>
          </div>
        </button>
      `).join('');

      listEl.querySelectorAll('[data-bt-pick-word]').forEach(btn => {
        btn.addEventListener('click', () => {
          vocabIdx = parseInt(btn.dataset.btPickWord, 10) || 0;
          clearActiveAudio();
          playToken += 1;
          renderNowPlaying();
          renderPlaylistDrawer();
          isPlaying = true;
          renderPlayerControls();
          runPlaybackLoop(playToken);
        });
      });
    }
  }

  function openBedtimeAudioView() {
    if (typeof playSoundEffect === 'function') playSoundEffect('pop');
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    if (!prefs.vocabTopicId || !getActiveVocabTopic()) {
      prefs.vocabTopicId = getDefaultJourneyTopicId();
    }
    if (typeof openView === 'function') openView('view-bedtime-audio');
    syncNightModeUI();
    syncBilingualUI();
    renderSourcePanels();
    renderNowPlaying();
    renderPlayerControls();
    renderSleepTimerUI();
  }

  function bindEvents() {
    loadPrefs();
    if (!prefs.vocabTopicId) prefs.vocabTopicId = getDefaultJourneyTopicId();

    $('hub-btn-bedtime')?.addEventListener('click', openBedtimeAudioView);

    $('btn-bedtime-back')?.addEventListener('click', () => {
      pausePlayback();
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof openView === 'function') openView('view-home');
    });

    $('btn-bt-play')?.addEventListener('click', togglePlayPause);
    $('btn-bt-prev')?.addEventListener('click', () => stepTrack(-1));
    $('btn-bt-next')?.addEventListener('click', () => stepTrack(1));

    $('btn-bt-night-toggle')?.addEventListener('click', () => {
      prefs.nightMode = !prefs.nightMode;
      savePrefs();
      syncNightModeUI();
    });

    $('btn-bt-lang-en')?.addEventListener('click', () => {
      prefs.bilingual = false;
      savePrefs();
      syncBilingualUI();
    });

    $('btn-bt-lang-bi')?.addEventListener('click', () => {
      prefs.bilingual = true;
      savePrefs();
      syncBilingualUI();
    });

    document.querySelectorAll('#bt-source-tabs [data-bt-source]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextSource = btn.dataset.btSource;
        if (nextSource === prefs.source) return;
        const wasPlaying = isPlaying;
        pausePlayback();
        prefs.source = nextSource;
        savePrefs();
        renderSourcePanels();
        renderNowPlaying();
        if (wasPlaying) startPlayback();
      });
    });

    document.querySelectorAll('#bt-book-filter-pills [data-bt-bfilter]').forEach(btn => {
      if (btn.dataset.btBfilter === 'all' && typeof BOOKS_DATA !== 'undefined' && Array.isArray(BOOKS_DATA)) {
        btn.textContent = `🌈 Tất cả (${ BOOKS_DATA.length })`;
      }
      btn.addEventListener('click', () => {
        prefs.bookFilter = btn.dataset.btBfilter;
        bookIdx = 0;
        pageIdx = 0;
        savePrefs();
        rebuildBookPlaylist();
        renderSourcePanels();
        renderNowPlaying();
      });
    });

    $('bt-vocab-topic-select')?.addEventListener('change', e => {
      prefs.vocabTopicId = e.target.value;
      vocabIdx = 0;
      savePrefs();
      const wasPlaying = isPlaying;
      clearActiveAudio();
      playToken += 1;
      renderNowPlaying();
      renderPlaylistDrawer();
      if (wasPlaying) {
        isPlaying = true;
        runPlaybackLoop(playToken);
      }
    });

    document.querySelectorAll('#bt-sleep-pills [data-bt-sleep]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mins = parseInt(btn.dataset.btSleep, 10) || 0;
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        setSleepTimer(mins);
      });
    });
  }

  window.openBedtimeAudioView = openBedtimeAudioView;
  window.stopBedtimePlayer = () => pausePlayback();
  window.getBedtimePlayerState = () => ({
    isPlaying,
    source: prefs.source,
    bilingual: prefs.bilingual,
    nightMode: prefs.nightMode,
    sleepSelectedMin,
    sleepRemainingSec,
    currentAudioUrl,
    bookIdx,
    pageIdx,
    vocabIdx
  });

  document.addEventListener('DOMContentLoaded', bindEvents);
})();
