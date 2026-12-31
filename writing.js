/**
 * English4Kids — Writing & Sentence Grammar Studio (writing.js)
 * -------------------------------------------------------------
 * Bridges the Writing & Grammar gap across all 5 CEFR tiers (Pre-A1 -> B2):
 *  1. 50 Topic Core Sentence & Grammar Patterns (TOPIC_SENTENCE_PATTERNS)
 *  2. Mode 1 — Word Tracing ("✏️ Tập Tô Từ Ngắn"): Guided stroke-arrow tracing of whole short words
 *  3. Mode 2 — Sentence Scramble ("🧩 Sắp Xếp Câu"): Word-order & grammar builder from real examples
 *  4. Mode 3 — Audio Dictation ("🎧✍️ Nghe & Viết Chính Tả"): Touch letter tiles + keyboard spelling
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);

  /* ==========================================================================
     1. 50 CORE SENTENCE & GRAMMAR PATTERNS (1 per Topic, Pre-A1 -> B2)
     ========================================================================== */
  const TOPIC_SENTENCE_PATTERNS = {
    // --- Pre-A1 (10) ---
    animals: {
      formula: 'What is it? — It is a/an + [con vật].',
      en: 'What is it? It is a big lion!',
      vi: 'Đó là con gì? Đó là một chú sư tử to lớn!',
      tip: 'Dùng "an" trước nguyên âm (a, e, i, o, u) như "an elephant", còn lại dùng "a" như "a lion".'
    },
    fruits_veggies: {
      formula: 'Do you like + [trái cây số nhiều]? — Yes, I do!',
      en: 'Do you like sweet apples? Yes, I do!',
      vi: 'Bạn có thích táo ngọt không? Có, tớ thích lắm!',
      tip: 'Khi hỏi sở thích chung về trái cây, nhớ thêm "-s/-es" vào danh từ đếm được nhé!'
    },
    family_people: {
      formula: 'Who is this? — This is my + [người thân].',
      en: 'This is my mother. She is very kind.',
      vi: 'Đây là mẹ của tớ. Mẹ rất hiền hậu.',
      tip: 'Dùng "He" cho nam (father, brother) và "She" cho nữ (mother, sister).'
    },
    body_health: {
      formula: 'Touch your + [bộ phận]! / I have two + [số nhiều].',
      en: 'Touch your nose! I have two bright eyes.',
      vi: 'Chạm vào mũi nào! Tớ có đôi mắt sáng.',
      tip: 'Chú ý số nhiều đặc biệt: 1 foot ➔ 2 feet (bàn chân), 1 tooth ➔ many teeth (răng).'
    },
    colors_shapes: {
      formula: 'What color is it? — It is + [màu sắc].',
      en: 'What color is the ball? It is bright red.',
      vi: 'Quả bóng màu gì? Nó có màu đỏ tươi.',
      tip: 'Trong tiếng Anh, màu sắc đứng TRƯỚC đồ vật: "a red ball" (quả bóng đỏ).'
    },
    numbers_time: {
      formula: 'How many + [đồ vật -s]? — There are + [số lượng].',
      en: 'How many stars? There are five yellow stars.',
      vi: 'Có bao nhiêu ngôi sao? Có 5 ngôi sao vàng.',
      tip: 'Từ số 2 trở lên dùng "There are...", còn 1 đồ vật dùng "There is one...".'
    },
    school: {
      formula: 'I have a + [đồ dùng học tập] + in my bag.',
      en: 'I have a pencil and a ruler in my bag.',
      vi: 'Tớ có một cây bút chì và thước kẻ trong cặp.',
      tip: 'Dùng giới từ "in" khi đồ vật nằm bên trong cặp sách hoặc hộp bút.'
    },
    pre_a1_everyday: {
      formula: 'Hello! My name is + [tên]. Nice to meet you!',
      en: 'Hello! My name is Leo. Nice to meet you!',
      vi: 'Xin chào! Tên tớ là Leo. Rất vui được gặp bạn!',
      tip: 'Thêm từ "please" khi nhờ vả và "thank you" khi nhận đồ để giao tiếp thật lịch sự!'
    },
    pre_a1_montessori_sensory: {
      formula: 'It feels / tastes / smells + [tính từ giác quan].',
      en: 'The bunny feels soft, and the lemon tastes sour.',
      vi: 'Chú thỏ sờ vào thấy mềm, còn quả chanh có vị chua.',
      tip: 'Sau các động từ giác quan (feel, look, smell, taste, sound), ta dùng thẳng tính từ!'
    },
    pre_a1_practical_life: {
      formula: 'I can + [động từ nguyên mẫu] + by myself!',
      en: 'I can wash my hands and fold my clothes!',
      vi: 'Tớ có thể tự rửa tay và gấp quần áo!',
      tip: 'Sau "can" (có thể), động từ luôn giữ nguyên không thêm "-s" hay "-ing".'
    },

    // --- A1 (10) ---
    food_drinks: {
      formula: 'Would you like some + [đồ ăn/thức uống]?',
      en: 'Would you like some warm milk and bread?',
      vi: 'Bạn dùng một ít sữa ấm và bánh mì nhé?',
      tip: 'Dùng "some" trong câu mời lịch sự với cả danh từ không đếm được (milk, rice, water).'
    },
    clothes: {
      formula: 'I am wearing a + [màu sắc] + [trang phục].',
      en: 'She is wearing a blue dress and white shoes.',
      vi: 'Cô bạn đang mặc một chiếc váy xanh và đôi giày trắng.',
      tip: 'Thì Hiện tại tiếp diễn (am/is/are + V-ing) diễn tả trang phục đang mặc ngay lúc này.'
    },
    home: {
      formula: 'Where is the...? — It is on / in / under the + [đồ đạc].',
      en: 'Where is the cat? It is sleeping on the sofa.',
      vi: 'Con mèo đâu rồi? Nó đang ngủ trên ghế sô-pha.',
      tip: 'Nhớ nhanh 3 vị trí: in (trong), on (trên mặt), under (bên dưới).'
    },
    toys_play: {
      formula: 'Let’s + [động từ] + together!',
      en: 'Let’s fly a colorful kite in the park!',
      vi: 'Chúng mình cùng thả diều rực rỡ ở công viên nhé!',
      tip: '"Let’s" (= Let us) dùng để rủ bạn bè cùng chơi, theo sau là động từ nguyên mẫu.'
    },
    vehicles: {
      formula: 'How do you go to...? — I go by + [phương tiện].',
      en: 'I go to school by bus, and Mom goes by car.',
      vi: 'Tớ đi học bằng xe buýt, còn mẹ đi bằng ô tô.',
      tip: 'Dùng "by + phương tiện" (by bus, by bike, by train), nhưng riêng đi bộ là "on foot"!'
    },
    nature_weather: {
      formula: 'What’s the weather like? — It’s + [thời tiết] + today.',
      en: 'It is sunny and warm today. Let’s go outside!',
      vi: 'Hôm nay trời nắng và ấm áp. Cùng ra ngoài chơi nào!',
      tip: 'Thêm "-y" vào danh từ tự nhiên để tạo tính từ thời tiết: sun ➔ sunny, rain ➔ rainy, wind ➔ windy.'
    },
    actions_daily: {
      formula: 'Every day, I + [động từ] + at + [giờ].',
      en: 'Every morning, I brush my teeth at seven o’clock.',
      vi: 'Mỗi buổi sáng, tớ đánh răng lúc 7 giờ đúng.',
      tip: 'Thì Hiện tại đơn diễn tả thói quen hàng ngày; với He/She/It nhớ thêm "-s/-es" vào động từ.'
    },
    a1_sports_music: {
      formula: 'play + [môn bóng / nhạc cụ] • go + [V-ing]',
      en: 'I play the piano, and my brother goes swimming.',
      vi: 'Tớ chơi đàn piano, còn anh tớ đi bơi.',
      tip: 'Chơi nhạc cụ có "the" (play the guitar), còn chơi thể thao không có "the" (play football).'
    },
    a1_nature_botany: {
      formula: 'Plants need + [danh từ] + to grow.',
      en: 'Plants need sunlight, water, and rich soil to grow.',
      vi: 'Cây xanh cần ánh nắng, nước và đất màu mỡ để lớn lên.',
      tip: 'Cấu trúc "to + động từ" (to grow) dùng để chỉ mục đích ("để lớn lên").'
    },
    a1_crafts_diy: {
      formula: 'First, [V1]... Then, [V2]... Finally, [V3]!',
      en: 'First, fold the paper. Then, cut along the line!',
      vi: 'Đầu tiên, gấp tờ giấy lại. Sau đó, cắt dọc theo đường kẻ!',
      tip: 'Dùng First ➔ Next / Then ➔ Finally để hướng dẫn các bước làm thủ công thật mạch lạc.'
    },

    // --- A2 (10) ---
    sea_bugs: {
      formula: '[Con vật A] + is + [tính từ -er] + than + [Con vật B].',
      en: 'A blue whale is much bigger than a dolphin.',
      vi: 'Cá voi xanh to lớn hơn cá heo rất nhiều.',
      tip: 'So sánh hơn với tính từ ngắn: thêm "-er + than" (fast ➔ faster than, big ➔ bigger than).'
    },
    places: {
      formula: 'Excuse me, where is the...? — It’s next to / across from...',
      en: 'The library is across from the green park.',
      vi: 'Thư viện nằm đối diện công viên xanh.',
      tip: 'Mở đầu bằng "Excuse me," giúp câu hỏi đường trong tiếng Anh lịch sự hơn hẳn.'
    },
    actions_play: {
      formula: 'I enjoy / love + [V-ing] + in my free time.',
      en: 'We enjoy painting pictures and singing songs together.',
      vi: 'Chúng tớ thích vẽ tranh và hát cùng nhau lúc rảnh rỗi.',
      tip: 'Sau các động từ chỉ sở thích như enjoy, love, like, finish, ta dùng động từ đuôi "-ing".'
    },
    feelings: {
      formula: 'I feel + [cảm xúc] + when + [mệnh đề].',
      en: 'I feel proud when I help my younger sister.',
      vi: 'Tớ cảm thấy tự hào khi giúp đỡ em gái mình.',
      tip: 'Dùng liên từ "when" (khi) hoặc "because" (bởi vì) để giải thích lý do của cảm xúc.'
    },
    opposites: {
      formula: '[A] is [tính từ], but [B] is [tính từ trái nghĩa].',
      en: 'Summer is hot, but winter is cold and snowy.',
      vi: 'Mùa hè thì nóng, nhưng mùa đông lại lạnh và có tuyết.',
      tip: 'Dùng liên từ ", but " để nối hai ý đối lập nhau trong cùng một câu.'
    },
    space_magic: {
      formula: 'One day, I want to + [động từ] + in space!',
      en: 'Astronauts wear spacesuits to float safely in space.',
      vi: 'Phi hành gia mặc đồ bảo hộ để trôi nổi an toàn ngoài vũ trụ.',
      tip: 'Sau "want to" và "hope to" luôn là động từ nguyên mẫu chỉ ước mơ trong tương lai.'
    },
    a2_shopping_cooking: {
      formula: 'How much is / are...? — It costs + [giá tiền].',
      en: 'How much is this cookbook? It is ten dollars.',
      vi: 'Cuốn sách dạy nấu ăn này giá bao nhiêu? Nó giá 10 đô la.',
      tip: 'Hỏi giá 1 món dùng "How much is this...?", hỏi nhiều món dùng "How much are these...?".'
    },
    a2_jobs_city: {
      formula: 'A/An + [nghề nghiệp] + is someone who + [V-s/es]...',
      en: 'A firefighter is a brave person who rescues people.',
      vi: 'Lính cứu hỏa là người dũng cảm cứu giúp mọi người.',
      tip: 'Mệnh đề quan hệ với "who" giúp giải thích rõ công việc của một người.'
    },
    a2_geography_continents: {
      formula: 'the + [tính từ -est] / the most + [tính từ dài] + in the world',
      en: 'Asia is the largest continent in the world.',
      vi: 'Châu Á là châu lục lớn nhất trên thế giới.',
      tip: 'So sánh nhất luôn có "the" phía trước: the largest, the longest, the highest.'
    },
    a2_math_geometry: {
      formula: 'A + [hình học] + has + [số] + equal sides / corners.',
      en: 'A square has four equal sides and four right angles.',
      vi: 'Hình vuông có 4 cạnh bằng nhau và 4 góc vuông.',
      tip: 'Dùng "equal" (bằng nhau) và "parallel" (song song) khi mô tả đặc điểm hình học.'
    },

    // --- B1 (10) ---
    b1_science_tech: {
      formula: '[Phát minh] + allows us to + [V] + more efficiently.',
      en: 'The internet allows students to look up information instantly.',
      vi: 'Internet cho phép học sinh tra cứu thông tin ngay lập tức.',
      tip: 'Cấu trúc "allow / enable someone to V" rất hay dùng trong chủ đề khoa học công nghệ.'
    },
    b1_environment: {
      formula: 'If we + [hiện tại đơn], we will + [bảo vệ môi trường].',
      en: 'If we recycle plastic, we will keep the ocean clean.',
      vi: 'Nếu chúng ta tái chế nhựa, chúng ta sẽ giữ đại dương trong sạch.',
      tip: 'Câu điều kiện loại 1 (If + V hiện tại, will + V) diễn tả hành động hôm nay tạo kết quả tương lai.'
    },
    b1_lifestyle_travel: {
      formula: 'Have you ever + [V3/ed]...? — I have visited...',
      en: 'Have you ever traveled by train across the mountains?',
      vi: 'Bạn đã bao giờ đi tàu hỏa băng qua những dãy núi chưa?',
      tip: 'Thì Hiện tại hoàn thành (have/has + V3) dùng để kể về trải nghiệm đáng nhớ trong đời.'
    },
    b1_communication: {
      formula: 'Could you please explain + how / why + [S + V]?',
      en: 'Could you explain how we can solve this puzzle together?',
      vi: 'Bạn có thể giải thích cách chúng mình cùng giải câu đố này không?',
      tip: 'Trong câu hỏi gián tiếp sau "explain how/why...", giữ trật tự Chủ ngữ + Động từ (S + V).'
    },
    b1_health_medicine: {
      formula: 'To stay healthy, you should + [V] + instead of + [V-ing].',
      en: 'You should get enough sleep instead of staying up late.',
      vi: 'Bạn nên ngủ đủ giấc thay vì thức khuya.',
      tip: 'Sau giới từ "instead of" (thay vì) luôn là danh từ hoặc động từ thêm "-ing".'
    },
    b1_media_arts: {
      formula: 'Bị động (Passive): [Tác phẩm] + was created / directed by...',
      en: 'This animated film was created by a talented young team.',
      vi: 'Bộ phim hoạt hình này được thực hiện bởi một nhóm trẻ tài năng.',
      tip: 'Câu bị động (be + V3/ed) giúp nhấn mạnh vào tác phẩm nghệ thuật hoặc bản tin.'
    },
    b1_work_finance: {
      formula: 'Saving a portion of... helps you + [đạt mục tiêu].',
      en: 'Planning a simple budget helps us spend money wisely.',
      vi: 'Lập ngân sách đơn giản giúp chúng ta chi tiêu thông minh hơn.',
      tip: 'Danh động từ (V-ing) đứng đầu câu làm chủ ngữ ("Planning...") tạo văn phong B1 tự nhiên.'
    },
    b1_history_culture: {
      formula: 'Thousands of years ago, people used to + [V]...',
      en: 'Ancient civilizations built grand temples near wide rivers.',
      vi: 'Các nền văn minh cổ đại đã xây dựng đền đài lớn ven sông rộng.',
      tip: 'Dùng Quá khứ đơn cho sự kiện lịch sử đã khép lại và "used to + V" cho thói quen xưa.'
    },
    b1_ecology_biology: {
      formula: '[Sinh vật A] + depends on + [Sinh vật B] + for survival.',
      en: 'Bees play a vital role in pollinating flowers and crops.',
      vi: 'Loài ong đóng vai trò thiết yếu trong việc thụ phấn cho hoa và mùa màng.',
      tip: 'Cụm "play a vital role in + V-ing" (đóng vai trò quan trọng trong...) rất đắt giá ở trình độ B1–B2.'
    },
    b1_inventors_engineering: {
      formula: 'By + [V-ing], engineers were able to + [V]...',
      en: 'By testing many prototypes, the inventor improved the engine.',
      vi: 'Bằng cách thử nghiệm nhiều nguyên mẫu, nhà phát minh đã cải tiến động cơ.',
      tip: '"By + V-ing" diễn tả phương pháp hoặc cơ chế kỹ thuật giúp giải quyết bài toán.'
    },

    // --- B2 (10) ---
    b2_critical_thinking: {
      formula: 'Before drawing a conclusion, we ought to analyze + [dẫn chứng].',
      en: 'Critical thinkers evaluate evidence carefully before forming an opinion.',
      vi: 'Người có tư duy phản biện đánh giá kỹ bằng chứng trước khi đưa ra nhận định.',
      tip: 'Kết hợp trạng từ chính xác (carefully, objectively) giúp lập luận học thuật thuyết phục hơn.'
    },
    b2_society_community: {
      formula: 'Not only does [hoạt động] help..., but it also strengthens...',
      en: 'Volunteering not only helps neighbors but also builds empathy.',
      vi: 'Hoạt động tình nguyện không chỉ giúp hàng xóm mà còn bồi đắp sự thấu cảm.',
      tip: 'Cấu trúc "not only... but also..." liên kết hai lợi ích song song rất sang trọng ở mức B2.'
    },
    b2_future_innovation: {
      formula: 'Breakthroughs in [lĩnh vực] are transforming the way we + [V].',
      en: 'Clean energy breakthroughs are transforming modern transportation.',
      vi: 'Những đột phá năng lượng sạch đang làm thay đổi giao thông hiện đại.',
      tip: 'Dùng "transform / revolutionize the way we..." để nói về tác động đổi mới sáng tạo.'
    },
    b2_academic_debate: {
      formula: 'While some argue that..., substantial evidence suggests that...',
      en: 'While opinions differ, respectful dialogue leads to better solutions.',
      vi: 'Dù quan điểm khác nhau, đối thoại tôn trọng luôn dẫn tới giải pháp tốt hơn.',
      tip: 'Mở câu bằng "While / Although..." giúp thể hiện góc nhìn đa chiều chuẩn bài luận B2.'
    },
    b2_psychology_mind: {
      formula: 'Cultivating + [phẩm chất] + enables us to overcome + [thử thách].',
      en: 'A growth mindset enables learners to turn mistakes into progress.',
      vi: 'Tư duy cầu tiến giúp người học biến sai lầm thành sự tiến bộ.',
      tip: 'Cụm "turn [khó khăn] into [cơ hội]" rất giàu hình ảnh khi nói về phát triển bản thân.'
    },
    b2_economics_law: {
      formula: 'Fair regulations ensure that + [mệnh đề kết quả].',
      en: 'Fair rules ensure that every citizen is treated equitably.',
      vi: 'Các quy định công bằng đảm bảo mọi công dân đều được đối xử hợp lý.',
      tip: 'Động từ "ensure / guarantee that + S + V" thường dùng trong chủ đề luật pháp và kinh tế.'
    },
    b2_earth_cosmos: {
      formula: 'Without + [yếu tố tự nhiên], life on Earth would not + [V].',
      en: 'Earth’s atmosphere shields living creatures from harmful solar radiation.',
      vi: 'Bầu khí quyển Trái Đất che chở sinh vật sống khỏi bức xạ mặt trời có hại.',
      tip: 'Điều kiện giả định "Without..., ...would..." giúp nhấn mạnh vai trò sống còn của tự nhiên.'
    },
    b2_academic_verbs: {
      formula: 'Researchers + [động từ học thuật] + data in order to + [V].',
      en: 'Scientists collaborate globally in order to solve complex challenges.',
      vi: 'Các nhà khoa học hợp tác toàn cầu nhằm giải quyết những thách thức phức tạp.',
      tip: 'Thay từ đơn giản bằng động từ B2: find out ➔ investigate, work together ➔ collaborate.'
    },
    b2_literature_rhetoric: {
      formula: 'Through vivid metaphors, the author illustrates + [thông điệp].',
      en: 'Every great fable conveys a timeless moral about kindness and courage.',
      vi: 'Mỗi truyện ngụ ngôn hay đều truyền tải bài học vượt thời gian về lòng tốt và sự dũng cảm.',
      tip: 'Dùng "convey / illustrate / portray" khi phân tích ý nghĩa tác phẩm văn học.'
    },
    b2_global_leadership: {
      formula: 'Effective leaders empower others to + [V] + rather than...',
      en: 'True leaders listen with empathy and inspire their team to shine.',
      vi: 'Nhà lãnh đạo thực thụ lắng nghe bằng sự thấu cảm và truyền cảm hứng để đồng đội tỏa sáng.',
      tip: '"Empower someone to V" (trao quyền/nâng đỡ ai làm gì) là cụm từ cốt lõi của kỹ năng lãnh đạo.'
    }
  };

  window.getTopicSentencePattern = function (topicId) {
    return TOPIC_SENTENCE_PATTERNS[topicId] || TOPIC_SENTENCE_PATTERNS.animals;
  };

  /* ==========================================================================
     2. WRITING STUDIO STATE & HELPERS
     ========================================================================== */
  const wState = {
    initialized: false,
    topicId: 'age',        // 'age' | specific topic.id
    mode: 'scramble',      // 'wordtrace' | 'scramble' | 'dictation'
    roundIndex: 0,
    queue: [],
    // Mode 1: Word Tracing state
    wtLetters: [],         // ['c','a','t']
    wtCharIdx: 0,
    wtStrokeIdx: 0,
    wtPointIdx: 0,
    wtCompletedStrokes: [],
    wtPointerDown: false,
    wtPointerId: null,
    wtDone: false,
    // Mode 2: Sentence Scramble state
    scTargetTokens: [],
    scBankTiles: [],       // [{ id, word, used, isDistractor }]
    scPlaced: [],
    scPunctuation: '.',
    scSolved: false,
    // Mode 3: Audio Dictation state
    dcTargetWord: '',
    dcLetters: [],
    dcBank: [],
    dcTyped: '',
    dcSolved: false
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getAgeMatchedTopics() {
    if (typeof TOPICS_DATA === 'undefined') return [];
    const isLittle = typeof window.isLittleKidsMode === 'function' && window.isLittleKidsMode();
    if (isLittle) return TOPICS_DATA.filter(t => t.level === 'Pre-A1');
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    const levels = (ag && Array.isArray(ag.levels) && ag.levels.length) ? ag.levels : ['Pre-A1', 'A1'];
    const matched = TOPICS_DATA.filter(t => levels.includes(t.level));
    return matched.length ? matched : TOPICS_DATA.filter(t => t.level === 'Pre-A1');
  }

  function getActiveWritingCards() {
    if (typeof TOPICS_DATA === 'undefined') return [];
    if (wState.topicId && wState.topicId !== 'age') {
      const t = TOPICS_DATA.find(x => x.id === wState.topicId);
      if (t) return t.cards.map(c => ({ ...c, topicId: t.id, topicTitleVi: t.titleVi, level: t.level }));
    }
    return getAgeMatchedTopics().flatMap(t =>
      t.cards.map(c => ({ ...c, topicId: t.id, topicTitleVi: t.titleVi, level: t.level }))
    );
  }

  function recordWritingDone(card) {
    if (typeof state === 'undefined') return;
    if (!(state.writingCompleted instanceof Set)) {
      state.writingCompleted = new Set(Array.isArray(state.writingCompleted) ? state.writingCompleted : []);
    }
    const topicKey = card && card.topicId ? `topic:${ card.topicId }` : `mode:${ wState.mode }`;
    state.writingCompleted.add(topicKey);
    if (card && card.id) state.writingCompleted.add(`card:${ card.id }`);
    state.stars = (state.stars || 0) + 2;
    if (typeof saveProgress === 'function') saveProgress();
    if (typeof updateHeaderAndMissionUI === 'function') updateHeaderAndMissionUI();
    if (typeof window.refreshJourneyUI === 'function') window.refreshJourneyUI();
  }

  function populateWritingTopicSelect() {
    const sel = $('writing-topic-select');
    if (!sel || typeof TOPICS_DATA === 'undefined') return;
    const isLittle = typeof window.isLittleKidsMode === 'function' && window.isLittleKidsMode();
    const ageTopics = getAgeMatchedTopics();
    const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
    const ageLabel = isLittle
      ? '🐣 Từ vựng Bé Nhỏ (Pre-A1)'
      : `${ ag ? (ag.icon || '🌱') : '🌱' } Hợp tuổi bé (${ ag ? ag.levels.join('–') : 'Pre-A1–A1' })`;

    const opts = [`<option value="age">${ ageLabel }</option>`];
    const visibleTopics = isLittle ? ageTopics : TOPICS_DATA;
    visibleTopics.forEach(t => {
      opts.push(`<option value="${ t.id }">[${ t.level }] ${ t.icon } ${ escapeHtml(t.titleVi) }</option>`);
    });
    sel.innerHTML = opts.join('');
    if (!visibleTopics.some(t => t.id === wState.topicId)) {
      wState.topicId = 'age';
    }
    sel.value = wState.topicId;
  }

  function renderWritingPatternBanner() {
    const box = $('writing-pattern-banner');
    if (!box || typeof TOPICS_DATA === 'undefined') return;
    let topic = null;
    if (wState.topicId && wState.topicId !== 'age') {
      topic = TOPICS_DATA.find(t => t.id === wState.topicId);
    } else {
      const ageTopics = getAgeMatchedTopics();
      topic = ageTopics[0] || TOPICS_DATA[0];
    }
    if (!topic) return;
    const pat = window.getTopicSentencePattern(topic.id);
    box.innerHTML = `
      <div class="wpb-left">
        <span class="wpb-kicker">💬 Mẫu câu &amp; Ngữ pháp trọng tâm (${ topic.icon } ${ escapeHtml(topic.titleVi) } • ${ topic.level })</span>
        <strong class="wpb-formula">${ escapeHtml(pat.formula) }</strong>
        <div class="wpb-example">“${ escapeHtml(pat.en) }” — <em>${ escapeHtml(pat.vi) }</em></div>
        <span class="wpb-tip">💡 ${ escapeHtml(pat.tip) }</span>
      </div>
      <button type="button" class="btn-speak-primary wpb-speak-btn" id="btn-wpb-speak">🔊 Nghe mẫu câu</button>
    `;
    $('btn-wpb-speak')?.addEventListener('click', () => {
      if (typeof window.speakEnglish === 'function') window.speakEnglish(pat.en, 0.9);
    });
  }

  /* ==========================================================================
     3. BUILD ROUND QUEUE & DISPATCH BY MODE
     ========================================================================== */
  function escapeRegex(s) {
    return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function evaluateFreeWriteOffline(text, targetWords = [], level = 'A2') {
    const raw = String(text || '').trim();
    const minWords = (level === 'B1' || level === 'B2') ? 5 : 4;
    if (!raw) {
      return {
        passed: false,
        score: 0,
        wordCount: 0,
        minWords,
        matchedTargets: [],
        hasCapital: false,
        hasPunctuation: false,
        headlineVi: 'Bé hãy viết một câu tiếng Anh vào ô bên trên trước nhé!',
        tips: [`Thử dùng ít nhất 1 từ gợi ý và viết tối thiểu ${ minWords } từ.`]
      };
    }

    const words = raw.match(/[a-zA-Z]+(?:'[a-zA-Z]+)?/g) || [];
    const wordCount = words.length;
    const lowerRaw = raw.toLowerCase();

    const matchedTargets = [];
    (targetWords || []).forEach(tw => {
      const cleanTw = String(tw || '').trim().toLowerCase();
      if (!cleanTw) return;
      if (cleanTw.includes(' ')) {
        if (lowerRaw.includes(cleanTw)) matchedTargets.push(tw);
      } else {
        const re = new RegExp(`\\b${ escapeRegex(cleanTw) }(?:s|es|ed|ing|d)?\\b`, 'i');
        if (re.test(raw)) matchedTargets.push(tw);
      }
    });

    const hasCapital = /^[A-Z]/.test(raw);
    const hasPunctuation = /[.!?]$/.test(raw);
    const longEnough = wordCount >= minWords;
    const usedTarget = matchedTargets.length >= 1;

    let score = 0;
    if (longEnough) score += 40;
    else score += Math.round((wordCount / minWords) * 30);
    if (usedTarget) score += 40;
    if (hasCapital) score += 10;
    if (hasPunctuation) score += 10;

    const tips = [];
    if (!longEnough) tips.push(`Câu hơi ngắn (${ wordCount }/${ minWords } từ). Bé thêm ý nhé!`);
    if (!usedTarget) tips.push('Bé chưa dùng từ vựng gợi ý nào ở trên — chạm vào chip từ để chèn nhanh nhé.');
    if (!hasCapital) tips.push('Nhớ viết HOA chữ cái đầu câu nhé!');
    if (!hasPunctuation) tips.push('Nhớ đặt dấu chấm (.), dấu chấm than (!) hoặc dấu hỏi (?) ở cuối câu nhé!');

    const passed = longEnough && usedTarget;
    let headlineVi = '';
    if (passed && score === 100) {
      headlineVi = '🏆 Tuyệt vời! Câu đầy đủ, đúng chuẩn viết hoa & dấu câu!';
    } else if (passed) {
      headlineVi = '🎉 Giỏi lắm! Bé đã đặt câu có từ vựng mục tiêu!';
    } else {
      headlineVi = '💡 Cố thêm chút nữa là đạt chuẩn rồi!';
    }

    return {
      passed,
      score,
      wordCount,
      minWords,
      matchedTargets,
      hasCapital,
      hasPunctuation,
      headlineVi,
      tips
    };
  }
  window.evaluateFreeWriteOffline = evaluateFreeWriteOffline;

  function buildFreeWriteQueue() {
    if (typeof TOPICS_DATA === 'undefined') return [];
    let topicPool = [];
    if (wState.topicId && wState.topicId !== 'age') {
      const t = TOPICS_DATA.find(x => x.id === wState.topicId);
      if (t) topicPool = [t];
    } else {
      const ageMatched = getAgeMatchedTopics();
      const advanced = ageMatched.filter(t => ['A2', 'B1', 'B2'].includes(t.level));
      topicPool = advanced.length ? advanced : ageMatched;
    }
    if (!topicPool.length) topicPool = TOPICS_DATA;

    const rounds = [];
    for (let i = 0; i < 5; i++) {
      const t = topicPool[i % topicPool.length];
      const pat = window.getTopicSentencePattern(t.id);
      const picks = shuffle(t.cards).slice(0, 3).map(c => ({
        ...c,
        topicId: t.id,
        topicTitleVi: t.titleVi,
        level: t.level
      }));
      rounds.push({
        isFreeWrite: true,
        topicId: t.id,
        topicTitleVi: t.titleVi,
        topicIcon: t.icon || '📝',
        level: t.level,
        pattern: pat,
        targetCards: picks
      });
    }
    return rounds;
  }

  function startWritingMode(mode = null) {
    if (mode) wState.mode = mode;

    document.querySelectorAll('#writing-mode-tabs [data-wmode]').forEach(btn => {
      const active = btn.dataset.wmode === wState.mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    renderWritingPatternBanner();

    if (wState.mode === 'freewrite') {
      wState.queue = buildFreeWriteQueue();
      wState.roundIndex = 0;
      setupCurrentWritingRound();
      return;
    }

    const pool = getActiveWritingCards();
    if (wState.mode === 'wordtrace') {
      let shortWords = pool.filter(c => /^[a-zA-Z]{3,6}$/.test(c.en.trim()));
      if (shortWords.length < 4 && typeof TOPICS_DATA !== 'undefined') {
        shortWords = TOPICS_DATA
          .filter(t => t.level === 'Pre-A1' || t.level === 'A1')
          .flatMap(t => t.cards.map(c => ({ ...c, topicId: t.id, level: t.level })))
          .filter(c => /^[a-zA-Z]{3,5}$/.test(c.en.trim()));
      }
      wState.queue = shuffle(shortWords).slice(0, 5);
    } else if (wState.mode === 'scramble') {
      const sentCards = pool.filter(c => c.exampleEn && c.exampleEn.trim().split(/\s+/).length >= 4);
      wState.queue = shuffle(sentCards.length ? sentCards : pool).slice(0, 5);
    } else {
      const dictCards = pool.filter(c => /^[a-zA-Z]{3,11}$/.test(c.en.trim()));
      wState.queue = shuffle(dictCards.length ? dictCards : pool).slice(0, 5);
    }

    wState.roundIndex = 0;
    setupCurrentWritingRound();
  }

  function setupCurrentWritingRound() {
    const card = wState.queue[wState.roundIndex];
    if (!card) {
      renderWritingCompleteScreen();
      return;
    }

    const hudEl = $('writing-progress-pill');
    if (hudEl) {
      hudEl.textContent = `Bài ${ wState.roundIndex + 1 } / ${ wState.queue.length }`;
    }

    if (wState.mode === 'wordtrace') {
      setupWordTraceRound(card);
    } else if (wState.mode === 'scramble') {
      setupScrambleRound(card);
    } else if (wState.mode === 'freewrite') {
      setupFreeWriteRound(card);
    } else {
      setupDictationRound(card);
    }
  }

  /* ==========================================================================
     4. MODE 1 — GUIDED MULTI-LETTER WORD TRACING (Pre-A1 / A1)
     ========================================================================== */
  function setupWordTraceRound(card) {
    const clean = card.en.trim().toLowerCase().replace(/[^a-z]/g, '');
    wState.wtLetters = clean.split('');
    wState.wtCharIdx = 0;
    wState.wtStrokeIdx = 0;
    wState.wtPointIdx = 0;
    wState.wtCompletedStrokes = [];
    wState.wtDone = false;
    wState.wtPointerDown = false;

    const stage = $('writing-stage-box');
    if (!stage) return;

    const artHtml = typeof window.renderCardArtHTML === 'function'
      ? window.renderCardArtHTML(card, 'compact')
      : `<span class="wt-emoji">${ card.emoji || '✨' }</span>`;

    stage.innerHTML = `
      <div class="wt-card-wrap">
        <div class="wt-word-header">
          <div class="wt-art">${ artHtml }</div>
          <div class="wt-meta">
            <div class="wt-slots-preview" id="wt-slots-preview"></div>
            <span class="wt-vi">${ escapeHtml(card.vi) } • <em>${ escapeHtml(card.phonetic || '') }</em></span>
          </div>
          <button type="button" class="btn-speak-primary" id="btn-wt-speak">🔊 Nghe từ</button>
        </div>

        <div class="wt-guide-banner" id="wt-guide-banner">
          👆 Tô chữ cái <strong>1 / ${ wState.wtLetters.length }</strong>: kéo theo mũi tên màu cam nhé!
        </div>

        <div class="wt-canvas-holder">
          <canvas id="wt-word-canvas" width="320" height="320" aria-label="Bảng tập tô chữ cái trong từ"></canvas>
        </div>

        <div class="wt-actions-row">
          <button type="button" class="btn-secondary-pill" id="btn-wt-reset-char">🧹 Tô lại nét này</button>
          <button type="button" class="btn-action-mastered hidden" id="btn-wt-next-word">Từ tiếp theo ➔</button>
        </div>
      </div>
    `;

    $('btn-wt-speak')?.addEventListener('click', () => {
      if (typeof window.speakEnglish === 'function') window.speakEnglish(card.en, 0.88);
    });
    $('btn-wt-reset-char')?.addEventListener('click', () => {
      if (wState.wtDone) return;
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      wState.wtStrokeIdx = 0;
      wState.wtPointIdx = 0;
      wState.wtCompletedStrokes = [];
      drawWordTraceCanvas();
    });
    $('btn-wt-next-word')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      wState.roundIndex += 1;
      setupCurrentWritingRound();
    });

    bindWordTraceCanvas(card);
    updateWordTraceHeader();
    drawWordTraceCanvas();
    if (typeof window.speakEnglish === 'function') {
      setTimeout(() => window.speakEnglish(card.en, 0.88), 160);
    }
  }

  function updateWordTraceHeader() {
    const preview = $('wt-slots-preview');
    if (preview) {
      preview.innerHTML = wState.wtLetters.map((ch, idx) => {
        const cls = wState.wtDone || idx < wState.wtCharIdx
          ? 'is-done'
          : idx === wState.wtCharIdx
            ? 'is-active'
            : '';
        return `<span class="wt-letter-chip ${ cls }">${ ch }</span>`;
      }).join('');
    }
    const banner = $('wt-guide-banner');
    if (banner) {
      if (wState.wtDone) {
        const fullWord = wState.wtLetters.join('');
        banner.className = 'wt-guide-banner is-done';
        banner.innerHTML = `🎉 Giỏi quá! Bé đã viết hoàn chỉnh từ <strong>“${ fullWord }”</strong>! (+2 ⭐)`;
      } else {
        const curCh = wState.wtLetters[wState.wtCharIdx];
        banner.className = 'wt-guide-banner';
        banner.innerHTML = `✏️ Chữ <strong>${ wState.wtCharIdx + 1 } / ${ wState.wtLetters.length }</strong>: Tô chữ <strong>“${ curCh }”</strong> theo số &amp; mũi tên ➤`;
      }
    }
  }

  function getActiveWordCharStrokes() {
    const ch = wState.wtLetters[wState.wtCharIdx] || 'a';
    if (typeof window.getTracingPathsForChar === 'function') {
      return window.getTracingPathsForChar(ch) || [];
    }
    return [];
  }

  function drawWordTraceCanvas() {
    const canvas = $('wt-word-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const size = Math.max(220, Math.round(Math.min(rect.width || 300, rect.height || 300)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (canvas.width !== Math.round(size * dpr) || canvas.height !== Math.round(size * dpr)) {
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Primary handwriting paper lines
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, size, size);
    const drawRule = (yPct, color, dash = false) => {
      const y = (yPct / 100) * size;
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      if (dash) ctx.setLineDash([7, 6]);
      ctx.moveTo(size * 0.06, y);
      ctx.lineTo(size * 0.94, y);
      ctx.stroke();
      ctx.restore();
    };
    drawRule(18, '#93C5FD', false);
    drawRule(46, '#CBD5E1', true);
    drawRule(76, '#86EFAC', false);
    drawRule(92, '#E2E8F0', true);

    const strokes = getActiveWordCharStrokes();
    const trackW = Math.max(24, size * 0.095);
    const inkW = Math.max(19, size * 0.075);
    const toP = pt => [(pt[0] / 100) * size, (pt[1] / 100) * size];

    // Guide tracks
    strokes.forEach((st, idx) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const active = !wState.wtDone && idx === wState.wtStrokeIdx;
      if (st.isDot) {
        const [dx, dy] = toP(st.points[0]);
        ctx.beginPath();
        ctx.arc(dx, dy, trackW * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#FEF3C7' : '#F1F5F9';
        ctx.fill();
      } else {
        ctx.strokeStyle = active ? '#FEF3C7' : '#F1F5F9';
        ctx.lineWidth = trackW;
        ctx.beginPath();
        st.points.forEach((pt, i) => {
          const [x, y] = toP(pt);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();

        ctx.strokeStyle = active ? '#F59E0B' : '#CBD5E1';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Completed & active ink
    strokes.forEach((st, idx) => {
      const done = wState.wtDone || wState.wtCompletedStrokes.includes(idx);
      const cur = !wState.wtDone && idx === wState.wtStrokeIdx && wState.wtPointIdx > 0;
      if (!done && !cur) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#FF7A00';
      ctx.fillStyle = '#FF7A00';
      ctx.lineWidth = inkW;
      if (st.isDot) {
        const [dx, dy] = toP(st.points[0]);
        ctx.beginPath();
        ctx.arc(dx, dy, inkW * 0.48, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const lim = done ? st.points.length - 1 : wState.wtPointIdx;
        ctx.beginPath();
        for (let i = 0; i <= lim; i += 1) {
          const [x, y] = toP(st.points[i]);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    });

    // Active stroke arrow & start number badge
    if (!wState.wtDone && strokes[wState.wtStrokeIdx]) {
      const st = strokes[wState.wtStrokeIdx];
      if (!st.isDot && st.points.length > 4) {
        const mid = Math.min(st.points.length - 2, Math.max(wState.wtPointIdx + 4, Math.floor(st.points.length / 2)));
        const p0 = st.points[Math.max(0, mid - 1)];
        const p1 = st.points[Math.min(st.points.length - 1, mid + 1)];
        const [ax, ay] = toP(st.points[mid]);
        const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        ctx.fillStyle = '#FF7A00';
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(-7, -6.5);
        ctx.lineTo(-7, 6.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      const tipPt = st.isDot ? st.points[0] : st.points[Math.min(wState.wtPointIdx, st.points.length - 1)];
      const [bx, by] = toP(tipPt);
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#FF7A00';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 13px "Baloo 2", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(wState.wtStrokeIdx + 1), bx, by + 1);
      ctx.restore();
    }
  }

  function bindWordTraceCanvas(card) {
    const canvas = $('wt-word-canvas');
    if (!canvas) return;

    const toLog = (e) => {
      const rect = canvas.getBoundingClientRect();
      return [((e.clientX - rect.left) / rect.width) * 100, ((e.clientY - rect.top) / rect.height) * 100];
    };

    const advanceAt = (lx, ly) => {
      if (wState.wtDone) return;
      const strokes = getActiveWordCharStrokes();
      const st = strokes[wState.wtStrokeIdx];
      if (!st) return;
      const HIT = 17.5;

      if (st.isDot) {
        const [dx, dy] = st.points[0];
        if (Math.hypot(lx - dx, ly - dy) <= HIT + 4) finishWtStroke(card, strokes);
        return;
      }

      const pts = st.points;
      const endSearch = Math.min(pts.length - 1, wState.wtPointIdx + 15);
      let best = -1;
      let bestD = HIT;
      for (let i = wState.wtPointIdx; i <= endSearch; i += 1) {
        const d = Math.hypot(lx - pts[i][0], ly - pts[i][1]);
        if (d <= bestD) { bestD = d; best = i; }
      }
      if (best >= wState.wtPointIdx) {
        wState.wtPointIdx = best;
        if (wState.wtPointIdx >= pts.length - 3) {
          wState.wtPointIdx = pts.length - 1;
          finishWtStroke(card, strokes);
          return;
        }
        drawWordTraceCanvas();
      }
    };

    const finishWtStroke = (curCard, strokes) => {
      wState.wtCompletedStrokes.push(wState.wtStrokeIdx);
      wState.wtPointerDown = false;
      if (wState.wtStrokeIdx < strokes.length - 1) {
        wState.wtStrokeIdx += 1;
        wState.wtPointIdx = 0;
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        drawWordTraceCanvas();
      } else {
        // Finished this letter!
        const finishedCh = wState.wtLetters[wState.wtCharIdx];
        if (wState.wtCharIdx < wState.wtLetters.length - 1) {
          if (typeof playSoundEffect === 'function') playSoundEffect('correct');
          if (typeof window.speakEnglish === 'function') {
            window.speakEnglish(finishedCh, 0.9, { instant: true });
          }
          wState.wtCharIdx += 1;
          wState.wtStrokeIdx = 0;
          wState.wtPointIdx = 0;
          wState.wtCompletedStrokes = [];
          updateWordTraceHeader();
          drawWordTraceCanvas();
        } else {
          // Whole word traced!
          wState.wtDone = true;
          recordWritingDone(curCard);
          if (typeof playSoundEffect === 'function') playSoundEffect('star');
          if (typeof launchConfettiBurst === 'function') launchConfettiBurst();
          updateWordTraceHeader();
          drawWordTraceCanvas();
          $('btn-wt-next-word')?.classList.remove('hidden');
          if (typeof window.speakEnglish === 'function') {
            setTimeout(() => window.speakEnglish(`${ curCard.en }!`, 0.9), 180);
          }
        }
      }
    };

    canvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      wState.wtPointerDown = true;
      wState.wtPointerId = e.pointerId;
      const [lx, ly] = toLog(e);
      advanceAt(lx, ly);
    }, { passive: false });

    canvas.addEventListener('pointermove', e => {
      if (!wState.wtPointerDown || (wState.wtPointerId !== null && e.pointerId !== wState.wtPointerId)) return;
      e.preventDefault();
      const [lx, ly] = toLog(e);
      advanceAt(lx, ly);
    }, { passive: false });

    const up = () => { wState.wtPointerDown = false; wState.wtPointerId = null; };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
  }

  /* ==========================================================================
     5. MODE 2 — SENTENCE SCRAMBLE ("🧩 Sắp Xếp Từ Thành Câu Đúng")
     ========================================================================== */
  function tokenizeSentenceForScramble(rawSentence) {
    const trimmed = String(rawSentence || '').trim();
    const endMatch = trimmed.match(/([.!?]+)$/);
    const punct = endMatch ? endMatch[1] : '.';
    const body = trimmed.replace(/[.!?]+$/, '').trim();
    const tokens = body.split(/\s+/).filter(Boolean);
    return { tokens, punct };
  }

  function setupScrambleRound(card) {
    const rawEn = card.exampleEn || `This is ${ card.en }.`;
    const { tokens, punct } = tokenizeSentenceForScramble(rawEn);
    wState.scTargetTokens = tokens;
    wState.scPunctuation = punct;
    wState.scPlaced = [];
    wState.scSolved = false;

    const tiles = tokens.map((w, idx) => ({ id: `t_${ idx }`, word: w, used: false }));
    // Ensure scrambled order differs from target order when length >= 2
    let bank = shuffle(tiles);
    if (tokens.length >= 2 && bank.every((t, i) => t.word === tokens[i])) {
      [bank[0], bank[1]] = [bank[1], bank[0]];
    }
    wState.scBankTiles = bank;

    renderScrambleUI(card);
    if (typeof window.speakEnglish === 'function') {
      setTimeout(() => window.speakEnglish(rawEn, 0.9), 180);
    }
  }

  function renderScrambleUI(card) {
    const stage = $('writing-stage-box');
    if (!stage) return;

    const artHtml = typeof window.renderCardArtHTML === 'function'
      ? window.renderCardArtHTML(card, 'compact')
      : `<span class="wt-emoji">${ card.emoji || '✨' }</span>`;

    stage.innerHTML = `
      <div class="sc-card-wrap">
        <div class="sc-prompt-row">
          <div class="wt-art">${ artHtml }</div>
          <div class="sc-cue-copy">
            <span class="sc-kicker">🧩 Sắp xếp các thẻ từ thành câu tiếng Anh đúng ngữ pháp:</span>
            <strong class="sc-vi-meaning">🇻🇳 Nghĩa câu: “${ escapeHtml(card.exampleVi || card.vi) }”</strong>
          </div>
          <button type="button" class="btn-speak-primary" id="btn-sc-listen">🔊 Nghe câu</button>
        </div>

        <div class="sc-answer-lines ${ wState.scSolved ? 'is-solved' : '' }" id="sc-answer-lines" aria-label="Dòng xếp câu của bé">
          ${ wState.scPlaced.length === 0
            ? '<span class="sc-placeholder">👆 Chạm từng từ bên dưới để xếp thành câu hoàn chỉnh...</span>'
            : wState.scPlaced.map((tile, idx) => `
                <button type="button" class="sc-word-pill is-placed" data-placed-idx="${ idx }">${ escapeHtml(tile.word) }</button>
              `).join('') + `<span class="sc-punct">${ escapeHtml(wState.scPunctuation) }</span>`
          }
        </div>

        <div class="sc-word-bank" id="sc-word-bank" aria-label="Ngân hàng từ xáo trộn">
          ${ wState.scBankTiles.map((tile, idx) => `
            <button type="button" class="sc-word-pill ${ tile.used ? 'is-used' : '' }" data-bank-idx="${ idx }" ${ tile.used ? 'disabled' : '' }>
              ${ escapeHtml(tile.word) }
            </button>
          `).join('') }
        </div>

        <div class="sc-feedback hidden" id="sc-feedback"></div>

        <div class="sc-tools-row">
          <button type="button" class="btn-secondary-pill" id="btn-sc-hint" ${ wState.scSolved ? 'disabled' : '' }>💡 Gợi ý từ tiếp</button>
          <button type="button" class="btn-secondary-pill" id="btn-sc-clear" ${ wState.scSolved ? 'disabled' : '' }>🔄 Xếp lại</button>
          ${ wState.scSolved
            ? '<button type="button" class="btn-action-mastered" id="btn-sc-next">Câu tiếp theo ➔</button>'
            : '' }
        </div>
      </div>
    `;

    $('btn-sc-listen')?.addEventListener('click', () => {
      if (typeof window.speakEnglish === 'function') {
        window.speakEnglish(card.exampleEn || wState.scTargetTokens.join(' '), 0.88);
      }
    });

    stage.querySelectorAll('[data-bank-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (wState.scSolved) return;
        const tile = wState.scBankTiles[Number(btn.dataset.bankIdx)];
        if (!tile || tile.used) return;
        tile.used = true;
        wState.scPlaced.push(tile);
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        if (typeof window.speakEnglish === 'function') {
          window.speakEnglish(tile.word, 0.94, { instant: true });
        }
        checkScrambleProgress(card);
      });
    });

    stage.querySelectorAll('[data-placed-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (wState.scSolved) return;
        const idx = Number(btn.dataset.placedIdx);
        const [removed] = wState.scPlaced.splice(idx, 1);
        if (removed) removed.used = false;
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        renderScrambleUI(card);
      });
    });

    $('btn-sc-clear')?.addEventListener('click', () => {
      if (wState.scSolved) return;
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      wState.scPlaced = [];
      wState.scBankTiles.forEach(t => { t.used = false; });
      renderScrambleUI(card);
    });

    $('btn-sc-hint')?.addEventListener('click', () => {
      if (wState.scSolved) return;
      // Remove any wrong trailing words first
      let matchLen = 0;
      while (
        matchLen < wState.scPlaced.length &&
        wState.scPlaced[matchLen].word.toLowerCase() === wState.scTargetTokens[matchLen].toLowerCase()
      ) {
        matchLen += 1;
      }
      while (wState.scPlaced.length > matchLen) {
        const popped = wState.scPlaced.pop();
        if (popped) popped.used = false;
      }
      const nextWord = wState.scTargetTokens[matchLen];
      const nextTile = wState.scBankTiles.find(t => !t.used && t.word.toLowerCase() === nextWord.toLowerCase());
      if (nextTile) {
        nextTile.used = true;
        wState.scPlaced.push(nextTile);
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        checkScrambleProgress(card);
      }
    });

    $('btn-sc-next')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      wState.roundIndex += 1;
      setupCurrentWritingRound();
    });
  }

  function checkScrambleProgress(card) {
    if (wState.scPlaced.length < wState.scTargetTokens.length) {
      renderScrambleUI(card);
      return;
    }

    const built = wState.scPlaced.map(t => t.word).join(' ');
    const target = wState.scTargetTokens.join(' ');
    if (built.toLowerCase() === target.toLowerCase()) {
      wState.scSolved = true;
      recordWritingDone(card);
      if (typeof playSoundEffect === 'function') playSoundEffect('star');
      if (typeof launchConfettiBurst === 'function') launchConfettiBurst();
      renderScrambleUI(card);
      const fb = $('sc-feedback');
      if (fb) {
        fb.className = 'sc-feedback is-correct';
        fb.textContent = `🎉 Tuyệt vời! Câu ngữ pháp hoàn chỉnh: “${ target }${ wState.scPunctuation }” (+2 ⭐)`;
      }
      if (typeof window.speakEnglish === 'function') {
        setTimeout(() => window.speakEnglish(`${ target }${ wState.scPunctuation }`, 0.92), 180);
      }
    } else {
      if (card && card.id && typeof window.flagWordForSrs === 'function') {
        window.flagWordForSrs(card.id, { dueNow: true, isMistake: true });
      }
      if (typeof playSoundEffect === 'function') playSoundEffect('wrong');
      renderScrambleUI(card);
      const fb = $('sc-feedback');
      if (fb) {
        fb.className = 'sc-feedback is-wrong';
        fb.textContent = '💡 Thứ tự từ chưa đúng lắm — chạm vào từ để đổi chỗ hoặc bấm "Gợi ý từ tiếp" nhé!';
        const why = window.WhyWrong;
        if (why) {
          const words = wState.scPlaced.map(t => t.word);
          const at = why.firstDifference(words.map(w => w.toLowerCase()), wState.scTargetTokens.map(w => w.toLowerCase()));
          fb.innerHTML = `💡 Từ thứ ${ at + 1 } đang là <b>${ why.esc(words[at]) }</b>, đúng phải là <b>${ why.esc(wState.scTargetTokens[at]) }</b>:<br /><b>${ why.markAt(wState.scTargetTokens.slice(0, at + 1), at, ' ') } …</b><br />Chạm vào từ để đổi chỗ nhé!`;
        }
      }
    }
  }

  /* ==========================================================================
     6. MODE 3 — AUDIO DICTATION ("🎧✍️ Nghe & Viết Chính Tả")
     ========================================================================== */
  function setupDictationRound(card) {
    const clean = card.en.trim();
    wState.dcTargetWord = clean;
    const upperChars = clean.toUpperCase().replace(/[^A-Z]/g, '').split('');
    wState.dcLetters = upperChars;
    const extras = shuffle('AEIOUBCDFGHJKLMNPRSTW'.split('').filter(c => !upperChars.includes(c))).slice(0, 2);
    wState.dcBank = shuffle([...upperChars, ...extras]).map((ch, i) => ({ id: i, ch, used: false }));
    wState.dcTyped = '';
    wState.dcSolved = false;

    renderDictationUI(card);
    if (typeof window.speakEnglish === 'function') {
      setTimeout(() => window.speakEnglish(`${ card.en }. ${ card.exampleEn || '' }`, 0.88), 180);
    }
  }

  function renderDictationUI(card) {
    const stage = $('writing-stage-box');
    if (!stage) return;

    const artHtml = typeof window.renderCardArtHTML === 'function'
      ? window.renderCardArtHTML(card, 'compact')
      : `<span class="wt-emoji">${ card.emoji || '✨' }</span>`;

    const maskedSentence = (card.exampleEn || '')
      .replace(new RegExp(`\\b${ card.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }\\b`, 'i'), '_______');

    stage.innerHTML = `
      <div class="dc-card-wrap">
        <div class="sc-prompt-row">
          <div class="wt-art">${ artHtml }</div>
          <div class="sc-cue-copy">
            <span class="sc-kicker">🎧✍️ Nghe phát âm và viết chính tả từ tiếng Anh (${ wState.dcLetters.length } chữ cái):</span>
            <strong class="sc-vi-meaning">🇻🇳 Nghĩa: ${ escapeHtml(card.vi) }</strong>
            ${ maskedSentence ? `<span class="dc-context">💬 Ngữ cảnh: “${ escapeHtml(maskedSentence) }”</span>` : '' }
          </div>
          <div class="dc-audio-col">
            <button type="button" class="btn-speak-primary" id="btn-dc-speak">🔊 Nghe chuẩn</button>
            <button type="button" class="btn-speak-slow" id="btn-dc-slow">🐢 Nghe chậm</button>
          </div>
        </div>

        <div class="dc-slots-row ${ wState.dcSolved ? 'is-solved' : '' }">
          ${ wState.dcLetters.map((_, idx) => {
            const ch = wState.dcTyped[idx] || '';
            return `<span class="dc-char-box ${ ch ? 'filled' : '' }">${ escapeHtml(ch || '_') }</span>`;
          }).join('') }
        </div>

        <form class="dc-type-row" id="dc-type-form">
          <input type="text" id="dc-keyboard-input" class="dc-keyboard-input"
            maxlength="${ wState.dcLetters.length }"
            value="${ escapeHtml(wState.dcTyped) }"
            placeholder="Gõ bàn phím hoặc chạm chữ cái bên dưới..."
            autocomplete="off" autocapitalize="characters" spellcheck="false"
            ${ wState.dcSolved ? 'disabled' : '' } />
          <button type="submit" class="btn-action-mastered" ${ wState.dcSolved ? 'disabled' : '' }>✅ Kiểm tra</button>
        </form>

        <div class="sc-word-bank" id="dc-letter-bank">
          ${ wState.dcBank.map((tile, idx) => `
            <button type="button" class="wb-letter-tile ${ 'AEIOU'.includes(tile.ch) ? 'is-vowel' : 'is-consonant' } ${ tile.used ? 'used' : '' }"
              data-dc-idx="${ idx }" ${ tile.used || wState.dcSolved ? 'disabled' : '' }>
              ${ tile.ch }
            </button>
          `).join('') }
        </div>

        <div class="sc-feedback hidden" id="dc-feedback"></div>

        <div class="sc-tools-row">
          <button type="button" class="btn-secondary-pill" id="btn-dc-hint" ${ wState.dcSolved ? 'disabled' : '' }>💡 Gợi ý 1 chữ</button>
          <button type="button" class="btn-secondary-pill" id="btn-dc-clear" ${ wState.dcSolved ? 'disabled' : '' }>🔄 Xóa viết lại</button>
          ${ wState.dcSolved
            ? '<button type="button" class="btn-action-mastered" id="btn-dc-next">Từ tiếp theo ➔</button>'
            : '' }
        </div>
      </div>
    `;

    $('btn-dc-speak')?.addEventListener('click', () => {
      if (typeof window.speakEnglish === 'function') window.speakEnglish(card.en, 0.9);
    });
    $('btn-dc-slow')?.addEventListener('click', () => {
      if (typeof window.speakEnglish === 'function') window.speakEnglish(card.en, 0.6);
    });

    const syncBankFromString = (str) => {
      const cleanUp = str.toUpperCase().replace(/[^A-Z]/g, '').slice(0, wState.dcLetters.length);
      wState.dcTyped = cleanUp;
      wState.dcBank.forEach(t => { t.used = false; });
      for (const ch of cleanUp) {
        const match = wState.dcBank.find(t => !t.used && t.ch === ch);
        if (match) match.used = true;
      }
    };

    const inp = $('dc-keyboard-input');
    inp?.addEventListener('input', () => {
      if (wState.dcSolved) return;
      syncBankFromString(inp.value);
      // Update slot boxes live without losing input focus
      stage.querySelectorAll('.dc-char-box').forEach((box, idx) => {
        const ch = wState.dcTyped[idx] || '';
        box.textContent = ch || '_';
        box.classList.toggle('filled', Boolean(ch));
      });
      stage.querySelectorAll('[data-dc-idx]').forEach(btn => {
        const tile = wState.dcBank[Number(btn.dataset.dcIdx)];
        btn.disabled = Boolean(tile?.used);
        btn.classList.toggle('used', Boolean(tile?.used));
      });
      if (wState.dcTyped.length === wState.dcLetters.length) {
        evaluateDictation(card);
      }
    });

    $('dc-type-form')?.addEventListener('submit', e => {
      e.preventDefault();
      if (!wState.dcSolved) evaluateDictation(card);
    });

    stage.querySelectorAll('[data-dc-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (wState.dcSolved || wState.dcTyped.length >= wState.dcLetters.length) return;
        const tile = wState.dcBank[Number(btn.dataset.dcIdx)];
        if (!tile || tile.used) return;
        tile.used = true;
        wState.dcTyped += tile.ch;
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        if (wState.dcTyped.length === wState.dcLetters.length) {
          evaluateDictation(card);
        } else {
          renderDictationUI(card);
        }
      });
    });

    $('btn-dc-clear')?.addEventListener('click', () => {
      if (wState.dcSolved) return;
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      syncBankFromString('');
      renderDictationUI(card);
    });

    $('btn-dc-hint')?.addEventListener('click', () => {
      if (wState.dcSolved) return;
      const targetStr = wState.dcLetters.join('');
      let okLen = 0;
      while (okLen < wState.dcTyped.length && wState.dcTyped[okLen] === targetStr[okLen]) {
        okLen += 1;
      }
      const nextStr = targetStr.slice(0, okLen + 1);
      syncBankFromString(nextStr);
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (wState.dcTyped.length === wState.dcLetters.length) {
        evaluateDictation(card);
      } else {
        renderDictationUI(card);
      }
    });

    $('btn-dc-next')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      wState.roundIndex += 1;
      setupCurrentWritingRound();
    });
  }

  function evaluateDictation(card) {
    const targetStr = wState.dcLetters.join('');
    if (wState.dcTyped === targetStr) {
      wState.dcSolved = true;
      recordWritingDone(card);
      if (typeof playSoundEffect === 'function') playSoundEffect('star');
      if (typeof launchConfettiBurst === 'function') launchConfettiBurst();
      renderDictationUI(card);
      const fb = $('dc-feedback');
      if (fb) {
        fb.className = 'sc-feedback is-correct';
        fb.textContent = `🎉 Chính xác 100%! “${ card.en }” (${ card.vi }) — +2 ⭐`;
      }
      if (typeof window.speakEnglish === 'function') {
        setTimeout(() => window.speakEnglish(`${ card.en }! ${ card.exampleEn || '' }`, 0.9), 180);
      }
    } else {
      if (card && card.id && typeof window.flagWordForSrs === 'function') {
        window.flagWordForSrs(card.id, { dueNow: true, isMistake: true });
      }
      if (typeof playSoundEffect === 'function') playSoundEffect('wrong');
      renderDictationUI(card);
      const fb = $('dc-feedback');
      if (fb) {
        fb.className = 'sc-feedback is-wrong';
        fb.textContent = '💡 Chưa khớp chính tả rồi — nghe chậm lại (🐢) hoặc bấm "Gợi ý 1 chữ" nhé!';
        const why = window.WhyWrong;
        if (why) {
          const at = why.firstDifference(wState.dcTyped.split(''), wState.dcLetters);
          const typed = wState.dcTyped[at];
          const wanted = wState.dcLetters[at];
          const what = !wanted ? `Từ này chỉ có ${ wState.dcLetters.length } chữ cái, bé viết thừa rồi.`
            : typed ? `Chữ thứ ${ at + 1 } đang là <b>${ why.esc(typed) }</b>, đúng phải là <b>${ wanted }</b>.`
              : `Còn thiếu chữ thứ ${ at + 1 }: <b>${ wanted }</b>.`;
          fb.innerHTML = `💡 ${ what }<br /><b>${ why.markAt(wState.dcLetters.slice(0, at + 1), at) }${ at + 1 < wState.dcLetters.length ? '…' : '' }</b><br />Nghe chậm lại (🐢) rồi sửa nhé!`;
        }
      }
    }
  }

  /* ==========================================================================
     6B. MODE 4 — FREE WRITING (A2–B2) WITH OFFLINE CHECK + OPTIONAL GEMINI AI
     ========================================================================== */
  const FW_GEMINI_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash',
    'gemini-3.8-flash',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash'
  ];

  async function requestFreeWriteGeminiFeedback(sentence, targetWords, level, apiKey) {
    const prompt = [
      `Bạn là sư tử Leo, gia sư tiếng Anh thân thiện cho học sinh Việt Nam (trình độ ${ level }).`,
      `Học sinh vừa tự đặt câu: "${ sentence }"`,
      `Từ vựng gợi ý: ${ targetWords.join(', ') }.`,
      'Hãy trả lời ngắn gọn (tối đa 4 dòng) bằng tiếng Việt dễ thương, khích lệ:',
      '1) Nhận xét ngữ pháp & chính tả ngắn gọn.',
      '2) 1 phiên bản câu tự nhiên hơn bằng tiếng Anh (nếu câu đã đúng, khen ngợi và gợi ý cách mở rộng hay hơn).',
      'Không dùng markdown phức tạp.'
    ].join('\n');

    let lastErr = null;
    for (const model of FW_GEMINI_MODELS) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${ model }:generateContent?key=${ encodeURIComponent(apiKey) }`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.5, maxOutputTokens: 220 }
          })
        });
        if (!res.ok) {
          lastErr = new Error(`HTTP ${ res.status }`);
          continue;
        }
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text.trim();
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('Gemini unavailable');
  }

  function setupFreeWriteRound(round) {
    const stage = $('writing-stage-box');
    if (!stage) return;

    const targetCards = round.targetCards || [];
    const targetWords = targetCards.map(c => c.en);
    const minWords = (round.level === 'B1' || round.level === 'B2') ? 5 : 4;
    let rewardedThisRound = false;

    const chipsHtml = targetCards.map(c => `
      <button type="button" class="fw-chip" data-fw-word="${ escapeHtml(c.en) }">
        <span>${ c.emoji || '💬' }</span>
        <strong>${ escapeHtml(c.en) }</strong>
        <small>${ escapeHtml(c.vi || '') }</small>
      </button>
    `).join('');

    stage.innerHTML = `
      <div class="fw-card">
        <div class="fw-head">
          <span class="fw-badge">${ round.topicIcon } ${ escapeHtml(round.topicTitleVi) } • ${ escapeHtml(round.level) }</span>
          <span class="fw-badge">🎯 Dùng ít nhất 1 từ • Tối thiểu ${ minWords } từ</span>
        </div>
        <p class="fw-prompt">
          Hãy tự viết 1 câu tiếng Anh theo mẫu <strong>${ escapeHtml(round.pattern?.formula || '') }</strong> có chứa ít nhất một trong 3 từ gợi ý dưới đây (chạm vào từ để nghe &amp; chèn nhanh):
        </p>
        <div class="fw-chips">${ chipsHtml }</div>
        <div class="fw-textarea-wrap">
          <textarea id="fw-textarea" class="fw-textarea" rows="3" placeholder="Ví dụ: ${ escapeHtml(round.pattern?.en || 'I like reading English stories every day.') }" aria-label="Ô viết câu tiếng Anh tự do"></textarea>
          <div class="fw-meta-row">
            <span id="fw-word-count">Số từ: 0 / ${ minWords }+</span>
            <span>Mẹo: Viết HOA đầu câu &amp; kết thúc bằng dấu . ! ?</span>
          </div>
        </div>
        <div class="fw-actions">
          <button type="button" class="btn-action-mastered" id="btn-fw-check">✅ Chấm câu (Offline 0đ)</button>
          <button type="button" class="btn-speak-primary" id="btn-fw-speak">🔊 Nghe câu bé viết</button>
          <button type="button" class="btn-action-flip" id="btn-fw-ai">✨ Nhờ Leo góp ý (AI)</button>
          <button type="button" class="btn-action-flip hidden" id="btn-fw-next">Câu tiếp theo ➔</button>
        </div>
        <div class="fw-feedback hidden" id="fw-feedback" role="status"></div>
        <div class="fw-ai-box hidden" id="fw-ai-box" role="status"></div>
      </div>
    `;

    const textarea = $('fw-textarea');
    const countEl = $('fw-word-count');
    const fbEl = $('fw-feedback');
    const aiEl = $('fw-ai-box');
    const nextBtn = $('btn-fw-next');

    const updateCount = () => {
      const words = (textarea?.value || '').match(/[a-zA-Z]+(?:'[a-zA-Z]+)?/g) || [];
      if (countEl) countEl.textContent = `Số từ: ${ words.length } / ${ minWords }+`;
    };
    textarea?.addEventListener('input', updateCount);

    stage.querySelectorAll('[data-fw-word]').forEach(chip => {
      chip.addEventListener('click', () => {
        const w = chip.dataset.fwWord || '';
        if (typeof window.speakEnglish === 'function') window.speakEnglish(w, 0.88);
        if (textarea) {
          const val = textarea.value;
          const start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : val.length;
          const end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : val.length;
          const prefix = start > 0 && !/\s$/.test(val.slice(0, start)) ? ' ' : '';
          const suffix = end < val.length && !/^\s/.test(val.slice(end)) ? ' ' : '';
          textarea.value = val.slice(0, start) + prefix + w + suffix + val.slice(end);
          textarea.focus();
          updateCount();
        }
      });
    });

    $('btn-fw-speak')?.addEventListener('click', () => {
      const txt = (textarea?.value || '').trim();
      if (!txt) return;
      if (typeof window.speakEnglish === 'function') window.speakEnglish(txt, 0.88);
    });

    $('btn-fw-check')?.addEventListener('click', () => {
      const txt = (textarea?.value || '').trim();
      const res = evaluateFreeWriteOffline(txt, targetWords, round.level);
      if (fbEl) {
        fbEl.classList.remove('hidden', 'is-pass', 'is-warn');
        fbEl.classList.add(res.passed ? 'is-pass' : 'is-warn');
        const usedHtml = res.matchedTargets.length
          ? `<div>✅ Đã dùng từ gợi ý: <strong>${ res.matchedTargets.map(escapeHtml).join(', ') }</strong></div>`
          : '';
        const tipsHtml = res.tips.length
          ? `<ul>${ res.tips.map(t => `<li>${ escapeHtml(t) }</li>`).join('') }</ul>`
          : '';
        fbEl.innerHTML = `<strong>${ escapeHtml(res.headlineVi) }</strong> (${ res.score }/100 điểm)${ usedHtml }${ tipsHtml }`;
      }
      if (res.passed) {
        if (typeof window.speakEnglish === 'function') window.speakEnglish(txt, 0.9);
        if (!rewardedThisRound) {
          rewardedThisRound = true;
          const refCard = targetCards[0] || { topicId: round.topicId };
          recordWritingDone(refCard);
          // Award +1 extra star (recordWritingDone gives +2 -> total +3 for free writing!)
          if (typeof state !== 'undefined') {
            state.stars = (state.stars || 0) + 1;
            if (typeof saveProgress === 'function') saveProgress();
            if (typeof updateHeaderAndMissionUI === 'function') updateHeaderAndMissionUI();
          }
          if (typeof playSoundEffect === 'function') playSoundEffect(res.score === 100 ? 'star' : 'correct');
          if (res.score === 100 && typeof launchConfettiBurst === 'function') launchConfettiBurst();
        }
        nextBtn?.classList.remove('hidden');
      } else {
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      }
    });

    $('btn-fw-ai')?.addEventListener('click', async () => {
      const txt = (textarea?.value || '').trim();
      if (!aiEl) return;
      if (!txt) {
        aiEl.classList.remove('hidden');
        aiEl.textContent = '💡 Bé hãy viết câu tiếng Anh trước rồi bấm nhờ Leo góp ý nhé!';
        return;
      }
      const cfg = typeof window.getTalkGeminiConfig === 'function' ? window.getTalkGeminiConfig() : null;
      if (!cfg || !cfg.apiKey) {
        aiEl.classList.remove('hidden');
        aiEl.textContent = '🔑 Chưa cài Gemini API key. Phụ huynh có thể thêm key miễn phí trong mục "Gọi Điện & Nhập Vai" (đã khóa an toàn bằng cổng Phụ Huynh) để Leo góp ý ngữ pháp AI. Hiện bé vẫn dùng "Chấm câu (Offline 0đ)" hoàn toàn miễn phí nhé!';
        return;
      }
      aiEl.classList.remove('hidden');
      aiEl.textContent = '🦁 Leo đang đọc câu của bé...';
      try {
        const reply = await requestFreeWriteGeminiFeedback(txt, targetWords, round.level, cfg.apiKey);
        aiEl.innerHTML = `<strong>🦁 Leo góp ý:</strong><br>${ escapeHtml(reply).replace(/\n/g, '<br>') }`;
      } catch (err) {
        aiEl.textContent = '⚠️ Hiện chưa kết nối được AI (mạng hoặc hết lượt miễn phí). Bé dùng nút "Chấm câu (Offline 0đ)" nhé!';
      }
    });

    nextBtn?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      wState.roundIndex += 1;
      setupCurrentWritingRound();
    });
  }

  function renderWritingCompleteScreen() {
    const stage = $('writing-stage-box');
    if (!stage) return;
    if (typeof playSoundEffect === 'function') playSoundEffect('star');
    if (typeof launchConfettiBurst === 'function') launchConfettiBurst();
    if (wState.queue.length > 0 && typeof window.notifyJourneyActivityDone === 'function') {
      window.notifyJourneyActivityDone('writing', { topicId: wState.topicId, mode: wState.mode });
    }

    stage.innerHTML = `
      <div class="mont-complete-card">
        <div class="mont-complete-emoji">✍️🏆🌟</div>
        <h3>Hoàn Thành Xuất Sắc Bài Luyện Viết &amp; Câu!</h3>
        <p>Bé đã rèn luyện kỹ năng viết chính tả và cấu trúc câu tiếng Anh thật chắc chắn!</p>
        <div class="mont-complete-actions">
          <button type="button" class="btn-action-flip" id="btn-writing-again">🔄 Luyện thêm 5 câu mới</button>
          <button type="button" class="btn-action-mastered" id="btn-writing-switch-mode">🧩 Đổi kiểu bài viết ➔</button>
        </div>
      </div>
    `;
    $('btn-writing-again')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      startWritingMode(wState.mode);
    });
    $('btn-writing-switch-mode')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      const order = ['wordtrace', 'scramble', 'dictation', 'freewrite'];
      const nextMode = order[(order.indexOf(wState.mode) + 1) % order.length];
      startWritingMode(nextMode);
    });
  }

  /* ==========================================================================
     7. PUBLIC API & EVENT BINDINGS
     ========================================================================== */
  function bindWritingEvents() {
    if (wState.initialized) return;
    wState.initialized = true;

    populateWritingTopicSelect();

    $('btn-writing-back')?.addEventListener('click', () => {
      if (typeof window.stopAllSpeech === 'function') window.stopAllSpeech();
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      if (typeof openView === 'function') openView('view-home');
    });

    $('hub-btn-writing')?.addEventListener('click', () => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      window.openWritingStudio();
    });

    $('writing-topic-select')?.addEventListener('change', e => {
      if (typeof playSoundEffect === 'function') playSoundEffect('pop');
      wState.topicId = e.target.value || 'age';
      startWritingMode(wState.mode);
    });

    document.querySelectorAll('#writing-mode-tabs [data-wmode]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof playSoundEffect === 'function') playSoundEffect('pop');
        startWritingMode(btn.dataset.wmode);
      });
    });
  }

  window.openWritingStudio = function (opts = {}) {
    bindWritingEvents();
    populateWritingTopicSelect();

    if (opts && opts.topicId) {
      wState.topicId = opts.topicId;
      const sel = $('writing-topic-select');
      if (sel) sel.value = opts.topicId;
    }

    let targetMode = opts && opts.mode ? opts.mode : null;
    if (!targetMode) {
      // Pick age-natural default mode: Pre-A1 -> wordtrace/scramble; A1+ -> scramble
      const isLittle = typeof window.isLittleKidsMode === 'function' && window.isLittleKidsMode();
      const ag = typeof window.getActiveAgeGroup === 'function' ? window.getActiveAgeGroup() : null;
      const topicObj = typeof TOPICS_DATA !== 'undefined' ? TOPICS_DATA.find(t => t.id === wState.topicId) : null;
      const isPreA1 = isLittle || (topicObj && topicObj.level === 'Pre-A1') || (ag && ag.id === 'age_4_5');
      targetMode = isPreA1 ? 'wordtrace' : 'scramble';
    }

    if (typeof window.recordActivity === 'function') {
      window.recordActivity({
        kind: 'writing',
        topicId: wState.topicId,
        mode: targetMode,
        icon: '✍️',
        title: 'Xưởng Luyện Viết & Mẫu Câu',
        subtitle: '4 chế độ: Tô từ, Sắp xếp câu, Chính tả & Viết câu tự do (A2–B2)'
      });
    }

    if (typeof openView === 'function') openView('view-writing-studio');
    startWritingMode(targetMode);
  };

  window.refreshWritingUI = function () {
    populateWritingTopicSelect();
    if ($('view-writing-studio')?.classList.contains('active')) {
      renderWritingPatternBanner();
    }
  };

  document.addEventListener('DOMContentLoaded', bindWritingEvents);
})();
