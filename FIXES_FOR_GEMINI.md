# Kế hoạch sửa lỗi — English4Kids

> Tài liệu giao việc cho AI (Gemini) sửa code. Rà soát trên commit `5cd07d4` (01/12/2026).
> Làm lần lượt **Mục 1 → 5**; **Mục 6 là tùy chọn**. Số dòng chỉ là xấp xỉ, hãy tìm theo tên hàm.

## Tổng quan

| # | Lỗi | Mức | File chính |
|---|-----|-----|-----------|
| 1 | Tiến trình "Nhập vai" dùng chung cho mọi hồ sơ bé | Cao | `talk.js`, `app.js`, `backup.js` |
| 2 | Lộ trình cộng sao khi bé chưa học | Cao | `journey.js` (+ `stories.js`, `books.js`, `games.js`, `talk.js`, `writing.js`, `app.js`) |
| 3 | Xưởng Luyện Viết bị tràn ngang trên điện thoại | Trung bình | `styles.css` |
| 4 | Chèn HTML mà không escape | Thấp | `journey.js`, `talk.js` |
| 5 | Đổi hồ sơ vẫn giữ chat AI của bé trước | Thấp | `talk.js` |
| 6 | (Tùy chọn) Gemini trả về rỗng do hết token | Thấp | `talk.js` |

## Quy tắc chung

- **Phạm vi:** chỉ sửa các mục trong file này. Không refactor, đổi tên hay format lại phần khác để diff gọn và dễ review.
- Dự án là web tĩnh viết bằng JS thuần: không có bước build, framework hay test runner. Các script được nạp theo thứ tự trong `index.html` (`vocab-data.js` → `art.js` → `profiles.js` → `app.js` → … → `pwa.js`). Biến toàn cục `state` nằm trong `app.js`.
- Tiến trình **riêng của từng bé** phải nằm trong `state` và được lưu/nạp qua `saveProgress()` / `loadProgress()` (`app.js`); key lưu do `getActiveProgressKey()` (`profiles.js`) quyết định. Không lưu tiến trình của bé vào một key `localStorage` dùng chung.
- Giữ phong cách code hiện có: thụt lề 2 dấu cách, template string dạng `${ x }`, chữ hiển thị bằng tiếng Việt.
- Dữ liệu người dùng nhập hoặc lấy từ API ngoài phải được escape trước khi chèn vào `innerHTML`.
- Khi làm xong: tăng `VERSION` trong `sw.js` (`e4k-v15` → `e4k-v16`).
- Commit message bằng tiếng Anh, mỗi mục một commit, ví dụ `fix(talk): store roleplay completions per child profile`.

---

## Mục 1 — Tiến trình "Nhập vai" dùng chung cho mọi hồ sơ bé · Cao

**Hiện trạng**
- `talk.js` lưu danh sách bài nhập vai đã xong vào key chung `e4k_talk_completed_v1` (`TALK_DONE_KEY` ~dòng 18, biến `completedMissions` ~dòng 46, `loadPrefs()` / `saveCompleted()` ~dòng 67–84; cộng sao trong `handleRoleplayUserReply()` ~dòng 525).
- Key này không tách theo hồ sơ và không có trong file sao lưu (`backup.js`).

**Tái hiện**
1. Tạo 2 hồ sơ, gọi là Bé A và Bé B. Ở Bé A, chơi xong bài "Làm Quen Với Leo" (`talk_hello`) → được +15⭐.
2. Chuyển sang Bé B (0 sao, chưa chơi bài nào): thẻ "Làm Quen Với Leo" hiện "⭐ Đã xong", banner ở Home ghi "Hoàn thành 1/16".
3. Bé B chơi bài này lần đầu nhưng chỉ được +5⭐ (đúng ra phải là +15⭐).

