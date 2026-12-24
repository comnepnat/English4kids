/**
 * English4Kids - "Luyện đọc từ khó"
 *
 * Every word the child read unclearly into the microphone is remembered (state.speechStats.weakWords, kept by
 * recordSpeechCoachAttempt). Here they come back, five at a time: hear it, see how to make the sound that slipped,
 * say it. A word read clearly leaves the list by itself.
 */
(function () {
  'use strict';

  const ROUND = 5;
  const $ = id => document.getElementById(id);
  const esc = text => String(text == null ? '' : text).replace(/[&<>"']/g, ch => `&#${ ch.charCodeAt(0) };`);

  let cardOf = null; // word -> card
  let round = null;  // { cards, at, stars: Map(card.id -> best stars) }

  /** The cards of the words to practise, the least clear first. Words out of a sentence may have no card. */
  function waiting() {
    if (!cardOf) {
      cardOf = new Map();
      TOPICS_DATA.forEach(t => t.cards.forEach(c => { const k = c.en.toLowerCase(); if (!cardOf.has(k)) cardOf.set(k, c); }));
    }
    const weak = (state.speechStats && state.speechStats.weakWords) || {};
    return Object.keys(weak)
      .filter(key => cardOf.has(key))
      .sort((a, b) => (weak[a].lastScore || 0) - (weak[b].lastScore || 0) || (weak[a].updatedAt || 0) - (weak[b].updatedAt || 0))
      .map(key => ({ card: cardOf.get(key), tip: weak[key].tip || '' }));
  }

  const isOpen = () => Boolean($('view-tricky')?.classList.contains('active'));
  const art = card => window.renderCardArtHTML(card, 'card');

  /** The way in, on top of the review page. */
  function refreshBanner() {
    const banner = $('btn-tricky-open');
    if (!banner) return;
    const list = waiting();
    banner.classList.toggle('hidden', !list.length);
    if (!list.length) return;
    banner.innerHTML = `
      <span class="tricky-faces" aria-hidden="true">${ list.slice(0, 3).map(({ card }) => `<span>${ art(card) }</span>`).join('') }</span>
      <span class="tricky-text"><strong>🎤 Luyện đọc từ khó</strong><small>${ list.length } từ bé đọc chưa rõ, mỗi lần luyện ${ Math.min(ROUND, list.length) } từ</small></span>
      <span class="tricky-go" aria-hidden="true">▶</span>`;
  }

  function open() {
    const list = waiting().slice(0, ROUND);
    if (!list.length) return;
    openView('view-tricky');
    round = { list, at: 0, stars: new Map() };
    showWord();
  }

  function leave() {
    round = null;
    if (typeof window.openSrsHub === 'function') window.openSrsHub();
  }

  function showProgress() {
    const share = Math.round(round.at / round.list.length * 100);
    $('tricky-progress-fill').style.width = `${ share }%`;
    $('tricky-progress-runner').style.left = `${ share }%`;
    $('tricky-count').textContent = `${ Math.min(round.at + 1, round.list.length) }/${ round.list.length }`;
  }

  function showWord() {
    const mine = round;
    const { card, tip } = round.list[round.at];
    const coach = window.SpeechCoach;
    let tries = 0;
    showProgress();
    $('tricky-stage').innerHTML = `
      <div class="quest-card quest-speak-card tricky-card">
        <div class="quest-look-art">${ art(card) }</div>
        <div class="quest-intro-word">${ esc(card.en) }</div>
        <div class="quest-intro-vi"><span class="tricky-ipa">${ esc(card.phonetic) }</span> ${ esc(card.vi) }</div>
        ${ tip ? `<p class="sc-tip-line">💡 ${ esc(tip) }</p>` : '' }
        <div class="quest-speak-controls">
          <button type="button" class="quest-sound-btn" id="btn-tricky-hear">🔊 Nghe mẫu</button>
          <button type="button" class="quest-sound-btn" id="btn-tricky-slow">🐢 Nghe chậm</button>
          <button type="button" class="btn-speak-mic-card" id="btn-tricky-mic">🎙️ Bấm để đọc</button>
        </div>
        <div class="card-mic-feedback hidden" id="tricky-feedback" role="status"></div>
        <div class="quest-speak-footer">
          <button type="button" class="quest-go-btn hidden" id="btn-tricky-next">Tiếp tục ➔</button>
        </div>
      </div>`;
    const box = $('tricky-feedback');
    const mic = $('btn-tricky-mic');
    const next = $('btn-tricky-next');
    const still = () => round === mine && isOpen() && box.isConnected;

    const letGo = label => { next.textContent = label; next.classList.remove('hidden'); };
    const say = rate => { coach.stopAll(); speakEnglish(card.en, rate); };
    $('btn-tricky-hear').addEventListener('click', () => say(0.88));
    $('btn-tricky-slow').addEventListener('click', () => say(0.6));
    next.addEventListener('click', () => {
      coach.stopAll();
      playSoundEffect('pop');
      round.at += 1;
      if (round.at < round.list.length) showWord(); else showEnd();
    });

    const listen = () => {
      if (coach.isActive('tricky')) { coach.finishActive(); return; }
      const media = info => info && info.audioUrl ? { audioUrl: info.audioUrl, audioBlob: info.audioBlob, mimeType: info.mimeType } : null;
      const missed = () => { tries += 1; if (tries > 1 && next.classList.contains('hidden')) letGo('Để lần sau ➔'); };
      coach.startSession({
        id: 'tricky',
        targetText: card.en,
        onStateChange(st) {
          mic.classList.toggle('is-listening', st === 'listening');
          mic.textContent = st === 'listening' ? '🔴 Đang nghe... (Bấm chấm)' : '🎙️ Bấm để đọc';
        },
        onLevel(level) { coach.updateMeter(box, level); },
        onInterim(liveText) {
          if (still()) coach.renderFeedback(box, { mode: 'listening', targetText: card.en, liveText }, { onFinish: () => coach.finishActive() });
        },
        onResult(result, recorded) {
          if (!still()) return;
          const before = mine.stars.get(card.id) || 0;
          mine.stars.set(card.id, Math.max(before, result.stars));
          const first = result.passed && before < 2;
          if (first) {
            state.stars += 1;
            state.spokenIds?.add(card.id);
            saveProgress();
            updateHeaderAndMissionUI();
          }
          if (result.passed) {
            playSoundEffect(result.stars === 3 ? 'star' : 'correct');
            if (result.stars === 3) launchConfettiBurst();
            window.CardLife?.cheer($('tricky-stage').querySelector('.quest-look-art'));
            letGo('Tiếp tục ➔');
          } else {
            playSoundEffect('pop');
            missed();
          }
          coach.renderFeedback(box, {
            mode: 'result', targetText: card.en, result, media: recorded, bonusStars: first ? 1 : 0,
            praiseOverride: result.stars === 3 ? 'Tuyệt vời! Từ này không còn khó nữa!' : result.passed ? 'Gần đúng rồi! Bé đọc thêm lần nữa cho thật rõ nhé!' : ''
          }, { onRetry: listen });
        },
        onEmpty(info) {
          if (!still()) return;
          missed();
          const recordOnly = Boolean(info && info.fallbackRecordOnly);
          if (recordOnly) letGo('Tiếp tục ➔');
          coach.renderFeedback(box, { mode: recordOnly ? 'record_only' : 'empty', targetText: card.en, media: media(info) }, { onRetry: listen });
        },
        onError(code, message, info) {
          if (!still()) return;
          letGo('Tiếp tục ➔');
          coach.renderFeedback(box, { mode: 'error', code, message, targetText: card.en, media: media(info) }, { onRetry: listen });
        }
      });
      if (coach.isActive('tricky')) {
        coach.renderFeedback(box, { mode: 'listening', targetText: card.en }, { onFinish: () => coach.finishActive() });
      }
    };
    mic.addEventListener('click', listen);
    setTimeout(() => { if (still() && !coach.isActive()) speakEnglish(card.en, 0.8); }, 450);
  }

  function showEnd() {
    showProgress();
    const { list, stars } = round;
    const clear = list.filter(({ card }) => stars.get(card.id) === 3).length;
    const left = waiting().length;
    playSoundEffect('star');
    if (clear) launchConfettiBurst();
    $('tricky-stage').innerHTML = `
      <div class="quest-card tricky-card">
        <div class="quest-intro-art"><span class="sb-pic" data-ch="leo">${ window.StoryLook?.figure('leo') || '🦁' }</span></div>
        <h2>${ clear ? `Bé đọc rõ thêm ${ clear } từ rồi!` : 'Bé luyện chăm quá!' }</h2>
        <ul class="tricky-list">${ list.map(({ card }) => `
          <li><span class="tricky-pic">${ art(card) }</span><strong>${ esc(card.en) }</strong><span aria-label="${ stars.get(card.id) || 0 } sao">${ '⭐'.repeat(stars.get(card.id) || 0) || '🌱' }</span></li>`).join('') }
        </ul>
        <div class="quest-finish-actions">
          ${ left ? `<button type="button" class="quest-go-btn" id="btn-tricky-again">🎤 Luyện tiếp (${ left } từ)</button>` : '' }
          <button type="button" class="quest-sound-btn" id="btn-tricky-done">Xong rồi</button>
        </div>
      </div>`;
    $('btn-tricky-again')?.addEventListener('click', () => { playSoundEffect('pop'); open(); });
    $('btn-tricky-done').addEventListener('click', leave);
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('btn-tricky-open')?.addEventListener('click', () => { playSoundEffect('pop'); open(); });
    $('btn-tricky-back')?.addEventListener('click', leave);
  });

  window.TrickyWords = { open, refreshBanner, waiting };
})();
