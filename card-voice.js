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
    animals: '6c3d890a', fruits_veggies: '38a09d57', family_people: '721af9d1', body_health: '8c90e906',
    colors_shapes: '6ed2907d', numbers_time: 'e21d6505', school: '69267497', pre_a1_everyday: 'bfc3dc35',
    pre_a1_montessori_sensory: '75236e7c', pre_a1_practical_life: 'e9351d7b', food_drinks: '8f614b5a', clothes: '263cb788',
    home: 'f6ee8e82', toys_play: '3755b880', vehicles: '593a9fde', nature_weather: '5a23d31c',
    actions_daily: '3c54a5cf', a1_sports_music: '7293015c', a1_nature_botany: '5f66b5c3', a1_crafts_diy: '640fc731',
    sea_bugs: 'a0837fc3', places: '1d79cc9d', actions_play: 'c7876288', feelings: 'bcbc2c89',
    opposites: '977aae7b', space_magic: '36e1c652', a2_shopping_cooking: 'd4e09109', a2_jobs_city: 'b2fb8990',
    a2_geography_continents: '8125a753', a2_math_geometry: 'd9de3428', b1_science_tech: 'a2cfe7e0', b1_environment: '4f93a33a',
    b1_lifestyle_travel: '6ff3681e', b1_communication: '5cc96263', b1_health_medicine: '4a783ae4', b1_media_arts: 'd6fa1b61',
    b1_work_finance: 'f3aa12fc', b1_history_culture: '5dd3ba44', b1_ecology_biology: '5c7b95b9', b1_inventors_engineering: 'ed0fd821',
    b2_critical_thinking: 'ce07825b', b2_society_community: '3d012d2c', b2_future_innovation: '460cada3', b2_academic_debate: 'd0231412',
    b2_psychology_mind: '3f59b3f1', b2_economics_law: '5bb4a955', b2_earth_cosmos: 'ff835360', b2_academic_verbs: '57dacf53',
    b2_literature_rhetoric: '047ede27', b2_global_leadership: 'a8f7fdfd'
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