**Cách sửa**
1. `app.js`: thêm `completedTalkMissions` vào `state`, `resetStateInMemory()`, `loadProgress()` (đọc mảng → `Set`) và `saveProgress()` (`Array.from`). Làm y hệt cách đang làm với `completedBooks`.
2. `backup.js`: thêm `completedTalkMissions` vào `buildBackupPayload()` và vào nhánh khôi phục một hồ sơ trong `applyBackupPayload()`, giống `completedBooks`. Bản sao lưu nhiều hồ sơ (`familyProfiles`) tự có trường này vì nó lấy từ progress key của từng bé.
3. `talk.js`:
   - Bỏ biến module `completedMissions` và hàm `saveCompleted()`. Thêm hàm `getCompletedMissionsSet()` theo mẫu `getCompletedBooksSet()` trong `books.js` (đảm bảo `state.completedTalkMissions` luôn là `Set`).
   - Mọi chỗ đọc/ghi `completedMissions` (`renderHomeTalkBanner()`, `renderMissionGrid()`, `handleRoleplayUserReply()`) đổi sang `getCompletedMissionsSet()`; sau khi `add` thì gọi `saveProgress()`.
   - `window.getCompletedTalkMissions()` trả về `getCompletedMissionsSet()`.
   - Chuyển dữ liệu cũ, chạy một lần khi khởi động sau khi `state` đã nạp. Đặt trong `bindTalkEvents()` là hợp lý, vì hàm này chạy sau `DOMContentLoaded` của `app.js`. Nếu còn key `e4k_talk_completed_v1` thì gộp vào hồ sơ **đang active**, gọi `saveProgress()`, rồi `localStorage.removeItem('e4k_talk_completed_v1')`.
   - **Không đổi** `TALK_PREFS_KEY` (bật/tắt dịch, Gemini key, model, nhân vật). Đây là cài đặt chung của máy.

**Tiêu chí hoàn thành**
- Làm lại các bước tái hiện: Bé B không thấy "Đã xong", banner ghi "Hoàn thành 0/16", chơi lần đầu được +15⭐.
- Chuyển về Bé A: vẫn thấy "Đã xong" và "Hoàn thành 1/16".
- Xuất file sao lưu: progress của từng bé có `completedTalkMissions`; khôi phục từ file đó vẫn ra đúng.
- Máy đang có dữ liệu cũ: sau khi cập nhật, hồ sơ đang active vẫn giữ các bài đã xong, còn key cũ đã bị xóa.

---

## Mục 2 — Lộ trình chỉ cộng sao khi bé học xong thật · Cao

> Chủ repo đã chốt hướng sửa: **bước tự hoàn thành (và cộng sao) khi hoạt động đó xong thật**. Nút trên thanh dẫn đường không cộng sao nữa, chỉ dùng để quay về Lộ trình.

**Hiện trạng**
- Khi mở một bước từ bản đồ, thanh dẫn đường `#journey-active-bar` (`renderGuidedActiveBar()`, `journey.js` ~dòng 497–530) có nút "✅ Hoàn thành bước & Tiếp tục chặng (+3 ⭐)". Bấm vào là gọi `completeActiveGuidedStep()` (~dòng 417): +3⭐, đủ 5 bước thì thêm +10⭐ và 👑, không cần học gì.
- Tái hiện: ở Chặng 1, bấm "▶ Học tiếp Bước…" rồi bấm ngay nút trên, lặp lại 5 lần → +25⭐ và Chặng 1 có 👑 chỉ sau vài giây.
- Ngược lại, bước Nghe và bước Đọc chỉ được tính khi bấm nút này. Bé xem hết phim hay đọc xong truyện mà không bấm thì bước vẫn chưa xong.

**Cách sửa trong `journey.js`**
1. `launchUnitStep(unit, stepKey)`: lưu thêm vào `guidedSession`:
   - `profileId`: id hồ sơ đang active (`window.getActiveProfile().id`),
   - `alreadyDone: isStepCompleted(unit, stepKey)` tại thời điểm mở,
   - `completed: false`, cùng chỗ lưu số sao vừa nhận và việc có đạt 👑 hay không (để hiển thị).
