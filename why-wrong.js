/**
 * English4Kids - What was wrong, and why
 *
 * After a wrong answer the child sees what it picked next to what was asked: both pictures, both words, both meanings
 * and what makes them different. Words that are hard to tell apart (colours, shapes, measures, opposites) have an
 * explanation of their own in HINTS, by the English word; all the others show their example sentence.
 *
 *   WhyWrong.cards({ picked, right, ask, then })  two word cards side by side; `then` runs when the child has read it
 *   WhyWrong.note({ pic, lines, ask, then })      an explanation in sentences, for letters, stories and books
 *   WhyWrong.compareHtml(…), noteHtml(…)          the same without the window, for the milestone exams
 *   WhyWrong.tip(html)                            a line at the edge of the screen, for games that do not wait
 *
 * The callers use window.WhyWrong?.…, so every exercise still works without this file.
 */
(function () {
  'use strict';

  const HINTS = {
    /* ---- Colours & Shapes ---- */
    colors_shapes: {
      Red: 'màu của quả cà chua và đèn dừng xe.', Blue: 'màu của bầu trời và biển cả.', Yellow: 'màu của quả chuối và mặt trời.',
      Green: 'màu của lá cây và bãi cỏ.', Orange: 'màu của quả cam: trộn đỏ với vàng là ra.', Pink: 'đỏ pha thật nhiều trắng, như cánh hoa đào.',
      Purple: 'trộn đỏ với xanh dương, như chùm nho.', White: 'màu của tuyết và bông gòn.', Black: 'màu tối nhất, như trời đêm.',
      Brown: 'màu của sô-cô-la và thân cây.', Gray: 'trộn đen với trắng, như mây mưa.', Gold: 'vàng óng ánh như huy chương hạng nhất.',
      Silver: 'xám sáng lấp lánh như cái thìa, huy chương hạng nhì.', Cyan: 'xanh dương pha xanh lá, rất sáng như nước hồ bơi.',
      Magenta: 'hồng tím thật đậm và rực.', Navy: 'xanh dương rất tối, gần như đen, như áo thủy thủ.', Beige: 'nâu rất nhạt, như cát.',
      Teal: 'xanh lá pha xanh dương, sẫm màu.', Indigo: 'nằm giữa xanh dương và tím trên cầu vồng.', Violet: 'tím hơi ngả xanh, ở mép trong cùng của cầu vồng.',
      Cream: 'trắng hơi ngả vàng, như kem sữa.', Maroon: 'đỏ rất tối, ngả nâu.', Turquoise: 'xanh ngọc sáng, như nước biển nông.',
      Circle: 'tròn xoe, không có cạnh và không có góc.', Square: 'có 4 cạnh dài bằng nhau và 4 góc vuông.', Triangle: 'có 3 cạnh và 3 góc.',
      Rectangle: 'có 4 góc vuông, 2 cạnh dài và 2 cạnh ngắn, như cánh cửa.', Oval: 'tròn nhưng kéo dài ra, như quả trứng.',
      Diamond: 'có 4 cạnh bằng nhau và đứng trên một góc nhọn, như con diều.', Heart: 'hình trái tim: hai vòng cong ở trên, một mũi nhọn ở dưới.',
      Cube: 'khối có 6 mặt đều là hình vuông, như con xúc xắc.', Sphere: 'khối tròn xoe mọi phía, lăn được, như quả bóng.',
      Cone: 'khối có đáy tròn và một đầu nhọn, như ốc quế.', Cylinder: 'khối có hai đầu tròn và thân thẳng, như lon nước.',
      Pyramid: 'khối có các mặt tam giác chụm vào một đỉnh nhọn.', Pentagon: 'có 5 cạnh.', Hexagon: 'có 6 cạnh, như ô tổ ong.',
      Octagon: 'có 8 cạnh, như biển STOP.', Crescent: 'cong và nhọn hai đầu, như trăng khuyết.', Cross: 'hai thanh bắt chéo nhau, như dấu cộng.',
      Arrow: 'có một đầu nhọn để chỉ hướng đi.', Line: 'một nét thẳng, không cong chỗ nào.', Dot: 'một chấm tròn nhỏ xíu, như dấu chấm.',
      Curve: 'một nét uốn cong, không thẳng, như khúc cua.', Spiral: 'một nét cuộn tròn nhiều vòng, từ trong ra ngoài, như vỏ ốc sên.',
      Stripe: 'một vệt màu dài, như vằn trên áo thủy thủ.', Pattern: 'các hình lặp đi lặp lại theo thứ tự, như hoa văn trên váy.',
      Angle: 'phần mở ra giữa hai nét thẳng gặp nhau ở một điểm.', Corner: 'chỗ các cạnh gặp nhau, như góc phòng.',
      Side: 'một nét thẳng ở mép của hình. Hình vuông có 4 cạnh, tam giác có 3 cạnh.'
    },
    /* ---- Math, Geometry & Measurement ---- */
    a2_math_geometry: {
      Rhombus: 'có 4 cạnh bằng nhau nhưng các góc không vuông.', Trapezoid: 'có một cặp cạnh song song: đáy trên ngắn, đáy dưới dài.',
      Parallelogram: 'có hai cặp cạnh song song, trông như hình chữ nhật bị đẩy nghiêng.', 'Right Angle': 'góc đúng 90°, như góc quyển sách.',
      Prism: 'khối có hai đáy giống hệt nhau và các mặt bên phẳng.', 'Acute Angle': 'góc hẹp, nhỏ hơn 90°.', 'Obtuse Angle': 'góc mở rộng, lớn hơn 90°.',
      Radius: 'đoạn từ tâm ra đến mép hình tròn, bằng một nửa đường kính.', Semicircle: 'đúng một nửa hình tròn.',
      Diameter: 'đoạn đi từ mép này qua tâm sang mép kia, dài gấp đôi bán kính.', Diagonal: 'đường nối hai góc đối diện, đi chéo qua hình.',
      Parallel: 'hai đường luôn cách đều nhau, không bao giờ gặp nhau, như đường ray.', Symmetry: 'gấp đôi lại thì hai nửa khớp nhau, như cánh bướm.',
      Perimeter: 'độ dài đi hết một vòng quanh mép hình.', Area: 'phần bề mặt bên trong hình, đếm bằng ô vuông.', Volume: 'chỗ mà cả khối chiếm, đếm bằng khối nhỏ.',
      Length: 'đo từ đầu này sang đầu kia theo chiều dài nhất.', Width: 'đo từ mép trái sang mép phải.', Height: 'đo từ dưới chân lên đến đỉnh.',
      Depth: 'đo từ mặt nước xuống tận đáy.', Weight: 'nặng bao nhiêu, đo bằng cái cân.', Distance: 'quãng đường từ nơi này đến nơi kia.',
      Addition: 'gộp vào, dấu +, kết quả nhiều lên.', Subtraction: 'bớt đi, dấu −, kết quả ít đi.', Multiplication: 'cộng nhiều lần một số giống nhau, dấu ×.',
      Division: 'chia thành các phần bằng nhau, dấu ÷.', Fraction: 'một phần của cả cái, viết bằng hai số trên và dưới.', Decimal: 'số có phần lẻ, như 2.5.',
      Percentage: 'bao nhiêu phần trong 100, dấu %.', Equation: 'có dấu =, hai bên có giá trị bằng nhau.', Total: 'cộng tất cả lại được bao nhiêu.',
      Average: 'san đều cho bằng nhau thì mỗi phần được bao nhiêu.', 'Even Number': 'chia thành từng cặp là vừa hết: 2, 4, 6…',
      'Odd Number': 'chia thành từng cặp thì còn thừa một: 1, 3, 5…', Dozen: 'đúng 12 cái.', Pair: 'hai cái đi cùng nhau, như đôi giày.',
      Half: 'chia đôi, lấy một phần.', Quarter: 'chia bốn, lấy một phần.', Centimeter: 'rất ngắn, bằng khoảng một đầu ngón tay.',
      Meter: 'bằng 100 xăng-ti-mét, khoảng một sải bước dài.', Kilometer: 'bằng 1.000 mét, dùng để đo đường xa.', Gram: 'rất nhẹ, bằng khoảng một cái kẹp giấy.',
      Kilogram: 'bằng 1.000 gam, như một chai nước lớn.', Liter: 'đo chất lỏng như nước, sữa.', Degree: 'đo nóng lạnh hoặc độ mở của góc, dấu °.',
      Abacus: 'khung có các hạt gỗ để đếm.', Protractor: 'thước nửa hình tròn để đo góc.', Calculate: 'tính để ra kết quả chính xác.',
      Measure: 'dùng thước hoặc cân để biết con số.', Estimate: 'đoán gần đúng, chưa cần chính xác.'
    },
    /* ---- Opposites ---- */
    opposites: {
      Big: 'to, ngược với small (nhỏ).', Small: 'nhỏ, ngược với big (to).', Tall: 'cao từ chân lên đầu, ngược với short (thấp).',
      Short: 'thấp hoặc ngắn, ngược với tall và long.', Long: 'dài từ đầu này sang đầu kia, ngược với short (ngắn).',
      Wide: 'rộng từ bên này sang bên kia, ngược với narrow (hẹp).', Narrow: 'hai bên sát nhau, khó đi qua, ngược với wide (rộng).',
      Fat: 'tròn và nhiều mỡ, ngược với thin (gầy, mỏng).', Thin: 'gầy hoặc mỏng, ngược với fat và thick.', Heavy: 'nặng, khó nhấc lên, ngược với light (nhẹ).',
      'Light Weight': 'nhẹ, nhấc lên dễ dàng, ngược với heavy (nặng).', Fast: 'nhanh, ngược với slow (chậm).', Slow: 'chậm, ngược với fast (nhanh).',
      Hot: 'nóng, chạm vào có thể bỏng, ngược với cold (lạnh).', Cold: 'lạnh như nước đá, ngược với hot (nóng).',
      Warm: 'ấm dễ chịu, chưa nóng như hot.', Cool: 'mát dễ chịu, chưa lạnh như cold.', Wet: 'có nước, ngược với dry (khô).', Dry: 'không còn nước, ngược với wet (ướt).',
      'Clean Tidy': 'sạch và gọn, ngược với dirty (bẩn).', Dirty: 'dính bùn đất, ngược với clean (sạch).', New: 'vừa mới có, ngược với old (cũ).',
      Old: 'cũ hoặc già, ngược với new và young.', Young: 'còn ít tuổi, ngược với old (già).', Good: 'tốt, ngược với bad (xấu).', Bad: 'không tốt, ngược với good (tốt).',
      Loud: 'tiếng rất to, ngược với quiet (yên tĩnh).', Quiet: 'gần như không có tiếng, ngược với loud (ồn).', Hard: 'cứng, bóp không lún, ngược với soft (mềm).',
      Soft: 'mềm, bóp là lún, ngược với hard (cứng).', Smooth: 'sờ trơn láng, ngược với rough (gồ ghề).', Rough: 'sờ thấy gồ ghề, ngược với smooth (mịn).',
      Sharp: 'có đầu hoặc lưỡi nhọn, cắt được.', Round: 'tròn, lăn được.', Flat: 'bằng phẳng, không lồi không lõm.', Bright: 'nhiều ánh sáng, ngược với dark (tối).',
      Dark: 'không có ánh sáng, ngược với bright (sáng).', Empty: 'bên trong không có gì.', Sweet: 'vị của đường và mật ong.', Sour: 'vị của quả chanh.',
      Salty: 'vị của muối.', Spicy: 'vị của ớt, ăn vào thấy cay.', Yummy: 'ăn rất ngon.', Pretty: 'đẹp, nhìn thấy thích.', Cute: 'nhỏ nhắn, đáng yêu.',
      Strong: 'khỏe, nhấc được đồ nặng, ngược với weak (yếu).', Weak: 'không có sức, ngược với strong (khỏe).', Easy: 'làm được ngay, ngược với hard (khó).',
      Near: 'ở gần, đi vài bước là tới, ngược với far (xa).', Far: 'ở rất xa, ngược với near (gần).'
    }
  };

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  let topicByCard = null;
  function topicOf(card) {
    if (!topicByCard) {
      topicByCard = new Map();
      if (typeof TOPICS_DATA !== 'undefined') TOPICS_DATA.forEach(t => t.cards.forEach(c => topicByCard.set(c.id, t.id)));
    }
    return topicByCard.get(card.id) || '';
  }
  const hintOf = card => (HINTS[topicOf(card)] || {})[card.en] || '';

  /** What a word means, in one line. */
  function meaning(card) {
    const hint = hintOf(card);
    const word = `<b>${ esc(card.en) }</b> = <b>${ esc(card.vi) }</b>`;
    if (hint) return `${ word }: ${ esc(hint) }`;
    return card.exampleEn ? `${ word }. Ví dụ: “${ esc(card.exampleEn) }” – ${ esc(card.exampleVi) }` : word;
  }

  /** The whole sentence of a word that was left out of it. Without a hint, the meaning already shows it. */
  const sentence = card => hintOf(card) ? `Câu đầy đủ: <b>${ esc(card.exampleEn) }</b> – ${ esc(card.exampleVi) }` : '';

  let wordsByEn = null;
  /** The Vietnamese of an English label such as "Cat", when it is one of the word cards. */
  function translate(label) {
    if (!wordsByEn) {
      wordsByEn = new Map();
      if (typeof TOPICS_DATA !== 'undefined') TOPICS_DATA.forEach(t => t.cards.forEach(c => { const en = c.en.toLowerCase(); if (!wordsByEn.has(en)) wordsByEn.set(en, c.vi); }));
    }
    return wordsByEn.get(String(label || '').toLowerCase()) || '';
  }

  /** The first place where two words or sentences differ, from 0; -1 when they are the same. */
  function firstDifference(given, wanted) {
    for (let i = 0; i < Math.max(given.length, wanted.length); i++) if (given[i] !== wanted[i]) return i;
    return -1;
  }

  /** One picture with its word. Either a word card, or `en`, `vi`, `ipa` and the picture itself. Tapping it says the word. */
  function side({ card, label = '', kind = 'right', pic = '', en = '', vi = '', ipa = '' }) {
    const ch = card ? window.StoryLook?.characterFor?.(card) || '' : '';
    if (card) {
      pic = ch ? window.StoryLook.figure(ch) : window.renderCardArtHTML?.(card, 'card') || esc(card.emoji);
      ({ en, vi, phonetic: ipa = '' } = card);
    }
    return `
      <button type="button" class="why-side is-${ kind }" ${ ch ? `data-ch="${ ch }"` : '' } data-say="${ esc(en) }" aria-label="Nghe từ ${ esc(en) }">
        ${ label ? `<span class="why-label">${ label }</span>` : '' }
        <span class="why-pic">${ pic }</span>
        <strong>${ esc(en) } <i aria-hidden="true">🔊</i></strong>
        ${ ipa ? `<small>${ esc(ipa) }</small>` : '' }
        ${ vi ? `<span class="why-vi">${ esc(vi) }</span>` : '' }
      </button>`;
  }

  const pair = (left, right) => `<div class="why-pair">${ left }<span class="why-not" aria-hidden="true">≠</span>${ right }</div>`;

  /** Letters or words with the one at `at` marked. */
  const markAt = (parts, at, gap = '') => parts.map((part, i) => i === at ? `<mark class="why-mark">${ esc(part) }</mark>` : esc(part)).join(gap);

  /** The explanation without the window around it. A line is [kind, html], the kind being 'picked' or 'right'. */
  function noteHtml({ pic = '', lines = [], ask = '' }) {
    return `
      <div class="why-body">
        ${ pic }
        <ul class="why-lines">${ lines.map(([kind, html]) => `<li class="is-${ kind }">${ html }</li>`).join('') }</ul>
        ${ ask ? `<p class="why-ask">${ ask }</p>` : '' }
      </div>`;
  }

  /** Two word cards next to each other and what they mean. */
  function compareHtml({ picked, right, ask, pickedLabel = 'Bé chọn', rightLabel = 'Đáp án đúng' }) {
    return noteHtml({
      pic: pair(side({ card: picked, label: pickedLabel, kind: 'picked' }), side({ card: right, label: rightLabel, kind: 'right' })),
      lines: [['picked', meaning(picked)], ['right', meaning(right)]],
      ask
    });
  }

  window.WhyWrong = { hintOf, meaning, sentence, translate, firstDifference, markAt, side, pair, noteHtml, compareHtml, esc, HINTS };

  if (typeof document === 'undefined' || typeof document.createElement !== 'function' || !document.body) return;

  /* ------------------------------------------------------------------
     The window
     ------------------------------------------------------------------ */
  const READ_FIRST = 900; // a quick second tap on the picture must not close what was never seen
  let modal = null;
  let after = null;
  let unlock = 0;

  function build() {
    modal = document.createElement('div');
    modal.id = 'why-modal';
    modal.className = 'modal-backdrop why-backdrop hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'why-title');
    modal.innerHTML = `
      <div class="why-card">
        <h2 id="why-title">💡 Chưa đúng rồi, mình cùng xem nhé!</h2>
        <div class="why-slot"></div>
        <div class="why-actions">
          <button type="button" class="why-listen" id="btn-why-listen">🔊 Nghe giải thích</button>
          <button type="button" class="why-ok btn-close-modal" id="btn-why-ok"></button>
        </div>
      </div>`;
    modal.addEventListener('click', e => {
      if (e.target.closest('#btn-why-ok')) close();
      else if (e.target.closest('#btn-why-listen')) readAloud();
    });
  }

  function sayWord(el) {
    window.stopAllSpeech?.();
    if (typeof window.speakEnglish === 'function') window.speakEnglish(el.dataset.say, 0.82);
    const character = el.querySelector('.sb-ch');
    if (character) window.StoryLook?.act?.(character);
  }

  document.addEventListener('click', e => {
    const word = e.target.closest?.('.why-side');
    if (word) sayWord(word);
  });

  const vietnameseVoice = () => (window.speechSynthesis?.getVoices?.() || []).find(v => /^vi/i.test(v.lang || ''));

  /** Reads the explanation in Vietnamese, for children who cannot read yet. */
  function readAloud() {
    const voice = vietnameseVoice();
    if (!voice) return;
    window.stopAllSpeech?.();
    const text = [...modal.querySelectorAll('.why-lines li, .why-ask')].map(el => el.textContent.replace(/\s*=\s*/g, ' là ').replace(/["“”]/g, '')).join('. ');
    const line = new SpeechSynthesisUtterance(text);
    line.voice = voice;
    line.lang = 'vi-VN';
    line.rate = 0.95;
    window.speechSynthesis.speak(line);
  }

  function open(body, { then, ok = 'Bé thử lại nào! ➔', say = '' }) {
    if (!modal) build();
    after = then || null;
    (document.fullscreenElement || document.body).appendChild(modal);
    modal.querySelector('.why-slot').innerHTML = body;
    modal.querySelector('#btn-why-listen').classList.toggle('hidden', !vietnameseVoice());
    const button = modal.querySelector('#btn-why-ok');
    button.textContent = ok;
    button.disabled = true;
    clearTimeout(unlock);
    unlock = setTimeout(() => { button.disabled = false; button.focus({ preventScroll: true }); }, READ_FIRST);
    modal.classList.remove('hidden');
    modal.querySelector('.why-card').scrollTop = 0;
    if (say && typeof window.speakEnglish === 'function') window.speakEnglish(say, 0.85);
    return true;
  }

  function close() {
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    modal.querySelector('.why-slot').innerHTML = '';
    window.stopAllSpeech?.();
    const next = after;
    after = null;
    if (next) next();
  }

  Object.assign(window.WhyWrong, {
    /** Closes without going on, when the exercise underneath is left. */
    dismiss() {
      this.tip('');
      after = null;
      close();
    },
    cards({ picked, right, ask, pickedLabel, rightLabel, then, ok, say = `Not ${ picked.en }. ${ right.en }!` }) {
      return open(compareHtml({ picked, right, ask, pickedLabel, rightLabel }), { then, ok, say });
    },
    note({ pic, lines, ask, then, ok, say }) {
      return open(noteHtml({ pic, lines, ask }), { then, ok, say });
    },
    /** Shown for a few seconds; '' takes it away at once. */
    tip(html) {
      let box = document.getElementById('why-tip');
      if (!html) { box?.classList.remove('is-on'); return; }
      if (!box) {
        box = document.createElement('div');
        box.id = 'why-tip';
        box.setAttribute('role', 'status');
        document.body.appendChild(box);
      }
      box.innerHTML = html;
      box.classList.add('is-on');
      clearTimeout(box.timer);
      box.timer = setTimeout(() => box.classList.remove('is-on'), 5000);
    }
  });
})();
