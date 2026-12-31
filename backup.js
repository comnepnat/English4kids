/**
 * English4Kids - Backup & Google Drive Sync Module
 * - Method 1: Instant JSON File Export / Import (save directly to Google Drive via iPad/PC Files)
 * - Method 2: Direct 1-Tap Google Drive Sync via Google Identity Services (GIS) + Drive API v3
 */
(function () {
  const GDRIVE_CID_KEY = 'english4kids_gdrive_client_id';
  const GDRIVE_SYNC_KEY = 'english4kids_gdrive_last_sync';
  const DRIVE_FILE_NAME = 'english4kids_progress.json';
  const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

  let accessToken = null;
  let gisLoaded = false;

  const $ = id => document.getElementById(id);

  function buildBackupPayload() {
    return {
      app: 'English4Kids',
      version: 5,
      exportedAt: new Date().toISOString(),
      stars: state.stars,
      learnedIds: Array.from(state.learnedIds),
      learnedLetters: Array.from(state.learnedLetters),
      tracedLetters: Array.from(state.tracedLetters || []),
      spokenIds: Array.from(state.spokenIds || []),
      writingCompleted: Array.from(state.writingCompleted || []),
      completedEpisodes: Array.from(state.completedEpisodes || []),
      completedBooks: Array.from(state.completedBooks || []),
      completedTalkMissions: Array.from(state.completedTalkMissions || []),
      journey: state.journey || { completedSteps: {}, completedUnits: [], activeLevel: null, selectedUnitId: null, current: null },
      lastActivity: state.lastActivity || null,
      soundEnabled: state.soundEnabled,
      srs: state.srs || { cards: {}, stats: {} },
      milestones: state.milestones || { results: {}, placement: null },
      quest: state.quest || { days: [], stickersSeen: [] },
      treehouse: state.treehouse || { starsSpent: 0, ownedItems: [], activeMascot: 'leo', equippedAccessory: null, placedDecor: [], placedPets: [] },
      activityLog: state.activityLog || {},
      scavenger: state.scavenger || { completedOffline: [], capturedWords: [] },
      speechStats: state.speechStats || { totalAttempts: 0, totalScore: 0, weakWords: {} },
      bedtimeStats: state.bedtimeStats || { pagesListened: 0, vocabListened: 0 },
      deck: state.deck,
      focus: state.focus,
      familyProfiles: typeof window.getAllProfilesBundle === 'function'
        ? window.getAllProfilesBundle()
        : null
    };
  }

  function applyBackupPayload(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('File sao lưu không hợp lệ.');
    }

    // If v4+ multi-profile family backup is present, restore all children's profiles cleanly!
    if (data.familyProfiles && typeof window.restoreAllProfilesBundle === 'function') {
      window.restoreAllProfilesBundle(data.familyProfiles);
      return;
    }

    if (typeof data.stars === 'number') state.stars = data.stars;
    if (Array.isArray(data.learnedIds)) state.learnedIds = new Set(data.learnedIds);
    if (Array.isArray(data.learnedLetters)) state.learnedLetters = new Set(data.learnedLetters);
    if (Array.isArray(data.tracedLetters)) state.tracedLetters = new Set(data.tracedLetters);
    if (Array.isArray(data.spokenIds)) state.spokenIds = new Set(data.spokenIds);
    if (Array.isArray(data.writingCompleted)) state.writingCompleted = new Set(data.writingCompleted);
    if (Array.isArray(data.completedEpisodes)) state.completedEpisodes = new Set(data.completedEpisodes);
    if (Array.isArray(data.completedBooks)) state.completedBooks = new Set(data.completedBooks);
    if (Array.isArray(data.completedTalkMissions)) state.completedTalkMissions = new Set(data.completedTalkMissions);
    if (data.journey && typeof data.journey === 'object') {
      state.journey = {
        completedSteps: data.journey.completedSteps && typeof data.journey.completedSteps === 'object' ? data.journey.completedSteps : {},
        completedUnits: Array.isArray(data.journey.completedUnits) ? data.journey.completedUnits : [],
        activeLevel: data.journey.activeLevel || null,
        selectedUnitId: data.journey.selectedUnitId || null,
        current: data.journey.current || null
      };
    }
    if (data.lastActivity && typeof data.lastActivity === 'object') state.lastActivity = data.lastActivity;
    if (typeof data.soundEnabled === 'boolean') state.soundEnabled = data.soundEnabled;
    if (data.srs && typeof data.srs === 'object') {
      state.srs = {
        cards: data.srs.cards && typeof data.srs.cards === 'object' ? data.srs.cards : {},
        stats: { ...(state.srs && state.srs.stats ? state.srs.stats : {}), ...(data.srs.stats || {}) }
      };
    }
    if (data.milestones && typeof data.milestones === 'object') {
      state.milestones = {
        results: data.milestones.results && typeof data.milestones.results === 'object' ? data.milestones.results : {},
        placement: data.milestones.placement || null
      };
    }

    if (data.quest && typeof data.quest === 'object') {
      state.quest = {
        days: Array.isArray(data.quest.days) ? data.quest.days : [],
        stickersSeen: Array.isArray(data.quest.stickersSeen) ? data.quest.stickersSeen : []
      };
    }

    if (data.treehouse && typeof data.treehouse === 'object') {
      state.treehouse = {
        starsSpent: typeof data.treehouse.starsSpent === 'number' && data.treehouse.starsSpent >= 0 ? data.treehouse.starsSpent : 0,
        ownedItems: Array.isArray(data.treehouse.ownedItems) ? data.treehouse.ownedItems.filter(i => typeof i === 'string') : [],
        activeMascot: typeof data.treehouse.activeMascot === 'string' ? data.treehouse.activeMascot : 'leo',
        equippedAccessory: typeof data.treehouse.equippedAccessory === 'string' ? data.treehouse.equippedAccessory : null,
        placedDecor: Array.isArray(data.treehouse.placedDecor) ? data.treehouse.placedDecor.filter(i => typeof i === 'string') : [],
        placedPets: Array.isArray(data.treehouse.placedPets) ? data.treehouse.placedPets.filter(i => typeof i === 'string') : []
      };
    }

    if (data.activityLog && typeof data.activityLog === 'object') {
      state.activityLog = data.activityLog;
    }

    if (data.scavenger && typeof data.scavenger === 'object') {
      state.scavenger = {
        completedOffline: Array.isArray(data.scavenger.completedOffline) ? data.scavenger.completedOffline.filter(i => typeof i === 'string') : [],
        capturedWords: Array.isArray(data.scavenger.capturedWords) ? data.scavenger.capturedWords.filter(w => w && typeof w === 'object' && typeof w.wordEn === 'string') : []
      };
    }

    if (data.speechStats && typeof data.speechStats === 'object') {
      state.speechStats = {
        totalAttempts: typeof data.speechStats.totalAttempts === 'number' && data.speechStats.totalAttempts >= 0 ? data.speechStats.totalAttempts : 0,
        totalScore: typeof data.speechStats.totalScore === 'number' && data.speechStats.totalScore >= 0 ? data.speechStats.totalScore : 0,
        weakWords: data.speechStats.weakWords && typeof data.speechStats.weakWords === 'object' ? data.speechStats.weakWords : {}
      };
    }

    if (data.bedtimeStats && typeof data.bedtimeStats === 'object') {
      state.bedtimeStats = {
        pagesListened: typeof data.bedtimeStats.pagesListened === 'number' && data.bedtimeStats.pagesListened >= 0 ? data.bedtimeStats.pagesListened : 0,
        vocabListened: typeof data.bedtimeStats.vocabListened === 'number' && data.bedtimeStats.vocabListened >= 0 ? data.bedtimeStats.vocabListened : 0
      };
    }

    if (data.deck && typeof data.deck === 'object' && data.deck.places && typeof data.deck.places === 'object') state.deck = data.deck;
    if (data.focus && typeof data.focus === 'object') state.focus = data.focus;

    saveProgress();
    updateHeaderAndMissionUI();
    if (typeof renderRecentActivityCard === 'function') renderRecentActivityCard();
    if (typeof renderTopicsGrid === 'function') renderTopicsGrid();
    if (typeof window.refreshPhonicsUI === 'function') window.refreshPhonicsUI();
    if (typeof window.refreshBooksUI === 'function') window.refreshBooksUI();
    if (typeof window.refreshTalkUI === 'function') window.refreshTalkUI();
    if (typeof window.refreshWritingUI === 'function') window.refreshWritingUI();
    if (typeof window.refreshJourneyUI === 'function') window.refreshJourneyUI();
    if (typeof window.refreshSrsUI === 'function') window.refreshSrsUI();
    if (typeof window.refreshMilestonesUI === 'function') window.refreshMilestonesUI();
    if (typeof window.refreshStoriesUI === 'function') window.refreshStoriesUI();
    if (typeof window.refreshTreehouseUI === 'function') window.refreshTreehouseUI();
    if (typeof window.refreshParentDashboardUI === 'function') window.refreshParentDashboardUI();
    if (typeof window.refreshScavengerUI === 'function') window.refreshScavengerUI();
  }

  function confirmOverwrite(sourceLabel) {
    return window.confirm(`Khôi phục từ ${ sourceLabel } sẽ GHI ĐÈ toàn bộ tiến trình hiện tại trên thiết bị này (sao, từ đã học, ôn tập, các hồ sơ của bé).\n\nBạn có chắc muốn tiếp tục?`);
  }

  function showStatus(msg, isError = false) {
    const banner = $('backup-status-banner');
    if (!banner) return;
    banner.textContent = msg;
    banner.classList.remove('hidden', 'is-error', 'is-success');
    banner.classList.add(isError ? 'is-error' : 'is-success');
  }

  function updateSyncTimestampUI(iso) {
    const el = $('gdrive-last-sync');
    if (!el) return;
    if (!iso) {
      el.textContent = 'Chưa đồng bộ lần nào.';
      return;
    }
    try {
      const d = new Date(iso);
      el.textContent = `🕒 Lần đồng bộ gần nhất: ${ d.toLocaleString('vi-VN') }`;
    } catch (e) {
      el.textContent = `🕒 Lần đồng bộ gần nhất: ${ iso }`;
    }
  }

  /* ------------------------------------------------------------------
     Method 1: Instant File Export / Import
     ------------------------------------------------------------------ */
  function exportBackupFile() {
    const payload = buildBackupPayload();
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const dateTag = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english4kids-backup-${ dateTag }.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    playSoundEffect('star');
    showStatus(`✅ Đã xuất file sao lưu (${ payload.learnedIds.length } từ, ${ payload.stars } sao)! Bạn có thể lưu file này vào Google Drive.`);
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object' || (parsed.app && parsed.app !== 'English4Kids')) {
          throw new Error('Not an English4Kids backup');
        }
        if (!confirmOverwrite('file sao lưu')) {
          showStatus('ℹ️ Đã hủy khôi phục. Tiến trình hiện tại được giữ nguyên.');
          return;
        }
        applyBackupPayload(parsed);
        playSoundEffect('star');
        launchConfettiBurst();
        showStatus(`🎉 Khôi phục thành công: ${ state.learnedIds.size } từ vựng, ${ state.learnedLetters.size } chữ ABC và ${ state.stars } sao vàng!`);
      } catch (err) {
        playSoundEffect('wrong');
        showStatus('❌ Không thể đọc file sao lưu. Hãy chọn đúng file .json đã xuất từ English4Kids.', true);
      }
    };
    reader.readAsText(file);
  }

  /* ------------------------------------------------------------------
     Method 2: Direct Google Drive Sync (GIS + Drive API v3)
     ------------------------------------------------------------------ */
  function loadGoogleIdentityScript() {
    return new Promise((resolve, reject) => {
      if (gisLoaded && window.google && window.google.accounts && window.google.accounts.oauth2) {
        resolve();
        return;
      }
      const existing = document.querySelector('script[data-gis="1"]');
      if (existing) {
        existing.addEventListener('load', () => { gisLoaded = true; resolve(); });
        existing.addEventListener('error', () => reject(new Error('Không thể tải thư viện Google Sign-In.')));
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.dataset.gis = '1';
      script.onload = () => { gisLoaded = true; resolve(); };
      script.onerror = () => reject(new Error('Không thể tải thư viện Google Sign-In (kiểm tra kết nối mạng).'));
      document.head.appendChild(script);
    });
  }

  function setDriveConnectedUI(connected) {
    const badge = $('gdrive-conn-badge');
    const upBtn = $('btn-gdrive-upload');
    const dlBtn = $('btn-gdrive-download');
    if (badge) {
      badge.textContent = connected ? '✅ Đã kết nối Drive' : 'Chưa kết nối';
      badge.className = `phase-badge ${ connected ? 'done' : 'upcoming' }`;
    }
    if (upBtn) upBtn.disabled = !connected;
    if (dlBtn) dlBtn.disabled = !connected;
  }

  async function connectGoogleDrive() {
    const cid = ($('gdrive-client-id').value || '').trim();
    if (!cid || !cid.includes('.apps.googleusercontent.com')) {
      playSoundEffect('wrong');
      showStatus('⚠️ Hãy dán Google OAuth Client ID (đuôi .apps.googleusercontent.com) và bấm Lưu trước khi kết nối.', true);
      return;
    }
    localStorage.setItem(GDRIVE_CID_KEY, cid);
    showStatus('⏳ Đang mở cửa sổ đăng nhập Google Drive...');

    try {
      await loadGoogleIdentityScript();
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: cid,
        scope: DRIVE_SCOPE,
        callback: resp => {
          if (resp.error) {
            playSoundEffect('wrong');
            showStatus(`❌ Đăng nhập Google thất bại: ${ resp.error }`, true);
            return;
          }
          accessToken = resp.access_token;
          setDriveConnectedUI(true);
          playSoundEffect('correct');
          showStatus('✅ Đã kết nối Google Drive thành công! Giờ bạn có thể bấm "Lưu lên Drive" hoặc "Tải từ Drive".');
        }
      });
      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (err) {
      playSoundEffect('wrong');
      showStatus(`❌ ${ err.message }`, true);
    }
  }

  async function findDriveBackupFileId() {
    const q = encodeURIComponent(`name='${ DRIVE_FILE_NAME }' and trashed=false`);
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${ q }&fields=files(id,name,modifiedTime)`, {
      headers: { Authorization: `Bearer ${ accessToken }` }
    });
    if (!res.ok) throw new Error(`Google Drive trả lỗi HTTP ${ res.status }`);
    const data = await res.json();
    return data.files && data.files.length > 0 ? data.files[0].id : null;
  }

  async function uploadToGoogleDrive() {
    if (!accessToken) {
      showStatus('⚠️ Bạn cần bấm "Kết nối Google Drive" trước.', true);
      return;
    }
    showStatus('☁️ Đang lưu tiến trình lên Google Drive...');
    try {
      const existingId = await findDriveBackupFileId();
      const payload = JSON.stringify(buildBackupPayload(), null, 2);

      const boundary = 'english4kids_boundary_2026';
      const metadata = JSON.stringify({
        name: DRIVE_FILE_NAME,
        mimeType: 'application/json'
      });
      const multipartBody =
        `--${ boundary }\r\n` +
        `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
        `${ metadata }\r\n` +
        `--${ boundary }\r\n` +
        `Content-Type: application/json\r\n\r\n` +
        `${ payload }\r\n` +
        `--${ boundary }--`;

      const endpoint = existingId
        ? `https://www.googleapis.com/upload/drive/v3/files/${ existingId }?uploadType=multipart`
        : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
      const method = existingId ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {
          Authorization: `Bearer ${ accessToken }`,
          'Content-Type': `multipart/related; boundary=${ boundary }`
        },
        body: multipartBody
      });
      if (!res.ok) throw new Error(`Không thể tải lên (HTTP ${ res.status })`);

      const nowIso = new Date().toISOString();
      localStorage.setItem(GDRIVE_SYNC_KEY, nowIso);
      updateSyncTimestampUI(nowIso);
      playSoundEffect('star');
      launchConfettiBurst();
      showStatus(`✅ Đã lưu tiến trình lên Google Drive (${ DRIVE_FILE_NAME }) thành công!`);
    } catch (err) {
      playSoundEffect('wrong');
      showStatus(`❌ Lỗi khi lưu lên Drive: ${ err.message }`, true);
    }
  }

  async function downloadFromGoogleDrive() {
    if (!accessToken) {
      showStatus('⚠️ Bạn cần bấm "Kết nối Google Drive" trước.', true);
      return;
    }
    showStatus('📥 Đang tìm bản sao lưu trên Google Drive...');
    try {
      const fileId = await findDriveBackupFileId();
      if (!fileId) {
        showStatus('ℹ️ Chưa tìm thấy file english4kids_progress.json trên Google Drive. Hãy bấm "Lưu lên Drive" trước nhé!', true);
        return;
      }
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${ fileId }?alt=media`, {
        headers: { Authorization: `Bearer ${ accessToken }` }
      });
      if (!res.ok) throw new Error(`Không thể tải file (HTTP ${ res.status })`);
      const parsed = await res.json();
      if (!confirmOverwrite('Google Drive')) {
        showStatus('ℹ️ Đã hủy khôi phục. Tiến trình hiện tại được giữ nguyên.');
        return;
      }
      applyBackupPayload(parsed);

      const nowIso = new Date().toISOString();
      localStorage.setItem(GDRIVE_SYNC_KEY, nowIso);
      updateSyncTimestampUI(nowIso);
      playSoundEffect('star');
      launchConfettiBurst();
      showStatus(`🎉 Đã khôi phục từ Google Drive: ${ state.learnedIds.size } từ vựng, ${ state.learnedLetters.size } chữ ABC và ${ state.stars } sao vàng!`);
    } catch (err) {
      playSoundEffect('wrong');
      showStatus(`❌ Lỗi khi tải từ Drive: ${ err.message }`, true);
    }
  }

  /* ------------------------------------------------------------------
     Event Binding
     ------------------------------------------------------------------ */
  function bindBackupEvents() {
    const modal = $('backup-modal');
    if (!modal) return;

    const savedCid = localStorage.getItem(GDRIVE_CID_KEY) || '';
    if ($('gdrive-client-id')) $('gdrive-client-id').value = savedCid;
    updateSyncTimestampUI(localStorage.getItem(GDRIVE_SYNC_KEY));

    const originCode = $('gdrive-origin-code');
    if (originCode && window.location.origin && window.location.origin.startsWith('http')) {
      originCode.textContent = window.location.origin;
    }

    $('btn-backup-modal').addEventListener('click', () => {
      const openModal = () => {
        playSoundEffect('pop');
        modal.classList.remove('hidden');
      };
      const inParentDash = Boolean($('view-parent-dashboard')?.classList.contains('active'));
      if (!inParentDash && typeof window.requireParentGate === 'function') {
        window.requireParentGate(openModal, {
          title: '☁️ Sao Lưu & Đồng Bộ',
          subtitle: 'Chỉ dành cho bố mẹ để xuất/khôi phục dữ liệu và đồng bộ Google Drive.'
        });
      } else {
        openModal();
      }
    });

    $('btn-close-backup').addEventListener('click', () => {
      playSoundEffect('pop');
      modal.classList.add('hidden');
    });

    $('btn-export-json').addEventListener('click', exportBackupFile);
    $('btn-import-json').addEventListener('click', () => {
      $('input-import-json').value = '';
      $('input-import-json').click();
    });
    $('input-import-json').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (file) handleImportFile(file);
    });

    $('btn-save-client-id').addEventListener('click', () => {
      const val = ($('gdrive-client-id').value || '').trim();
      localStorage.setItem(GDRIVE_CID_KEY, val);
      playSoundEffect('pop');
      showStatus(val ? '✅ Đã lưu Google Client ID! Bấm "Kết nối Google Drive" để đăng nhập.' : 'ℹ️ Đã xóa Google Client ID.');
    });

    $('btn-gdrive-connect').addEventListener('click', connectGoogleDrive);
    $('btn-gdrive-upload').addEventListener('click', uploadToGoogleDrive);
    $('btn-gdrive-download').addEventListener('click', downloadFromGoogleDrive);

    $('btn-copy-origin').addEventListener('click', async () => {
      const text = $('gdrive-origin-code').textContent;
      try {
        await navigator.clipboard.writeText(text);
        showStatus(`📋 Đã sao chép địa chỉ: ${ text }`);
      } catch (e) {
        showStatus(`ℹ️ Địa chỉ cần dán vào Google Cloud: ${ text }`);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', bindBackupEvents);
})();