2. Tách phần chấm điểm của `completeActiveGuidedStep()` thành hàm mới `markGuidedStepDone()`:
   - Giữ nguyên logic hiện có: thêm `stepKey` vào `completedSteps[unit.id]`; +3⭐ nếu là lần đầu; nếu đủ 5 bước và chặng chưa có trong `completedUnits` thì thêm vào, +10⭐, chuyển `activeLevel` / `selectedUnitId` sang chặng kế. Sau đó gọi `saveProgress()` và `updateHeaderAndMissionUI()`. Khi đạt 👑 thì giữ hiệu ứng cũ (`playSoundEffect('star')`, `launchConfettiBurst()`, đọc "Hooray! Unit N completed!").
   - Đặt `guidedSession.completed = true` rồi vẽ lại thanh dẫn đường.
   - **Không** tự gọi `openView('view-home')`, để bé còn xem màn kết quả của hoạt động.
   - Nếu `guidedSession.alreadyDone` (bé đang ôn lại bước đã ✅) thì **không** cộng sao và không gọi hàm này.
3. Thêm `window.notifyJourneyActivityDone(kind, info)`. Bỏ qua nếu: không có `guidedSession`, phiên đã `completed` hoặc `alreadyDone`, `profileId` khác hồ sơ đang active, hoặc `guidedSession.stepKey` không khớp. Chỉ gọi `markGuidedStepDone()` khi khớp đúng như bảng:

   | Bước | `kind` | Điều kiện khớp |
   |------|--------|----------------|
   | `listen` (`unit.listenMode === 'story'`) | `'story'` | `info.storyIdx === unit.storyIdx` |
   | `listen` (`unit.listenMode === 'game'`) | `'game'` | `info.gameName === unit.gameName && info.topicId === unit.topicId && info.rating >= 1` |
   | `read` | `'book'` | `info.bookId === unit.bookId` |
   | `speak` | `'talk'` | `info.talkId === unit.talkId` |
   | `write` | `'writing'` | `info.topicId === unit.topicId` (kiểu bài nào cũng được) |

4. Bước `vocab` (thẻ từ) không có sự kiện kết thúc rõ ràng, nên dùng lại đúng điều kiện tự nhận diện đang có: chủ đề có ≥ 5 từ trong `state.learnedIds`. Thêm hàm `checkGuidedVocabStep()`: nếu phiên đang ở bước `vocab`, chưa `completed`, không `alreadyDone`, cùng hồ sơ, và `isStepCompleted(unit, 'vocab')` đã là `true` → gọi `markGuidedStepDone()`. Gọi hàm này ở đầu `window.refreshJourneyUI()` và `window.notifyViewChangedForJourney()`, trước khi vẽ thanh dẫn đường.
5. `renderGuidedActiveBar()`:
   - Ngay đầu hàm: nếu `guidedSession.profileId` khác hồ sơ đang active → `guidedSession = null`. Việc này sửa luôn lỗi đổi hồ sơ (xem Mục 5).
   - **Chưa xong:** hiện tên bước và dòng nhắc "Học xong là tự nhận +3 ⭐". Nếu `alreadyDone` thì thay bằng "Ôn lại bước đã xong (không cộng thêm sao)". Nút chính là "🗺️ Về Lộ trình" và **không cộng sao**.
   - **Đã xong:** hiện "✅ Đã xong Bước X/5! +3 ⭐" (nếu đạt 👑: "👑 Chinh phục trọn Chặng N! +13 ⭐"). Nút chính là "🗺️ Học bước tiếp ➔".
   - Cả hai nút chính đều làm cùng một việc: `stopAllSpeech()`, `openView('view-home')`, `switchHomeMainTab('journey')`.
   - Giữ nút ✕ (tắt thanh) và các class CSS cũ (`btn-jab-complete`, `btn-jab-dismiss`, …). Bỏ chữ "(+3 ⭐)" trên nút.
