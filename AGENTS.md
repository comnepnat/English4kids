# AGENTS.md — `comnepnat/English4kids`

> Antigravity repository guide. Default branch: **`main`**.

## 1. Overview & Purpose

- **Purpose**: Zero-build static PWA for multi-sensory & Montessori English learning across CEFR **Pre-A1 → B2**.
  - **2,500 vocab cards** (50 topics × 50 cards; 10 topics / 500 words per CEFR level), 3-period Montessori lesson, visual distractor dedup, listening quiz.
  - **50-unit Adventure Map** (`journey.js`, `journey-map.css`): a winding road per CEFR world, pairing each topic with a 5-step loop (`vocab`, `listen`, `read`, `speak`, `write`).
  - **Lesson first, then play** (`focus-mode.js`, off by default, per profile): 1–3 journey steps a day (default 2, optionally Leo's quest) unlock games, films, scavenger hunt and treehouse; keeps the journey in order; parents can unlock the day.
  - **Little Kids Mode** (`little-mode.js`): 8 giant buttons, 4 quick topic bubbles, parent-gated exit.
  - **19 graded illustrated storybooks** (111 pages, karaoke word highlighting, clickable vocab + SRS, mic read-back, quiz, studio MP3s).
  - **24 interactive animated episodes** (hosts: Leo, Mimi, Toby, Lulu; 6 scene types: `story`, `interact`, `count`, `sequence`, `dialogue`, `classify`).
  - **18 roleplay missions** (4 turns each, offline keyword/fuzzy matching + mic + optional Gemini AI free chat & hands-free Call Leo).
  - **Writing & Grammar Studio** (`writing.js`): 50 topic patterns + 4 modes (`wordtrace`, `scramble`, `dictation`, `freewrite`).
  - **ABC, Touch Tracing (`A–Z`/`a–z`) & Phonics** (`phonics.js`, `tracing.js`): 26 letters, 8 digraphs, 41 phoneme MP3s, 9 blend families (+ `'all'`), 53 blend words, 50 unique Sight Words.
  - **SM-2 SRS (`srs.js`)**, **Daily Quest / Garden / Sticker Album / Quick Checks (`quest.js`)**, **Tricky Words mic drill (`tricky-words.js`)**, **CEFR Milestones (`milestones.js`: 1 placement + 15 checkpoints)**.
  - **6 Mini-games (`games.js`)**, **Caro/Gomoku & Chess (`boardgames-engine.js`, `boardgames.js`, 4 AI levels, 1P/2P bilingual)**.
  - **Scavenger Hunt & Gemini Vision Camera (`scavenger.js`, 42 missions)**, **Treehouse & Star Shop (`treehouse.js`, 24 items)**, **Bedtime/Car Audio (`bedtime.js`)**, **Parent Dashboard + Math/PIN Gate + Eye-Break Timer (`parent.js`)**, **JSON + Google Drive Sync (`backup.js`)**.
- **Audience & languages**: Vietnamese learners (`<html lang="vi">`) learning English (`en-US` / `en-GB`). `profiles.js` defines 4 age tiers: `age_4_5` (`3–5 tuổi`), `age_6_7` (`6–7 tuổi`), `age_8_10` (`8–10 tuổi`), `age_11_15` (`11–15+ tuổi`).
- **Deployment**: GitHub Pages serving `main` directly at `https://comnepnat.github.io/English4kids/`. Installable PWA (`manifest.json`, `display: "standalone"`, `start_url: "./"`). No bundler, no `package.json`, no build step.

## 2. Tech Stack & Runtime Constraints

- **Frontend**: Vanilla HTML5, CSS3 (`styles.css` 19.2k L, `storybook.css` 1.7k L, `storybook-pages.css` 650 L, `journey-map.css`), ES2020+ IIFE scripts via **55 `<script defer>` tags** in `index.html` (+ `kokoro-worker.js` module Worker + `sw.js` = 57 root `.js` files). Zero npm dependencies.
- **CI / runtime**: Node.js `22` (`.github/workflows/ci.yml`). Google Fonts: `Baloo 2` & `Nunito` (500–800).
- **TTS / Audio pipeline (`voice.js`, `kokoro-worker.js`, `card-voice.js`, `animal-sounds.js`)**:
  1. Pre-recorded studio clips: `assets/audio/books/*.mp3`, `assets/audio/phonics/*.mp3` (always forced for `letterSound: true`), `assets/audio/animals/*.mp3` (Web Audio `AudioBuffer`), `assets/audio/cards/<topic>.bin` (Kokoro-82M US packs).
  2. Single-word lookup: Free Dictionary API (`api.dictionaryapi.dev`, cached max 600 in `localStorage`, 1400ms timeout, 420ms race).
  3. On-device AI TTS (`kokoro-worker.js`): ES module Worker loading `onnx-community/Kokoro-82M-v1.0-ONNX` via `kokoro-js@1.2.1` (WebGPU `fp32` → WASM `q8` ~86 MB). Blobs cached in IndexedDB `e4k_kokoro_audio_v1` (`clips`) + LRU (80).
  4. Optional BYO Cloud TTS: Google Cloud TTS (`Chirp3-HD-Aoede` → `Neural2-A`/`F`) or OpenAI (`gpt-4o-mini-tts` `coral` → `tts-1` `nova`). Disables after 3 consecutive errors.
  5. Fallback: Web Speech `speechSynthesis` with voice quality scoring (`liveUtterances` Set prevents Chrome GC; 150ms Android cancel settle; chunks `>160` chars).
- **Speech Recognition (`speech-coach.js`, `word-sounds.js`)**: Web Speech API (`maxAlternatives = 5`, `interimResults = true`). On Android (incl. desktop-mode Android tablets) or silent parallel capture (`loudFrames >= 6`), disables parallel `MediaRecorder`/VU meter (`e4k_single_mic_v1`) so recognizer gets exclusive mic. Evaluates using contraction/number/homophone normalization, edit distance, and CMU-derived phonetic comparison (`word-sounds.js`).
- **Optional external APIs**: Gemini REST (`generativelanguage.googleapis.com/v1beta/models/...`; fallback chain `gemini-3.5-flash-lite` → `3.6-flash` → `3.8-flash` → `3.1-flash-lite` → `2.5-flash-lite` → `2.5-flash`) for Talk AI, Speech Coach audio tips, Scavenger Vision (resize ≤768px JPEG 0.78), and Writing feedback. Google Drive sync uses GIS (`accounts.google.com/gsi/client`, scope `drive.file`, file `english4kids_progress.json`).
- **Android Back (`pwa.js`)**: `history.pushState({ e4kGuard: true }, '')`. Priority: `#parent-gate-modal` → **blocked on `#eye-break-modal`** → `#talk-call-overlay` → boardgame modals → `.modal-backdrop` → active `.btn-back` (confirm on active milestone exam) → double-back within 2s exits on home.

## 3. Directory & Module Map (357 non-`.git` files)

### Directories & Asset Summaries
- `.github/workflows/ci.yml` — Runs `node tests/run-tests.js` on Node 22.
- `tests/run-tests.js` — 48 test assertions.
- `storybook/` — **42 `.js` files** (1.5 MB), lazy-loaded per-topic SVG art (`a1_crafts_diy.js`…`vehicles.js`), precached in `sw.js` `TOPIC_ART`.
- `assets/art/storybook/` — 3 `.webp` (`meadow`, `patch`, `tree`).
- `assets/icons/` — 6 `.png` (`apple-touch-icon-v2`, `icon-192-v2`, `icon-512-v2`, `icon-maskable-192-v2`, `icon-maskable-512-v2`, `shortcut-album-v2`).
- `assets/audio/animals/` — 39 `.mp3` + `CREDITS.md` + `GPL-2.txt` (12 CC0, 1 CC BY 4.0 `rabbit.mp3`, 26 GPL-2).
- `assets/audio/phonics/` — 41 `.mp3` + `CREDITS.md` (Kokoro-82M `af_heart`, Apache 2.0).
- `assets/audio/books/` — **111 `.mp3`** (5.8 MiB): `book_<slug>_p<1..N>.mp3` (19 books; 6 pages each, except `book_future_cities`, `book_global_voices`, `book_mind_choices` have 5).
- `assets/audio/cards/` — **50 `.bin`** (33.9 MiB): `<topicId>.bin`.

### Root Files
- `index.html` (2,976 L) — 22 `.view-section` views, 10 `.modal-backdrop` dialogs, `#talk-call-overlay`, 55 `<script defer>` tags.
- `manifest.json` — Standalone PWA manifest w/ shortcuts (`./?start=quest`, `./?open=album`).
- `sw.js` (`VERSION = 'e4k-v57'`, 187 precached entries in `SHELL_FILES`).
- `README.md`, `styles.css`, `storybook.css`, `storybook-pages.css`, `journey-map.css`.

### Root JS Modules (57 files; loaded in exact `<script defer>` order)
- **Data & Artwork**: `vocab-data.js` (`TOPICS_DATA`, 50×50=2,500 cards, 740 KB), `art.js` (Montessori drawings & unified picker), 14 `storybook-*.js` files extending `window.StorybookArt` (`art`, `animals`, `fruits`, `people`, `body`, `shapes`, `numbers`, `school`, `everyday`, `kit`, `signs`, `scenes`, `places`, `tales` — unique SVGs for all 2,500 cards), `storybook-meaning.js` (`Art.meaning(id)`: moving strokes over ~60 shape, measure and opposite words such as *side* and *spiral*), `why-wrong.js` (`window.WhyWrong`: explains a wrong answer; `HINTS` for colours/shapes, geometry and opposites, the example sentence for all other words).
- **Core / State / Scene**: `profiles.js` (family multi-profile, migrates legacy key before `DOMContentLoaded`), `app.js` (`state`, `CEFR_LEVELS`, `openView`, `saveProgress`, flashcards, 3-period lesson, quiz, SFX, legacy fallback `speakEnglish`), `mascot-actor.js` (`MascotEmotion`, lip-sync, `e4k_voice_pace`), `stage-motion.js`, `storybook-sky.js` (`StorySky` day/night 5:30–18:00), `storybook.js` (`StoryLook`, `fetchArt`, emoji `MutationObserver`).
- **Audio & Speech**: `animal-sounds.js` (`AnimalSounds`, 160ms post-speech queue), `card-voice.js` (`CardVoice`, `.bin` unpacker w/ SHA-256 `PACKS`, 700ms cap), `card-motion.js` (`CardLife`, word highlighting), `voice.js` (3-layer TTS overriding `window.speakEnglish`), `word-sounds.js` (`WordSounds`, CMUdict table, 167 KB), `speech-coach.js` (`window.SpeechCoach`), `kokoro-worker.js` *(module Worker, NOT in `index.html`)*.
- **Games & Boardgames**: `games.js` (6 mini-games, 3 difficulties), `boardgames-engine.js` (pure UMD Caro 9×9–15×15 & Chess engine w/ 4 AI levels), `boardgames.js` (bilingual SVG UI).
- **Phonics / Stories / Books / Talk**: `phonics.js` (26 letters, 8 digraphs, 53 blend words, 50 sight words, 41 `SOUND_CLIPS`), `tracing.js` (canvas tracing), `stories-data.js` (24 episodes), `stories.js`, `books-data.js` (19 books, 111 pages), `books.js`, `talk-data.js` (18 missions × 4 turns), `talk.js` (roleplay, Gemini chat, Call Leo).
- **Progress / Tools / Parent / PWA**: `srs.js` (SM-2, 20-min learn-ahead, day-boundary due, `Space`/`1–4`/`Z`), `milestones.js` (1 placement + 15 checkpoints, 80% pass, 5 hearts), `backup.js` (v5 JSON + Drive sync), `quest.js` (Daily Quest, Garden, Sticker Album, Quick Check), `tricky-words.js` (`window.TrickyWords`, score ≥90% clears), `writing.js` (50 patterns, 4 modes), `focus-mode.js` (`window.FocusMode`, daily lesson & locks), `journey.js` (50-unit road map + `#journey-active-bar`), `treehouse.js` (24 items, spendable stars), `parent.js` (math/PIN gate, dashboard, eye-break timer), `bedtime.js` (playlist + sleep timer + `mediaSession`), `scavenger.js` (42 missions + Gemini Vision), `little-mode.js`, `pwa.js` (SW update toast, install banner, Android back).

## 4. Architecture, State & Data Flow

- **Global namespace**: No ES imports in app scripts; modules coordinate via globals (`state`, `TOPICS_DATA`, `openView`, `saveProgress`) and `window.*`. `openView()` stops active media/games/exams/mic across modules and calls `StoryLook.sync()`.
- **Multi-profile `localStorage` keys**:
  - *Backed up in `backup.js` v5 (`familyProfiles` bundle)*: `english4kids_profiles_v1`, `english4kids_progress_<profileId>` (legacy fallback `english4kids_v1_progress` auto-migrates).
  - *Device-local (NOT backed up)*: `e4k_parent_prefs_v1` (PIN, daily limit/usage), `e4k_little_kids_mode_map_v2`, `english4kids_voice_prefs_v1` (incl. `cloudApiKey`), `english4kids_audio_cache_v1` (max 600), `e4k_talk_prefs_v1` (incl. `geminiKey`), `e4k_bedtime_prefs_v1`, `e4k_book_show_vi`, `e4k_single_mic_v1`, `e4k_voice_pace`, `english4kids_install_dismissed_v1`, `english4kids_gdrive_client_id`, `english4kids_gdrive_last_sync`.
  - *IndexedDB*: `e4k_kokoro_audio_v1` (v1, store `clips`).
- **Per-profile `state` fields**: `stars`, `learnedIds`, `learnedLetters`, `tracedLetters`, `spokenIds`, `writingCompleted`, `completedEpisodes`, `completedBooks`, `completedTalkMissions`, `journey`, `lastActivity`, `soundEnabled`, `srs`, `milestones`, `quest`, `treehouse`, `activityLog` (30 days), `scavenger`, `speechStats` (`weakWords` cap 30; pruned ≥90%), `bedtimeStats`, `deck`, `focus`.
- **Service Worker (`sw.js`, `VERSION = 'e4k-v57'`)**:
  - `e4k-v57-shell` (`SHELL_CACHE`, 187 entries): `storybook/*.js`, animal MP3s, phonics MP3s served **cache-first**; other same-origin GETs **network-first**.
  - `e4k-voices` (`VOICE_CACHE`): `assets/audio/cards/<topic>.bin` **cache-first**; **survives `VERSION` bumps** (`dropOldPack()` purges stale query-versioned entries).
  - `e4k-v57-media` (`MEDIA_CACHE`): book MP3s, webp art, remaining icons, fonts **cache-first** (cap `1500` entries).

## 5. Data Schemas & Formats

```json
// vocab-data.js → TOPICS_DATA (50 topics × 50 cards = 2,500)
{ "id": "animals", "level": "Pre-A1", "titleVi": "Động Vật & Thú Cưng", "titleEn": "Animals & Pets", "icon": "🦁",
  "theme": { "accent": "#FF7A00", "border": "#FFD24C", "shadow": "#E5B21D", "bgSoft": "#FFF4D6" },
  "cards": [{ "id": "anim_01_lion", "en": "Lion", "vi": "Con Sư Tử", "pos": "n", "phonetic": "/ˈlaɪ.ən/",
    "syllables": ["Li", "on"], "emoji": "🦁", "artBg": "#FFF3C4",
    "exampleEn": "The lion has a big, fluffy mane.", "exampleVi": "Chú sư tử có chiếc bờm to và xù." }] }
```
- **Card audio pack (`assets/audio/cards/<topic>.bin`)**: bytes `0..3` uint32 LE index length `L`; bytes `4..4+L` UTF-8 JSON `[[exampleEn, mp3ByteLen, [wordStartMs...]], ...]`; remainder = concatenated MP3 buffers. Fingerprinted with 8-char SHA-256 hex in `card-voice.js` `PACKS`.
- **Stories (`stories-data.js`)**: `{ id, num, level, host, titleVi, titleEn, icon, duration, theme, place, color, bgSoft, scenes }` (`story`/`interact`/`count`/`sequence`/`dialogue`/`classify`).
- **Books (`books-data.js`)**: `{ id, num, level, category?, ageHint, titleEn, titleVi, subtitle, minutes, coverPlace, coverChar, coverEmoji, accent, softBg, pages: [{ place, mood, chars, props, en, vi, vocab }], quiz? }`. MP3: `assets/audio/books/${book.id}_p${pageNum}.mp3`.
- **Talk (`talk-data.js`)**: `{ id, level, ageHint, mascot, mascotName, place, icon, accent, softBg, titleVi, titleEn, descVi, turns: [4× { botEn, botVi, options, fallbackReplyEn, fallbackReplyVi }] }`.

## 6. Build, Test & Deploy Commands

- **Build / Lint**: None (zero-build static site).
- **CI / Tests** (`.github/workflows/ci.yml`, Node 22, 48 assertions):
  ```bash
  node tests/run-tests.js
  ```
  Verifies `node --check` on root `.js`, `index.html` ↔ `sw.js` parity, `defer`, 2,500 vocab/19 books/111 MP3s/18 talks/24 stories/50 journey units, `.bin` SHA-256 fingerprints & timestamps, animal/phonics MP3 + `CREDITS.md` parity, all 2,500 SVG mappings & emoji signs, Caro/Chess engine, and Node VM unit tests (SRS, Android single-mic, speech coach, parent lock, little mode, back guard, writing).
- **Local preview**: Any static HTTP server at repo root (e.g., `python3 -m http.server`).
- **Deploy**: GitHub Pages serving `main` directly.

## 7. Coding Conventions & Authoring Rules

- Every `<script>` in `index.html` must have `defer`, exist on disk, and appear in `sw.js` `SHELL_FILES`.
- Bump `VERSION` (`'e4k-v57'`) in `sw.js` when editing shell/media assets (`e4k-voices` intentionally persists).
- Regenerating `assets/audio/cards/<topic>.bin` requires updating its 8-char SHA-256 fingerprint in `card-voice.js` `PACKS`.
- Adding/removing `storybook/<topic>.js` requires updating `storybook.js` `TOPIC_FILES` and `sw.js` `TOPIC_ART`.
- Adding/removing animal or phonics MP3s requires updating `animal-sounds.js`/`phonics.js`, `sw.js`, and `CREDITS.md`.
- Any emoji in the 17 checked source/data files must have an SVG sign in `storybook-signs.js` (`Art.sign(...)`).
- A new picture for an app icon needs a new file name (`-v2` → `-v3`) in `manifest.json`, `index.html`, `sw.js` and `bedtime.js`: Chrome keeps the icon of an installed app while its URL stays the same.
- Emoji in the part of `index.html` that shows before the scripts run (header, top of the home page) go in `.sb-wait`, hidden until `storybook.js` has drawn them; the header logo is the inline `Art.face('leo')` (CI-enforced).
- Every AI key is entered in one dialog, `#ai-keys-modal`; open it with `window.openAiKeysModal()` (it asks the parent gate itself).
- Escape AI/user strings with `escapeHtml`; gate sensitive parent actions behind `window.requireParentGate(...)`.
- A new exercise explains wrong answers with `window.WhyWrong?.cards/note/tip`; a new book question needs `whyPage` + `whyVi`, a new story dialogue `whyVi`, a new stage label its translation in `STORY_LABELS_VI` (CI-enforced).
- `state.journey.current` (`{ unitId, stepKey }`) is the step the child left unfinished; the home page opens the map there.
- Anything new that opens a game, a film or another play area must ask `window.FocusMode?.stops(...)` first, and its view belongs in `PLAY_VIEWS` of `focus-mode.js`.
- In `games.js` and `quest.js`, call `speakEnglish(...)` before `CardLife?.cheer(...)` and wait via `afterCheer(...)` so animal calls aren't cut off (CI-enforced).
- `storybook.css` must keep `prefers-reduced-motion`; `storybook-sky.js` animates only `transform`/`opacity`.

## 8. Pitfalls & Edge Cases

- **Stale header comments**: `books-data.js`/`books.js` say `10` books (actual: 19/111 pages); `bedtime.js` says `16` (reads `BOOKS_DATA` dynamically); `talk-data.js`/`talk.js` say `8` Pre-A1→B1 (actual: 18 Pre-A1→B2); `phonics.js` says `32` words/6 families (actual: 53/9); `little-mode.js:188` says `6` buttons (actual: 8); `index.html`/`manifest.json`/`README.md` say `4–15` while `profiles.js` labels `age_4_5` as `3–5 tuổi`.
- **Script load order**: `voice.js` intentionally overwrites `app.js`'s legacy `speakEnglish`. Do not reorder `<script>` tags.
- **Partial precache**: `sw.js` does not precache book MP3s (5.8 MiB), card `.bin` packs (33.9 MiB), `assets/art/storybook/*.webp`, or 4 of 6 icon PNGs. `cache.put()` in `cacheFirst` lacks `.catch()` on quota errors.
- **Android single-mic conflict**: Parallel `MediaRecorder` + `SpeechRecognition` silently breaks recognition on Android; `speech-coach.js` switches to exclusive mic automatically.
- **API keys / parent prefs not backed up**: `backup.js` excludes `voice_prefs`, `talk_prefs`, `parent_prefs`, `little_kids_mode_map_v2`, `bedtime_prefs`, `book_show_vi`, `gdrive_client_id`, and IndexedDB `e4k_kokoro_audio_v1`.
- **Licensing note**: `assets/audio/animals/` includes 26 **GPL-2** MP3s (`CREDITS.md`, `GPL-2.txt`); `word-sounds.js` embeds CMUdict (BSD-style); phonics MP3s are Kokoro-82M (Apache 2.0).
- **Gemini deprecation flag**: `talk.js` marks `gemini-2.5-flash` as deprecating.

## 9. Account Migration & Setup Notes

- Zero secrets or backend required. Fork/host by enabling GitHub Pages on `main`.
- **Google Drive Sync (`backup.js`)**: Supply a Google OAuth 2.0 Web Client ID (`.apps.googleusercontent.com`) with the deployed origin in Authorized JS Origins; entered in the Backup modal (`english4kids_gdrive_client_id`).
- **BYO AI keys** (parent dashboard → `Kết nối AI`, per-device `localStorage`): Gemini key (`e4k_talk_prefs_v1`) and optional Google/OpenAI TTS key (`english4kids_voice_prefs_v1`).
- Changing hosting origin requires JSON backup export/import (since `localStorage` is origin-scoped); re-enter keys, Drive Client ID, PIN/timer, and Little Mode prefs on the new origin.
