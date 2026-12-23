/**
 * English4Kids - Animal sounds
 *
 * An animal answers with its own call (assets/audio/animals/<name>.mp3) after its name has been said, or after it
 * was tapped on a stage. It always waits for the voice to finish, one call at a time, and any new sentence or the
 * microphone cuts it short. Idle moves are silent, and so is a question whose answer is still a secret: those never
 * call `call()`. The sources and licences of the recordings are in assets/audio/animals/CREDITS.md.
 */
(() => {
  'use strict';

  // Character on stage -> recording. An animal that is silent, or has no free recording, is simply not listed.
  const CLIPS = {
    leo: 'lion', ele: 'elephant', monkey: 'monkey', lulu: 'rabbit', dog: 'dog', cat: 'cat', duck: 'duck', tiger: 'tiger',
    bear: 'bear', frog: 'frog', bird: 'bird', cow: 'cow', pig: 'pig', sheep: 'sheep', goat: 'goat', horse: 'horse',
    chicken: 'chicken', rooster: 'rooster', mouse: 'mouse', toby: 'fox', koala: 'koala', zebra: 'zebra', deer: 'deer',
    camel: 'camel', hippo: 'hippo', gorilla: 'gorilla', owl: 'owl', penguin: 'penguin', turkey: 'turkey',
    puppy: 'puppy', kitten: 'kitten',
    sea__02_whale: 'whale', sea__03_dolphin: 'dolphin', sea__24_bee: 'bee', sea__30_cricket: 'cricket',
    sea__31_mosquito: 'mosquito', sea__32_fly: 'fly', sea__38_grasshopper: 'grasshopper', sea__40_wasp: 'wasp',
    tale_dogpup: 'puppy', tale_littlemouse: 'mouse', tale_pigstick: 'pig', tale_whale: 'whale', tale_hopper: 'grasshopper'
  };
  const PAUSE = 160;  // ms between the last word and the call
  const VOLUME = 0.85;

  const clips = new Map(); // name -> Promise of an AudioBuffer, or of null when it cannot be loaded
  const seconds = {};
  let speech = 0;          // id of the sentence being said, 0 = silence
  let waiting = null;      // { name, el } : who answers next
  let timer = 0;
  let playing = null;      // { source, gain, until }
  let turn = 0;            // goes up at every stop, so a clip that loads late stays silent

  const isOn = () => typeof state === 'undefined' || state.soundEnabled !== false;
  const isShown = el => !el || (el.isConnected && el.offsetParent !== null);

  function load(name) {
    if (!clips.has(name)) {
      const ctx = getAudioContext();
      clips.set(name, !ctx ? Promise.resolve(null) : fetch(`assets/audio/animals/${ name }.mp3`)
        .then(res => { if (!res.ok) throw new Error(res.status); return res.arrayBuffer(); })
        .then(data => new Promise((resolve, reject) => ctx.decodeAudioData(data, resolve, reject)))
        .then(buffer => { seconds[name] = buffer.duration; return buffer; })
        .catch(() => { clips.delete(name); return null; })); // offline before the first visit: try again next time
    }
    return clips.get(name);
  }

  /** `who` is a character id, or an element that shows one. It calls once the voice is quiet. */
  function call(who) {
    const el = typeof who === 'string' ? null : who && (who.matches('.sb-ch') ? who : who.querySelector('.sb-ch'));
    const name = CLIPS[el ? el.dataset.ch : who];
    if (!name || !isOn()) return;
    load(name);
    // A tap often says a word right after this line; only then is it known whether to wait for it
    setTimeout(() => {
      waiting = { name, el };
      if (!speech) answerSoon();
    }, 0);
  }

  function answerSoon() {
    clearTimeout(timer);
    timer = setTimeout(answer, PAUSE);
  }

  function answer() {
    if (!waiting) return;
    const { name, el } = waiting;
    const mine = ++turn;
    waiting = null;
    if (!isOn() || !isShown(el)) return;
    load(name).then(buffer => {
      const ctx = getAudioContext();
      if (!buffer || !ctx || mine !== turn || speech || !isOn()) return;
      hush();
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = VOLUME;
      source.connect(gain);
      gain.connect(ctx.destination);
      const me = playing = { source, gain, until: performance.now() + buffer.duration * 1000 };
      source.onended = () => { if (playing === me) playing = null; };
      source.start();
    });
  }

  /** Fade the call that is heard now. */
  function hush() {
    if (!playing) return;
    const { source, gain } = playing;
    const now = gain.context.currentTime;
    playing = null;
    gain.gain.setValueAtTime(VOLUME, now);
    gain.gain.linearRampToValueAtTime(0.0001, now + 0.08);
    source.stop(now + 0.09);
  }

  function stop() {
    turn += 1;
    waiting = null;
    clearTimeout(timer);
    hush();
  }

  /** From voice.js: 'request' and 'end' of a sentence, and 'stop' whenever everything has to be quiet. */
  function onSpeech(type, { id = 0 } = {}) {
    if (type === 'stop') { speech = 0; stop(); }
    else if (type === 'request') speech = id;
    else if (type === 'end' && id === speech) {
      speech = 0;
      if (waiting) answerSoon();
    }
  }

  /** How long (ms) the next scene should still wait for an animal that is about to call or calling. */
  function left() {
    if (playing) return Math.max(0, playing.until - performance.now());
    return waiting ? PAUSE + (seconds[waiting.name] || 0) * 1000 : 0;
  }

  window.AnimalSounds = { CLIPS, call, stop, onSpeech, left };
})();