6. Khi bé về `view-home` (trong `notifyViewChangedForJourney('view-home')`, bằng bất kỳ cách nào: nút trên thanh, nút Quay lại hay header): nếu `guidedSession.completed` thì gọi `showJourneyCelebrationBanner(...)` với nội dung như cũ rồi `guidedSession = null`. Chỉ xử lý ở **một chỗ** này để không chạy hai lần. Nếu phiên chưa xong thì giữ nguyên như hiện tại.

**Gọi báo "đã xong" từ các hoạt động**

Luôn kiểm tra `typeof window.notifyJourneyActivityDone === 'function'` trước khi gọi.
- `stories.js` → `finishEpisode()` (~dòng 614), sau khi cộng sao: `notifyJourneyActivityDone('story', { storyIdx: sState.epIndex })`.
- `books.js` → `finishBook()` (~dòng 1398), sau khi lưu: `notifyJourneyActivityDone('book', { bookId: currentBook.id })`.
- `games.js` → `showResult({ rating, ... })` (~dòng 212): `notifyJourneyActivityDone('game', { gameName: g.current, topicId: g.topicId, rating })`.
- `talk.js` → nhánh kết thúc bài trong `handleRoleplayUserReply()` (~dòng 525): `notifyJourneyActivityDone('talk', { talkId: activeMission.id })`.
- `writing.js` → `renderWritingCompleteScreen()` (~dòng 1249, tức là khi đã xong cả lượt 5 câu), chỉ khi `wState.queue.length > 0`: `notifyJourneyActivityDone('writing', { topicId: wState.topicId, mode: wState.mode })`.
- `app.js` → ngay sau chỗ thêm `learnedIds` trong bài Montessori (`renderMontessoriPeriod()`, ~dòng 954–962) và trong Thử thách nghe (`handleQuizOptionClick()`, ~dòng 1586–1593): gọi `window.refreshJourneyUI()` (nếu có) để bước `vocab` được ghi nhận ngay. `toggleMarkCardLearned()` đã gọi sẵn hàm này.

**Không đổi** các quy tắc tự nhận diện trong `isStepCompleted()` (≥ 5 từ đã thuộc, ≥ 2 từ đã nói, có bài viết của chủ đề). Chúng vẫn dùng để hiện ✅ trên bản đồ.

**Tiêu chí hoàn thành**
- Mở một bước rồi bấm ngay "🗺️ Về Lộ trình": số sao không đổi, bước chưa có ✅.
- Bước Đọc: đọc hết truyện và làm quiz → thanh dẫn đường hiện "✅ Đã xong…", được +3⭐ (ngoài số sao của truyện); về Lộ trình thấy bước có ✅.
- Bước Nghe (phim): xem hết phim → +3⭐. Bước Nghe (game): xong một ván có ≥ 1 sao → +3⭐; ván 0 sao thì không tính.
- Bước Nói: xong bài nhập vai đúng `talkId` → +3⭐. Bước Viết: xong lượt 5 câu đúng chủ đề → +3⭐.
- Bước Thẻ từ: đánh dấu "Đã thuộc" cho tới khi chủ đề có đủ 5 từ → +3⭐.
- Đang có thanh dẫn đường mà bé làm hoạt động khác (ví dụ đọc một truyện khác trong Thư viện) → không được tính.
- Mở lại bước đã ✅ ("Học lại ↻") rồi làm xong → không cộng thêm sao.
- Xong bước thứ 5 của một chặng → +3⭐ +10⭐ (tổng +13⭐), có 👑, và khi về Lộ trình thì chặng kế đã được chọn sẵn.

---

## Mục 3 — Xưởng Luyện Viết bị tràn ngang trên điện thoại · Trung bình

**Hiện trạng:** ô chọn chủ đề `#writing-topic-select` rộng theo tên chủ đề dài nhất (khoảng 394px). Trên màn hình rộng 360–390px, cả trang kéo ngang được và ô chọn bị cắt mép phải. Phần bọc `.writing-select-wrap` (`styles.css` ~dòng 14008) không giới hạn chiều rộng.

