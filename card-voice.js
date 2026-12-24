/**
 * English4Kids — recorded voice for the example sentences of the word cards (card-voice.js)
 *
 * One pack per topic, assets/audio/cards/<topic>.bin, so one download makes all its sentences work offline:
 *   4 bytes (little endian)  length of the index
 *   index (JSON)             [[sentence, bytes of its MP3, [start of each word in ms]], ...]
 *   MP3 files                one after the other, in the order of the index
 * Voice: Kokoro-82M (Apache 2.0), the same one that reads the picture books. A sentence without a recording,
 * or one whose pack cannot be loaded, is read by the voice of the device as before.
 */
(function () {
  'use strict';

  /** Topic -> fingerprint of its pack; a new one makes every device fetch the pack again. */
  const PACKS = {
    animals: 'f3e85697'
  };
  const WAIT = 700; // ms a tap may wait for a pack that is still being downloaded

  const packs = new Map(); // topic -> promise of Map(sentence -> { url, marks })
  let topicOf = null; // sentence -> topic, for the topics that have a pack

  function read(buffer) {
    const size = new DataView(buffer).getUint32(0, true);
    const index = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size)));
    const clips = new Map();
    let from = 4 + size;
    index.forEach(([sentence, bytes, marks]) => {
      const url = URL.createObjectURL(new Blob([new Uint8Array(buffer, from, bytes)], { type: 'audio/mpeg' }));
      clips.set(sentence, { url, marks });
      from += bytes;
    });
    return clips;
  }

  /** Download the voice of a topic; harmless to call again. */
  function load(topic) {
    if (!PACKS[topic]) return Promise.resolve(null);
    if (!packs.has(topic)) {
      packs.set(topic, fetch(`assets/audio/cards/${ topic }.bin?v=${ PACKS[topic] }`)
        .then(res => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(res.status))))
        .then(read)
        .catch(() => { packs.delete(topic); return null; })); // offline: try again next time
    }
    return packs.get(topic);
  }

  function topicFor(sentence) {
    if (!topicOf) {
      topicOf = new Map();
      TOPICS_DATA.filter(t => PACKS[t.id]).forEach(t => t.cards.forEach(c => topicOf.set(c.exampleEn, t.id)));
    }
    return topicOf.get(sentence);
  }

  /** Cards that come next, from any topic: have their voice ready before they are read. */
  function prepare(cards) {
    cards.forEach(card => { if (card) load(topicFor(card.exampleEn)); });
  }

  /** The recording of a sentence: { url, marks }, or null when there is none (yet). */
  function find(sentence) {
    const topic = topicFor(sentence);
    if (!topic) return null;
    return Promise.race([
      load(topic).then(clips => (clips && clips.get(sentence)) || null),
      new Promise(resolve => setTimeout(() => resolve(null), WAIT))
    ]);
  }

  window.CardVoice = { PACKS, load, prepare, find };
})();
