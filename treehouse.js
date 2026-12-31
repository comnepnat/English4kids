/**
 * English4Kids — Leo's Treehouse & Star Shop (treehouse.js)
 * ---------------------------------------------------------
 * Gamified reward loop using a separate spendable star wallet:
 *   spendableStars = Math.max(0, state.stars - state.treehouse.starsSpent)
 * Lifetime `state.stars` on the header is NEVER reduced when buying items.
 *
 * Features:
 * - 24 unlockable items across 3 categories:
 *     8 Mascot Accessories (worn directly on Leo / Mimi / Toby / Lulu)
 *     10 Treehouse Decorations (placed on the meadow & treehouse stage)
 *     6 Animated Companion Pets (flutter/hop on stage and speak when tapped)
 * - Interactive stage (#treehouse-stage) on the storybook meadow, with the friend the child picked
 * - Per-child profile persistence via state.treehouse (synced with backup.js)
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);

  const MASCOTS = [
    { id: 'leo',  name: 'Sư Tử Leo',    icon: '🦁', en: 'Leo' },
    { id: 'mimi', name: 'Gấu Trúc Mimi', icon: '🐼', en: 'Mimi' },
    { id: 'toby', name: 'Cáo Toby',     icon: '🦊', en: 'Toby' },
    { id: 'lulu', name: 'Thỏ Lulu',     icon: '🐰', en: 'Lulu' }
  ];

  /** Where each friend wears things: x and y as a share of the drawing. */
  const WEARS_AT = {
    leo:  { 'head': [0.5, 0.1], 'head-side': [0.25, 0.14], 'head-wide': [0.5, 0.12], 'eyes': [0.545, 0.27], 'neck': [0.49, 0.5], 'back': [0.49, 0.36] },
    mimi: { 'head': [0.48, 0.13], 'head-side': [0.25, 0.15], 'head-wide': [0.48, 0.13], 'eyes': [0.49, 0.3], 'neck': [0.48, 0.47], 'back': [0.48, 0.36] },
    toby: { 'head': [0.54, 0.13], 'head-side': [0.69, 0.13], 'head-wide': [0.54, 0.13], 'eyes': [0.46, 0.29], 'neck': [0.5, 0.47], 'back': [0.48, 0.38] },
    lulu: { 'head': [0.5, 0.33], 'head-side': [0.7, 0.35], 'head-wide': [0.5, 0.33], 'eyes': [0.51, 0.425], 'neck': [0.51, 0.6], 'back': [0.51, 0.52] }
  };

  const TREEHOUSE_ITEMS = [
    // --- 8 Mascot Accessories (worn on active mascot) ---
    {
      id: 'acc_bow',
      category: 'accessory',
      nameVi: 'Nơ Hồng Xinh',
      nameEn: 'Pink Bow',
      icon: '🎀',
      cost: 10,
      slot: 'head-side',
      phrase: 'What a cute pink bow! Thank you!'
    },
    {
      id: 'acc_explorer',
      category: 'accessory',
      nameVi: 'Mũ Thám Hiểm',
      nameEn: 'Explorer Hat',
      icon: '🤠',
      cost: 15,
      slot: 'head',
      phrase: 'Let us go on an English adventure!'
    },
    {
      id: 'acc_glasses',
      category: 'accessory',
      nameVi: 'Kính Phi Công',
      nameEn: 'Cool Sunglasses',
      icon: '🕶️',
      cost: 15,
      slot: 'eyes',
      phrase: 'Look at my cool sunglasses! Ready to fly!'
    },
    {
      id: 'acc_crown',
      category: 'accessory',
      nameVi: 'Vương Miện Vàng',
      nameEn: 'Golden Crown',
      icon: '👑',
      cost: 20,
      slot: 'head',
      phrase: 'Look at my golden crown! Let us earn more stars!'
    },
    {
      id: 'acc_scarf',
      category: 'accessory',
      nameVi: 'Khăn Quàng Mùa Đông',
      nameEn: 'Cozy Scarf',
      icon: '🧣',
      cost: 20,
      slot: 'neck',
      phrase: 'My winter scarf is so warm and cozy!'
    },
    {
      id: 'acc_headphones',
      category: 'accessory',
      nameVi: 'Tai Nghe Âm Nhạc',
      nameEn: 'Music Headphones',
      icon: '🎧',
      cost: 25,
      slot: 'head-wide',
      phrase: 'I love listening to English songs and stories!'
    },
    {
      id: 'acc_cape',
      category: 'accessory',
      nameVi: 'Áo Choàng Siêu Anh Hùng',
      nameEn: 'Superhero Cape',
      icon: '🦸',
      cost: 35,
      slot: 'back',
      phrase: 'Super learner to the rescue! You are amazing!'
    },
    {
      id: 'acc_wizard',
      category: 'accessory',
      nameVi: 'Mũ Pháp Sư',
      nameEn: 'Wizard Hat',
      icon: '🧙',
      cost: 45,
      slot: 'head',
      phrase: 'Abracadabra! Magic English words everywhere!'
    },

    // --- 10 Treehouse Decorations (placed on stage) ---
    {
      id: 'dec_sunflower',
      category: 'decor',
      nameVi: 'Vườn Hoa Hướng Dương',
      nameEn: 'Sunflower Garden',
      icon: '🌻',
      cost: 15,
      x: 8, y: 84, size: 'md',
      phrase: 'Look at the bright yellow sunflowers!'
    },
    {
      id: 'dec_balloons',
      category: 'decor',
      nameVi: 'Bóng Bay Sắc Màu',
      nameEn: 'Colorful Balloons',
      icon: '🎈',
      cost: 15,
      x: 91, y: 24, size: 'md', anim: 'float',
      phrase: 'Balloons floating in the sky! Party time!'
    },
    {
      id: 'dec_swing',
      category: 'decor',
      nameVi: 'Xích Đu Gỗ',
      nameEn: 'Wooden Swing',
      icon: '🪢',
      cost: 20,
      x: 37, y: 40, size: 'md', anim: 'sway',
      phrase: 'Whee! Swinging high on the wooden swing!'
    },
    {
      id: 'dec_lantern',
      category: 'decor',
      nameVi: 'Đèn Lồng Sao',
      nameEn: 'Star Lantern',
      icon: '🏮',
      cost: 25,
      x: 49, y: 31, size: 'md', anim: 'sway',
      phrase: 'The star lantern glows so brightly!'
    },
    {
      id: 'dec_abcboard',
      category: 'decor',
      nameVi: 'Bảng Chữ ABC Gỗ',
      nameEn: 'Wooden ABC Board',
      icon: '🔤',
      cost: 25,
      x: 8, y: 62, size: 'md',
      phrase: 'A, B, C! Let us practice new English words!'
    },
    {
      id: 'dec_rainbow',
      category: 'decor',
      nameVi: 'Cầu Vồng Lấp Lánh',
      nameEn: 'Sparkling Rainbow',
      icon: '🌈',
      cost: 30,
      x: 76, y: 13, size: 'lg', anim: 'float',
      phrase: 'What a beautiful rainbow above our treehouse!'
    },
    {
      id: 'dec_picnic',
      category: 'decor',
      nameVi: 'Thảm Picnic',
      nameEn: 'Picnic Basket',
      icon: '🧺',
      cost: 30,
      x: 88, y: 84, size: 'md',
      phrase: 'Time for a happy picnic on the green meadow!'
    },
    {
      id: 'dec_bookshelf',
      category: 'decor',
      nameVi: 'Kệ Sách Mini',
      nameEn: 'Mini Bookshelf',
      icon: '📚',
      cost: 35,
      x: 90, y: 60, size: 'md',
      phrase: 'So many wonderful English storybooks to read!'
    },
    {
      id: 'dec_telescope',
      category: 'decor',
      nameVi: 'Kính Thiên Văn',
      nameEn: 'Star Telescope',
      icon: '🔭',
      cost: 40,
      x: 28, y: 38, size: 'md',
      phrase: 'I can see the moon and stars with my telescope!'
    },
    {
      id: 'dec_flag',
      category: 'decor',
      nameVi: 'Cờ Chiến Thắng',
      nameEn: 'Victory Flag',
      icon: '🚩',
      cost: 80,
      x: 15, y: 10, size: 'lg', anim: 'sway',
      phrase: 'Hooray! The victory flag flies for a true champion!'
    },

    // --- 6 Animated Companion Pets ---
    {
      id: 'pet_butterfly',
      category: 'pet',
      nameVi: 'Bướm Xanh',
      nameEn: 'Blue Butterfly',
      icon: '🦋',
      cost: 15,
      x: 48, y: 58, anim: 'flutter',
      phrase: 'Flutter, flutter! A friendly blue butterfly!'
    },
    {
      id: 'pet_turtle',
      category: 'pet',
      nameVi: 'Rùa Nhỏ',
      nameEn: 'Little Turtle',
      icon: '🐢',
      cost: 25,
      x: 28, y: 86, anim: 'hop',
      phrase: 'Slow and steady wins the race, little turtle!'
    },
    {
      id: 'pet_cat',
      category: 'pet',
      nameVi: 'Mèo Mun Mini',
      nameEn: 'Mini Black Cat',
      icon: '🐈‍⬛',
      cost: 30,
      x: 78, y: 86, anim: 'hop',
      phrase: 'Meow! The cute little cat loves reading with you!'
    },
    {
      id: 'pet_corgi',
      category: 'pet',
      nameVi: 'Chó Con Corgi',
      nameEn: 'Corgi Puppy',
      icon: '🐶',
      cost: 35,
      x: 40, y: 78, anim: 'hop',
      phrase: 'Woof woof! Corgi puppy is so happy to see you!'
    },
    {
      id: 'pet_owl',
      category: 'pet',
      nameVi: 'Chim Cú Thông Thái',
      nameEn: 'Wise Owl',
      icon: '🦉',
      cost: 50,
      x: 40, y: 17, anim: 'flutter',
      phrase: 'Hoot hoot! The wise owl knows lots of English words!'
    },
    {
      id: 'pet_dragon',
      category: 'pet',
      nameVi: 'Rồng Con Thân Thiện',
      nameEn: 'Friendly Baby Dragon',
      icon: '🐉',
      cost: 75,
      x: 79, y: 40, anim: 'flutter',
      phrase: 'Roar! The friendly baby dragon cheers for you!'
    }
  ];

  const CATEGORY_TABS = [
    { id: 'all',       label: '🌟 Tất cả (24)' },
    { id: 'accessory', label: '🎩 Phụ kiện (8)' },
    { id: 'decor',     label: '🌳 Trang trí (10)' },
    { id: 'pet',       label: '🐣 Thú cưng (6)' }
  ];

  let activeCategory = 'all';
  let bubbleTimer = null;

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function ensureTreehouseState() {
    if (typeof state === 'undefined') {
      return {
        starsSpent: 0,
        ownedItems: [],
        activeMascot: 'leo',
        equippedAccessory: null,
        placedDecor: [],
        placedPets: []
      };
    }
    if (!state.treehouse || typeof state.treehouse !== 'object') {
      state.treehouse = {
        starsSpent: 0,
        ownedItems: [],
        activeMascot: 'leo',
        equippedAccessory: null,
        placedDecor: [],
        placedPets: []
      };
    }
    const th = state.treehouse;
    if (typeof th.starsSpent !== 'number' || th.starsSpent < 0) th.starsSpent = 0;
    if (!Array.isArray(th.ownedItems)) th.ownedItems = [];
    if (!MASCOTS.some(m => m.id === th.activeMascot)) th.activeMascot = 'leo';
    if (th.equippedAccessory && !th.ownedItems.includes(th.equippedAccessory)) {
      th.equippedAccessory = null;
    }
    if (!Array.isArray(th.placedDecor)) th.placedDecor = [];
    if (!Array.isArray(th.placedPets)) th.placedPets = [];
    th.placedDecor = th.placedDecor.filter(id => th.ownedItems.includes(id));
    th.placedPets = th.placedPets.filter(id => th.ownedItems.includes(id));
    return th;
  }

  function getSpendableStars() {
    const th = ensureTreehouseState();
    const lifetime = typeof state !== 'undefined' && typeof state.stars === 'number' ? state.stars : 0;
    return Math.max(0, lifetime - th.starsSpent);
  }

  function getItemById(itemId) {
    return TREEHOUSE_ITEMS.find(i => i.id === itemId) || null;
  }

  function showStageBubble(enText, viText) {
    const bubble = $('treehouse-speech-bubble');
    if (!bubble) return;
    bubble.innerHTML = `
      <strong>${ escapeHtml(enText) }</strong>
      ${ viText ? `<span>${ escapeHtml(viText) }</span>` : '' }
    `;
    bubble.classList.remove('hidden');
    if (bubbleTimer) clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      bubble.classList.add('hidden');
    }, 5200);
  }

  function renderWalletBar() {
    const th = ensureTreehouseState();
    const lifetime = typeof state !== 'undefined' && typeof state.stars === 'number' ? state.stars : 0;
    const spendable = getSpendableStars();

    const elLifetime = $('th-wallet-lifetime');
    const elSpendable = $('th-wallet-spendable');
    const elCollected = $('th-wallet-collected');
    if (elLifetime) elLifetime.textContent = lifetime;
    if (elSpendable) elSpendable.textContent = spendable;
    if (elCollected) elCollected.textContent = `${ th.ownedItems.length } / ${ TREEHOUSE_ITEMS.length }`;

    // Sync Home hub & Journey quick badge
    const hubSub = $('hub-treehouse-sub');
    if (hubSub) {
      hubSub.textContent = `🛍️ ${ spendable } sao đổi quà • ${ th.ownedItems.length }/${ TREEHOUSE_ITEMS.length } món`;
    }
    const journeyPill = $('journey-treehouse-pill');
    if (journeyPill) {
      journeyPill.textContent = `🌳 Nhà Trên Cây (${ spendable } ⭐)`;
    }
  }

  function renderMascotPicker() {
    const bar = $('treehouse-mascot-bar');
    if (!bar) return;
    const th = ensureTreehouseState();
    bar.innerHTML = MASCOTS.map(m => `
      <button type="button"
              class="th-mascot-chip ${ th.activeMascot === m.id ? 'active' : '' }"
              data-th-mascot="${ m.id }">
        <span>${ m.icon }</span>
        <span>${ m.name }</span>
      </button>
    `).join('');

    bar.querySelectorAll('[data-th-mascot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mId = btn.dataset.thMascot;
        const thState = ensureTreehouseState();
        thState.activeMascot = mId;
        if (typeof saveProgress === 'function') saveProgress();
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        renderMascotPicker();
        renderStage();
        const m = MASCOTS.find(x => x.id === mId);
        if (m) {
          const phrase = `Hi! I am ${ m.en }! Welcome to our treehouse!`;
          showStageBubble(phrase, `${ m.name } chào đón bé tới Nhà Trên Cây!`);
          if (typeof speakEnglish === 'function') speakEnglish(phrase, 0.92);
        }
      });
    });
  }

  /** The drawing of a shop item, or its sign. */
  const iconOf = item => window.StorybookArt?.worn?.(item.id) || item.icon;

  function renderStage() {
    const stage = $('treehouse-stage');
    if (!stage) return;
    const th = ensureTreehouseState();
    const mascot = MASCOTS.find(m => m.id === th.activeMascot) || MASCOTS[0];
    const acc = th.equippedAccessory ? getItemById(th.equippedAccessory) : null;

    const decorHtml = th.placedDecor.map(id => {
      const item = getItemById(id);
      if (!item) return '';
      const animCls = item.anim ? `is-anim-${ item.anim }` : '';
      const sizeCls = item.size ? `is-size-${ item.size }` : '';
      return `
        <button type="button"
                class="th-stage-prop is-decor ${ animCls } ${ sizeCls }"
                data-prop-id="${ item.id }"
                style="left:${ item.x }%; top:${ item.y }%;"
                title="${ escapeHtml(item.nameVi) } (${ escapeHtml(item.nameEn) })">
          <span class="th-prop-emoji" aria-hidden="true">${ iconOf(item) }</span>
          <span class="th-prop-tag">${ escapeHtml(item.nameEn) }</span>
        </button>
      `;
    }).join('');

    const petsHtml = th.placedPets.map(id => {
      const item = getItemById(id);
      if (!item) return '';
      const animCls = item.anim ? `is-anim-${ item.anim }` : 'is-anim-hop';
      return `
        <button type="button"
                class="th-stage-prop is-pet ${ animCls }"
                data-prop-id="${ item.id }"
                style="left:${ item.x }%; top:${ item.y }%;"
                title="${ escapeHtml(item.nameVi) } (${ escapeHtml(item.nameEn) })">
          <span class="th-prop-emoji" aria-hidden="true">${ iconOf(item) }</span>
          <span class="th-prop-tag">${ escapeHtml(item.nameEn) }</span>
        </button>
      `;
    }).join('');

    const slot = acc && acc.slot || 'head';
    const [accX, accY] = WEARS_AT[mascot.id][slot] || WEARS_AT[mascot.id].head;
    const accOverlayHtml = acc
      ? `<span class="th-mascot-acc slot-${ slot }" style="left:${ accX * 100 }%; top:${ accY * 100 }%;" aria-hidden="true">${ iconOf(acc) }</span>`
      : '';

    const emptyHint = th.ownedItems.length === 0
      ? `<div class="th-stage-empty-hint">🎁 Đổi sao bên dưới để trang trí Nhà Trên Cây &amp; rước thú cưng cho ${ escapeHtml(mascot.name) } nhé!</div>`
      : '';

    stage.innerHTML = `
      <img class="th-stage-bg" src="assets/art/storybook/meadow.webp" alt="Khu vườn Nhà Trên Cây" draggable="false" />
      <img class="th-stage-tree" src="assets/art/storybook/tree.webp" alt="" draggable="false" />
      <div class="th-speech-bubble hidden" id="treehouse-speech-bubble" role="status"></div>
      ${ decorHtml }
      ${ petsHtml }
      <button type="button" class="th-mascot-hero" id="th-mascot-hero-btn" aria-label="Chạm vào ${ escapeHtml(mascot.name) } để trò chuyện">
        <span class="th-friend"><span id="th-friend"></span>${ accOverlayHtml }</span>
        <span class="th-mascot-tap-hint">👆 Chạm ${ escapeHtml(mascot.en) }</span>
      </button>
      ${ emptyHint }
    `;

    window.StoryLook?.mountActor($('th-friend'), mascot.id);
    $('th-mascot-hero-btn')?.addEventListener('click', () => {
      const btn = $('th-mascot-hero-btn');
      if (btn) {
        btn.classList.remove('is-waving');
        void btn.offsetWidth;
        btn.classList.add('is-waving');
      }
      if (typeof playSoundEffect === 'function') playSoundEffect('star');
      const curTh = ensureTreehouseState();
      const curAcc = curTh.equippedAccessory ? getItemById(curTh.equippedAccessory) : null;
      const phrases = curAcc
        ? [curAcc.phrase, `Look at my ${ curAcc.nameEn.toLowerCase() }! Let us earn more stars!`]
        : [
            `Hello! Welcome to our treehouse! Let us learn English!`,
            `You have ${ typeof state !== 'undefined' ? state.stars : 0 } stars! Great job!`,
            `Tap an item in the shop to decorate our treehouse!`
          ];
      const pick = phrases[Math.floor(Math.random() * phrases.length)];
      const viLine = curAcc
        ? `${ mascot.name } đang đeo ${ curAcc.nameVi } thật oách!`
        : `${ mascot.name } vẫy tay cổ vũ bé học thêm thật nhiều sao!`;
      showStageBubble(pick, viLine);
      if (typeof speakEnglish === 'function') speakEnglish(pick, 0.92);
    });

    stage.querySelectorAll('[data-prop-id]').forEach(propBtn => {
      propBtn.addEventListener('click', () => {
        const item = getItemById(propBtn.dataset.propId);
        if (!item) return;
        propBtn.classList.remove('is-popped');
        void propBtn.offsetWidth;
        propBtn.classList.add('is-popped');
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        showStageBubble(item.phrase, `${ item.nameVi } (${ item.nameEn })`);
        if (typeof speakEnglish === 'function') speakEnglish(item.phrase, 0.92);
      });
    });
  }

  function renderCategoryTabs() {
    const tabsEl = $('treehouse-cat-tabs');
    if (!tabsEl) return;
    tabsEl.innerHTML = CATEGORY_TABS.map(tab => `
      <button type="button"
              class="filter-pill ${ activeCategory === tab.id ? 'active' : '' }"
              data-th-cat="${ tab.id }">
        ${ tab.label }
      </button>
    `).join('');

    tabsEl.querySelectorAll('[data-th-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.thCat;
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        renderCategoryTabs();
        renderShopGrid();
      });
    });
  }

  function isItemActiveOnStage(item, th) {
    if (item.category === 'accessory') return th.equippedAccessory === item.id;
    if (item.category === 'decor') return th.placedDecor.includes(item.id);
    if (item.category === 'pet') return th.placedPets.includes(item.id);
    return false;
  }

  function toggleOwnedItem(item) {
    const th = ensureTreehouseState();
    if (!th.ownedItems.includes(item.id)) return;

    if (item.category === 'accessory') {
      th.equippedAccessory = th.equippedAccessory === item.id ? null : item.id;
    } else if (item.category === 'decor') {
      const idx = th.placedDecor.indexOf(item.id);
      if (idx >= 0) th.placedDecor.splice(idx, 1);
      else th.placedDecor.push(item.id);
    } else if (item.category === 'pet') {
      const idx = th.placedPets.indexOf(item.id);
      if (idx >= 0) th.placedPets.splice(idx, 1);
      else th.placedPets.push(item.id);
    }

    if (typeof saveProgress === 'function') saveProgress();
    if (typeof playSoundEffect === 'function') playSoundEffect('pop');
    renderStage();
    renderShopGrid();

    if (isItemActiveOnStage(item, th)) {
      showStageBubble(item.phrase, `Đã gắn ${ item.nameVi } lên Nhà Trên Cây!`);
      if (typeof speakEnglish === 'function') speakEnglish(item.nameEn, 0.92);
    }
  }

  function buyItem(item) {
    const th = ensureTreehouseState();
    if (th.ownedItems.includes(item.id)) {
      toggleOwnedItem(item);
      return;
    }

    const spendable = getSpendableStars();
    if (spendable < item.cost) {
      if (typeof playSoundEffect === 'function') playSoundEffect('wrong');
      const missing = item.cost - spendable;
      showStageBubble(
        `You need ${ missing } more stars for ${ item.nameEn }!`,
        `Bé cần thêm ${ missing } ⭐ nữa để đổi ${ item.nameVi }. Học thêm 1 bài là đủ ngay!`
      );
      return;
    }

    th.starsSpent += item.cost;
    th.ownedItems.push(item.id);
    // Auto-equip / auto-place immediately for instant joy!
    if (item.category === 'accessory') {
      th.equippedAccessory = item.id;
    } else if (item.category === 'decor') {
      if (!th.placedDecor.includes(item.id)) th.placedDecor.push(item.id);
    } else if (item.category === 'pet') {
      if (!th.placedPets.includes(item.id)) th.placedPets.push(item.id);
    }

    if (typeof saveProgress === 'function') saveProgress();
    if (typeof updateHeaderAndMissionUI === 'function') updateHeaderAndMissionUI();
    if (typeof playSoundEffect === 'function') playSoundEffect('star');
    if (typeof launchConfettiBurst === 'function') launchConfettiBurst();

    renderWalletBar();
    renderStage();
    renderShopGrid();

    showStageBubble(item.phrase, `🎉 Chúc mừng bé đã đổi được ${ item.nameVi }!`);
    if (typeof speakEnglish === 'function') speakEnglish(`Awesome! ${ item.phrase }`, 0.92);
  }

  function renderShopGrid() {
    const grid = $('treehouse-shop-grid');
    if (!grid) return;
    const th = ensureTreehouseState();
    const spendable = getSpendableStars();

    const list = activeCategory === 'all'
      ? TREEHOUSE_ITEMS
      : TREEHOUSE_ITEMS.filter(i => i.category === activeCategory);

    const catBadgeMap = {
      accessory: '🎩 Phụ kiện',
      decor: '🌳 Trang trí',
      pet: '🐣 Thú cưng'
    };

    grid.innerHTML = list.map(item => {
      const owned = th.ownedItems.includes(item.id);
      const active = owned && isItemActiveOnStage(item, th);
      const canAfford = spendable >= item.cost;

      let ctaText = '';
      let ctaClass = 'th-item-btn';
      if (owned) {
        if (item.category === 'accessory') {
          ctaText = active ? '✅ Đang đeo (Bấm tháo)' : '🎩 Đeo ngay';
        } else {
          ctaText = active ? '✅ Đang đặt (Bấm cất)' : '✨ Đặt lên sân khấu';
        }
        ctaClass += active ? ' is-equipped' : ' is-owned';
      } else {
        ctaText = canAfford ? `🛍️ Đổi ${ item.cost } ⭐` : `🔒 Cần ${ item.cost } ⭐`;
        ctaClass += canAfford ? ' is-buyable' : ' is-locked';
      }

      return `
        <div class="th-shop-card ${ owned ? 'is-owned' : '' } ${ active ? 'is-active' : '' }" data-th-card="${ item.id }">
          <div class="th-card-top">
            <span class="th-card-cat">${ catBadgeMap[item.category] || '' }</span>
            <span class="th-card-cost ${ owned ? 'is-free' : '' }">${ owned ? 'Đã sở hữu' : `${ item.cost } ⭐` }</span>
          </div>
          <div class="th-card-icon" aria-hidden="true">${ iconOf(item) }</div>
          <h3 class="th-card-name-vi">${ escapeHtml(item.nameVi) }</h3>
          <span class="th-card-name-en">${ escapeHtml(item.nameEn) }</span>
          <button type="button" class="${ ctaClass }" data-th-action="${ item.id }">
            ${ ctaText }
          </button>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-th-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = getItemById(btn.dataset.thAction);
        if (!item) return;
        const owned = ensureTreehouseState().ownedItems.includes(item.id);
        if (owned) {
          toggleOwnedItem(item);
        } else {
          buyItem(item);
        }
      });
    });
  }

  function refreshTreehouseUI() {
    ensureTreehouseState();
    renderWalletBar();
    const view = $('view-treehouse');
    if (view && view.classList.contains('active')) {
      renderMascotPicker();
      renderStage();
      renderCategoryTabs();
      renderShopGrid();
    }
  }

  function openTreehouseView() {
    if (window.FocusMode?.stops('play')) return;
    if (typeof playSoundEffect === 'function') playSoundEffect('pop');
    if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
    if (typeof openView === 'function') openView('view-treehouse');
    ensureTreehouseState();
    renderWalletBar();
    renderMascotPicker();
    renderStage();
    renderCategoryTabs();
    renderShopGrid();
  }

  function bindEvents() {
    $('btn-treehouse-back')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
      if (typeof openView === 'function') openView('view-home');
    });

    $('hub-btn-treehouse')?.addEventListener('click', openTreehouseView);

    const starPill = $('star-counter-pill');
    if (starPill) {
      starPill.addEventListener('click', openTreehouseView);
      starPill.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openTreehouseView();
        }
      });
    }

    refreshTreehouseUI();
  }

  window.TREEHOUSE_ITEMS = TREEHOUSE_ITEMS;
  window.openTreehouseView = openTreehouseView;
  window.refreshTreehouseUI = refreshTreehouseUI;
  window.getTreehouseSpendableStars = getSpendableStars;

  document.addEventListener('DOMContentLoaded', bindEvents);
})();