**Cách sửa** (chỉ sửa CSS, đã thử và thấy hết tràn):
```css
.writing-select-wrap { max-width: 100%; min-width: 0; }
.writing-select-wrap select { max-width: 100%; min-width: 0; }
```

**Tiêu chí hoàn thành:** ở chiều rộng 360px và 390px, mở Xưởng Luyện Viết ở cả 3 tab thì `document.documentElement.scrollWidth === document.documentElement.clientWidth`. Giao diện desktop không thay đổi.

---

## Mục 4 — Chèn HTML mà không escape · Thấp

1. `journey.js` ~dòng 553 và 570 (`renderPlacementBanner()`): `prof.name` được chèn thẳng vào `innerHTML`. Thêm hàm `escapeHtml` vào `journey.js` (giống hàm trong `profiles.js`, escape `& < > " '`) rồi dùng `escapeHtml(prof.name)`.
   - Kiểm tra: đặt tên bé là `<b>X</b>` thì banner hiện đúng chuỗi `<b>X</b>`, không in đậm.
2. `talk.js` ~dòng 913 (`renderAiStage()`): `opt.icon` lấy từ phản hồi của Gemini được chèn vào `innerHTML` mà không escape. Đổi thành `escapeHtml(opt.icon || '✨')`.

---

## Mục 5 — Đổi hồ sơ vẫn giữ chat AI của bé trước · Thấp

1. Chat AI (`talk.js`): `aiMessages`, `aiHistory` và `aiSuggestions` không được reset khi đổi hồ sơ, nên lời chào vẫn gọi tên bé trước và lịch sử chat của bé trước vẫn được gửi lên Gemini.
   - Sửa trong `window.refreshTalkUI()` (hàm này được gọi khi đổi hồ sơ, thông qua `reloadActiveProfileState()`): lưu id hồ sơ của lần gọi trước; nếu id thay đổi thì `stopMicListening()`, xóa ba mảng trên và đặt `aiStarsAwardedSession = 0`. Lần mở tab AI kế tiếp, `switchTalkTab('ai')` sẽ tự gọi `resetAiChat()` với tên bé mới.
2. Thanh dẫn đường Lộ trình của bé trước vẫn còn: đã xử lý ở Mục 2 (so sánh `guidedSession.profileId`).

**Tiêu chí hoàn thành:** chat AI ở hồ sơ Bé A, đổi sang Bé B rồi mở Chat AI → lời chào là "Hi <tên Bé B>!" và không còn tin nhắn cũ.

---

## Mục 6 — (Tùy chọn, chưa tái hiện được) Gemini trả về rỗng do hết token

- `sendGeminiRequestOnce()` trong `talk.js` đặt `maxOutputTokens: 1024` (~dòng 728 và 740). Với model có "thinking", phần suy nghĩ cũng tính vào giới hạn này, nên có thể nhận về phản hồi rỗng với `finishReason: MAX_TOKENS` và bé thấy lỗi "Phản hồi trống (MAX_TOKENS)".
- Cách sửa an toàn:
  - nâng `maxOutputTokens` lên `2048`;
  - trong `callGeminiFreeChat()`, coi lỗi rỗng do `MAX_TOKENS` giống lỗi 404/429, tức là thử model kế tiếp thay vì dừng.
- Chỉ thêm `thinkingConfig` sau khi đã đối chiếu tài liệu Gemini API hiện hành cho từng model, vì gửi sai trường sẽ bị lỗi 400.

---

## Kiểm tra chung sau khi sửa

- `node --check <file>` cho mọi file `.js` đều không báo lỗi.
- Chạy `python3 -m http.server 8000` trong thư mục repo rồi mở `http://localhost:8000/`. Console không có lỗi JS khi lần lượt mở các màn: Home (tab Lộ trình và Thư viện), Thẻ từ, Ôn tập SRS, Thi vượt mốc, Trò chơi, ABC, Phim, Truyện, Trò chuyện (cả 2 tab), Xưởng Viết.
- Đã tăng `VERSION` trong `sw.js`.
