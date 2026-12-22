/**
 * English4Kids — Interactive Speaking & Roleplay Missions (talk-data.js)
 * 8 Kid-Friendly Free Roleplay Conversations (Pre-A1 -> B1) + Free AI Conversation Starters
 * Works 100% free without any API key (with real microphone SpeechRecognition + tap-to-say chips).
 */
const TALK_MISSIONS = [
  {
    id: 'talk_hello',
    level: 'Pre-A1',
    ageHint: '4–6 tuổi',
    mascot: 'leo',
    mascotName: 'Sư tử Leo',
    bg: 'assets/art/painted_home_meadow.webp',
    icon: '👋',
    accent: '#F97316',
    softBg: '#FFF7ED',
    titleVi: 'Làm Quen Với Leo',
    titleEn: 'Say Hello to Leo',
    descVi: 'Chào hỏi, giới thiệu tên, tuổi và màu yêu thích.',
    turns: [
      {
        botEn: 'Hello, friend! My name is Leo. How are you today?',
        botVi: 'Xin chào bạn nhỏ! Tớ tên là Leo. Hôm nay bạn thấy thế nào?',
        options: [
          { en: 'I am happy!', vi: 'Tớ rất vui!', icon: '😊', keywords: ['happy', 'good', 'great', 'fine', 'awesome', 'wonderful'], replyEn: 'Yay! I am so glad you are happy today!', replyVi: 'Hoan hô! Tớ rất vui khi hôm nay bạn thấy hạnh phúc!' },
          { en: 'I am great, thank you!', vi: 'Tớ rất khỏe, cảm ơn bạn!', icon: '🌟', keywords: ['great', 'thank', 'thanks', 'good', 'fine'], replyEn: 'Awesome! Thank you for being so polite!', replyVi: 'Tuyệt vời! Cảm ơn bạn đã trả lời thật lịch sự nhé!' },
          { en: 'I am a little sleepy.', vi: 'Tớ hơi buồn ngủ một chút.', icon: '😴', keywords: ['sleepy', 'tired', 'okay', 'ok'], replyEn: 'Haha, let us stretch our arms and wake up together!', replyVi: 'Haha, chúng mình cùng vươn vai cho tỉnh táo nào!' }
        ],
        fallbackReplyEn: 'Nice to talk with you! You are doing great!',
        fallbackReplyVi: 'Rất vui được trò chuyện với bạn! Bạn nói tốt lắm!'
      },
      {
        botEn: 'What is your favorite color? I love sunny yellow!',
        botVi: 'Màu sắc yêu thích của bạn là gì? Tớ thích màu vàng nắng ấm!',
        options: [
          { en: 'I like red!', vi: 'Tớ thích màu đỏ!', icon: '🔴', keywords: ['red', 'pink', 'orange'], replyEn: 'Bright and cheerful! Like a sweet red apple!', replyVi: 'Rực rỡ và vui tươi quá! Giống như quả táo đỏ ngọt ngào vậy!' },
          { en: 'My favorite color is blue.', vi: 'Màu yêu thích của tớ là xanh dương.', icon: '🔵', keywords: ['blue', 'sky', 'purple'], replyEn: 'Cool! Blue like the big sky and the ocean!', replyVi: 'Tuyệt quá! Xanh như bầu trời rộng lớn và đại dương vậy!' },
          { en: 'I love green!', vi: 'Tớ yêu màu xanh lá!', icon: '🟢', keywords: ['green', 'yellow', 'white', 'black'], replyEn: 'Wonderful! Green like fresh trees and soft grass!', replyVi: 'Thật tuyệt! Xanh như tán cây tươi mát và thảm cỏ mềm!' }
        ],
        fallbackReplyEn: 'Ooh, that is a super pretty color!',
        fallbackReplyVi: 'Ồ, đó là một màu sắc siêu đẹp luôn!'
      },
      {
        botEn: 'Do you like playing outside in the sun?',
        botVi: 'Bạn có thích chơi ngoài trời nắng ấm không?',
        options: [
          { en: 'Yes, I love playing outside!', vi: 'Có, tớ rất thích chơi ngoài trời!', icon: '☀️', keywords: ['yes', 'love', 'like', 'outside', 'play'], replyEn: 'Me too! Let us kick my big red ball together!', replyVi: 'Tớ cũng vậy! Cùng đá quả bóng đỏ to của tớ nhé!' },
          { en: 'Yes, I like running in the park.', vi: 'Có, tớ thích chạy trong công viên.', icon: '🏃', keywords: ['park', 'run', 'running', 'yes', 'ball'], replyEn: 'Hooray! Running in the park is so much fun!', replyVi: 'Hoan hô! Chạy nhảy trong công viên vui cực kỳ!' },
          { en: 'I like reading books at home.', vi: 'Tớ thích đọc sách ở nhà.', icon: '📖', keywords: ['read', 'book', 'books', 'home', 'no', 'draw'], replyEn: 'Reading cozy books is awesome too! We can read together!', replyVi: 'Đọc sách ấm cúng cũng rất tuyệt! Chúng mình cùng đọc nhé!' }
        ],
        fallbackReplyEn: 'That sounds like so much fun!',
        fallbackReplyVi: 'Nghe thật là vui quá đi!'
      },
      {
        botEn: 'You spoke English so clearly! Ready to say goodbye for now?',
        botVi: 'Bạn nói tiếng Anh rõ ràng quá! Sẵn sàng tạm biệt tớ chưa nào?',
        options: [
          { en: 'Goodbye, Leo! See you soon!', vi: 'Tạm biệt Leo! Hẹn sớm gặp lại nhé!', icon: '👋', keywords: ['bye', 'goodbye', 'see', 'soon'], replyEn: 'Bye-bye! High five! You earned shiny gold stars!', replyVi: 'Tạm biệt nhé! Đập tay nào! Bạn nhận được sao vàng lấp lánh rồi!' },
          { en: 'Thank you, Leo! Bye!', vi: 'Cảm ơn Leo nhé! Tạm biệt!', icon: '💛', keywords: ['thank', 'thanks', 'bye'], replyEn: 'You are welcome, superstar! Come chat again soon!', replyVi: 'Không có gì đâu siêu sao nhỏ! Sớm quay lại nói chuyện nhé!' },
          { en: 'See you tomorrow!', vi: 'Hẹn gặp bạn ngày mai nhé!', icon: '🌈', keywords: ['tomorrow', 'see', 'later', 'yes'], replyEn: 'See you tomorrow, my clever friend!', replyVi: 'Hẹn gặp lại bạn ngày mai nhé người bạn thông minh!' }
        ],
        fallbackReplyEn: 'Bye-bye! You did an amazing job speaking English today!',
        fallbackReplyVi: 'Tạm biệt! Hôm nay bạn luyện nói tiếng Anh xuất sắc lắm!'
      }
    ]
  },
  {
    id: 'talk_fruit_shop',
    level: 'Pre-A1',
    ageHint: '4–6 tuổi',
    mascot: 'mimi',
    mascotName: 'Gấu trúc Mimi',
    bg: 'assets/art/books/scene_valley_green.webp',
    icon: '🍓',
    accent: '#10B981',
    softBg: '#ECFDF5',
    titleVi: 'Cửa Hàng Trái Cây Của Mimi',
    titleEn: "Mimi's Fruit Stand",
    descVi: 'Tập mua trái cây, đếm số lượng và nói lời cảm ơn.',
    turns: [
      {
        botEn: 'Welcome to my sunny fruit stand! What fruit would you like today?',
        botVi: 'Chào mừng đến quầy trái cây ngập nắng của tớ! Hôm nay bạn muốn mua quả gì nào?',
        options: [
          { en: 'I want apples, please!', vi: 'Cho tớ táo nhé!', icon: '🍎', keywords: ['apple', 'apples', 'red'], replyEn: 'Yummy! Fresh crunchy red apples are right here!', replyVi: 'Ngon quá! Táo đỏ tươi giòn ngay đây rồi!' },
          { en: 'I would like bananas, please.', vi: 'Tớ muốn mua chuối ạ.', icon: '🍌', keywords: ['banana', 'bananas', 'yellow'], replyEn: 'Great choice! Sweet yellow bananas!', replyVi: 'Lựa chọn tuyệt vời! Chuối vàng ngọt lịm!' },
          { en: 'Strawberries, please!', vi: 'Cho tớ dâu tây nhé!', icon: '🍓', keywords: ['strawberry', 'strawberries', 'berry', 'berries'], replyEn: 'Ooh, I just picked these sweet strawberries this morning!', replyVi: 'Ồ, tớ vừa hái những quả dâu ngọt này sáng nay đấy!' }
        ],
        fallbackReplyEn: 'Delicious choice! Fresh fruit makes us strong!',
        fallbackReplyVi: 'Lựa chọn ngon tuyệt! Trái cây tươi giúp chúng mình khỏe mạnh!'
      },
      {
        botEn: 'How many would you like? One, two, or three?',
        botVi: 'Bạn muốn lấy mấy quả nào? Một, hai hay ba quả?',
        options: [
          { en: 'Two, please!', vi: 'Hai quả nhé!', icon: '2️⃣', keywords: ['two', '2'], replyEn: 'One, two! Two juicy pieces in your basket!', replyVi: 'Một, hai! Hai quả mọng nước đã vào giỏ rồi!' },
          { en: 'Three, please!', vi: 'Cho tớ ba quả nhé!', icon: '3️⃣', keywords: ['three', '3'], replyEn: 'One, two, three! Three big ones for you!', replyVi: 'Một, hai, ba! Ba quả to tròn cho bạn nè!' },
          { en: 'Five, please! For my family.', vi: 'Năm quả nhé! Cho cả nhà tớ.', icon: '5️⃣', keywords: ['five', '5', 'four', '4', 'one', '1', 'family'], replyEn: 'How kind of you to share with your family!', replyVi: 'Bạn thật tốt bụng khi chia sẻ cùng cả gia đình!' }
        ],
        fallbackReplyEn: 'Got it! I will pack them carefully for you!',
        fallbackReplyVi: 'Rõ rồi! Tớ sẽ gói thật cẩn thận cho bạn nhé!'
      },
      {
        botEn: 'Would you like a cute green bag to carry your fruit?',
        botVi: 'Bạn có muốn một chiếc túi xanh xinh xắn để đựng trái cây không?',
        options: [
          { en: 'Yes, please!', vi: 'Có, cảm ơn bạn!', icon: '🛍️', keywords: ['yes', 'please', 'sure', 'bag'], replyEn: 'Here is your reusable green bag! It helps our Earth!', replyVi: 'Túi xanh tái sử dụng của bạn đây! Dùng túi này giúp bảo vệ Trái Đất đấy!' },
          { en: 'No, thank you. I have a basket!', vi: 'Không cần đâu, tớ có giỏ rồi!', icon: '🧺', keywords: ['no', 'basket', 'have', 'thank'], replyEn: 'Smart! Bringing your own basket is super eco-friendly!', replyVi: 'Thông minh quá! Tự mang giỏ đi chợ rất thân thiện môi trường!' },
          { en: 'Yes, I love green!', vi: 'Có ạ, tớ thích màu xanh!', icon: '💚', keywords: ['green', 'love', 'yes'], replyEn: 'Yay! Green is my favorite color too!', replyVi: 'Hoan hô! Xanh lá cũng là màu tớ thích nhất!' }
        ],
        fallbackReplyEn: 'All packed and ready to go!',
        fallbackReplyVi: 'Đã gói xong gọn gàng rồi đây!'
      },
      {
        botEn: 'Here you are! Enjoy your sweet fruit!',
        botVi: 'Của bạn đây nhé! Chúc bạn ăn trái cây thật ngon miệng!',
        options: [
          { en: 'Thank you so much, Mimi!', vi: 'Cảm ơn Mimi rất nhiều!', icon: '🙏', keywords: ['thank', 'thanks', 'mimi'], replyEn: 'You are so welcome! Come visit my garden anytime!', replyVi: 'Không có gì đâu! Lúc nào rảnh ghé vườn tớ chơi tiếp nhé!' },
          { en: 'Yum! Thank you! Goodbye!', vi: 'Ngon quá! Cảm ơn và tạm biệt!', icon: '😋', keywords: ['yum', 'yummy', 'bye', 'goodbye', 'thank'], replyEn: 'Bye-bye! You are a polite little shopper!', replyVi: 'Tạm biệt! Bạn là vị khách nhí lịch sự nhất luôn!' },
          { en: 'Have a nice day!', vi: 'Chúc bạn một ngày tốt lành!', icon: '🌻', keywords: ['nice', 'day', 'good', 'bye'], replyEn: 'Have a sunny day too, my friend!', replyVi: 'Chúc bạn cũng có một ngày ngập nắng nhé!' }
        ],
        fallbackReplyEn: 'Thank you for visiting! See you next time!',
        fallbackReplyVi: 'Cảm ơn bạn đã ghé thăm! Hẹn gặp lại lần sau nhé!'
      }
    ]
  },
  {
    id: 'talk_pet_friend',
    level: 'A1',
    ageHint: '6–8 tuổi',
    mascot: 'toby',
    mascotName: 'Cáo Toby',
    bg: 'assets/art/books/scene_forest.webp',
    icon: '🐶',
    accent: '#EA580C',
    softBg: '#FFF7ED',
    titleVi: 'Thú Cưng Đáng Yêu',
    titleEn: 'My Favorite Pet',
    descVi: 'Kể về chú cún, chú mèo hay thỏ bông bé yêu thích.',
    turns: [
      {
        botEn: 'Hi there! I just helped a cute brown puppy find his home. What animal do you like best?',
        botVi: 'Chào bạn! Tớ vừa giúp một chú cún nâu về nhà. Bạn thích loài vật nào nhất?',
        options: [
          { en: 'I like cute puppies!', vi: 'Tớ thích những chú cún đáng yêu!', icon: '🐶', keywords: ['dog', 'puppy', 'puppies', 'dogs'], replyEn: 'Woof! Puppies love wagging their tails and playing fetch!', replyVi: 'Gâu gâu! Cún con rất thích vẫy đuôi và chơi nhặt bóng!' },
          { en: 'I love soft little cats.', vi: 'Tớ thích những chú mèo nhỏ mềm mại.', icon: '🐱', keywords: ['cat', 'cats', 'kitten', 'kitty'], replyEn: 'Meow! Cats are so cozy and love taking sunny naps!', replyVi: 'Meo meo! Mèo con rất êm ái và thích ngủ trưa dưới nắng!' },
          { en: 'I like fluffy rabbits!', vi: 'Tớ thích những chú thỏ bông!', icon: '🐇', keywords: ['rabbit', 'rabbits', 'bunny', 'bird', 'fish', 'turtle'], replyEn: 'Hop, hop! Rabbits have such soft ears and love carrots!', replyVi: 'Nhảy nhót nào! Thỏ có đôi tai mềm và mê cà rốt lắm!' }
        ],
        fallbackReplyEn: 'Ooh, that is such a wonderful animal!',
        fallbackReplyVi: 'Ồ, đó là một loài vật thật dễ thương!'
      },
      {
        botEn: 'If you had a pet, what fun name would you give it?',
        botVi: 'Nếu có một bạn thú cưng, bạn sẽ đặt cho nó cái tên vui nhộn nào?',
        options: [
          { en: 'I would name it Max!', vi: 'Tớ sẽ đặt tên là Max!', icon: '🏷️', keywords: ['max', 'name', 'lucky', 'coco', 'milo'], replyEn: 'What a friendly and brave name!', replyVi: 'Thật là một cái tên thân thiện và dũng cảm!' },
          { en: 'I would call it Sunny!', vi: 'Tớ sẽ gọi nó là Sunny!', icon: '☀️', keywords: ['sunny', 'snow', 'bella', 'luna', 'star'], replyEn: 'Sunny! That sounds bright and cheerful!', replyVi: 'Sunny! Nghe thật tươi sáng và vui vẻ!' },
          { en: 'I would name it Cookie!', vi: 'Tớ sẽ đặt tên là Cookie!', icon: '🍪', keywords: ['cookie', 'milo', 'boba', 'mochi', 'candy'], replyEn: 'Haha, Cookie is an adorable and sweet name!', replyVi: 'Haha, Cookie là một cái tên ngọt ngào đáng yêu quá!' }
        ],
        fallbackReplyEn: 'Haha, I love that name! Your pet would be so happy!',
        fallbackReplyVi: 'Haha, tớ mê cái tên đó lắm! Thú cưng của bạn chắc thích mê!'
      },
      {
        botEn: 'How do we take good care of our pets every day?',
        botVi: 'Chúng mình chăm sóc thú cưng mỗi ngày như thế nào nhỉ?',
        options: [
          { en: 'Give them fresh water and food.', vi: 'Cho chúng uống nước mát và ăn ngon.', icon: '🥣', keywords: ['water', 'food', 'feed', 'eat', 'drink'], replyEn: 'Yes! Clean water and healthy food keep pets strong!', replyVi: 'Đúng rồi! Nước sạch và đồ ăn ngon giúp thú cưng khỏe mạnh!' },
          { en: 'Play and walk in the park.', vi: 'Chơi đùa và dắt đi dạo công viên.', icon: '🌳', keywords: ['play', 'walk', 'park', 'run'], replyEn: 'Great answer! Pets love exercise and playtime with us!', replyVi: 'Trả lời chuẩn luôn! Thú cưng rất thích vận động và chơi cùng mình!' },
          { en: 'Give them gentle hugs and love.', vi: 'Ôm nhẹ nhàng và yêu thương chúng.', icon: '❤️', keywords: ['hug', 'love', 'kind', 'gentle', 'brush'], replyEn: 'Aww, kindness and love make every pet feel safe!', replyVi: 'Ôi, sự dịu dàng và yêu thương giúp thú cưng luôn thấy an toàn!' }
        ],
        fallbackReplyEn: 'You would be the best, kindest pet owner ever!',
        fallbackReplyVi: 'Bạn chắc chắn là người chăm sóc thú cưng tốt bụng nhất!'
      },
      {
        botEn: 'Thanks for chatting about pets with me! What do you want to say to your pet?',
        botVi: 'Cảm ơn bạn đã trò chuyện về thú cưng với tớ! Bạn muốn nói gì với bạn thú cưng nào?',
        options: [
          { en: 'You are my best friend!', vi: 'Bạn là người bạn thân nhất của tớ!', icon: '💖', keywords: ['friend', 'best', 'love'], replyEn: 'Woof, woof! That makes my tail wag with joy! Great job today!', replyVi: 'Gâu gâu! Nghe mà tớ mừng vẫy đuôi luôn! Hôm nay bạn nói giỏi lắm!' },
          { en: 'Let us go play together!', vi: 'Chúng mình cùng đi chơi nhé!', icon: '⚽', keywords: ['play', 'together', 'go', 'fun'], replyEn: 'Yay! Adventure time! You earned gold stars for speaking!', replyVi: 'Hoan hô! Giờ phiêu lưu tới rồi! Bạn đã nhận sao vàng luyện nói!' },
          { en: 'Good boy! Good girl!', vi: 'Ngoan lắm! Giỏi lắm!', icon: '⭐', keywords: ['good', 'boy', 'girl', 'cute', 'smart'], replyEn: 'Hehe, and YOU are a superstar English speaker!', replyVi: 'Hehe, còn BẠN là siêu sao nói tiếng Anh đấy!' }
        ],
        fallbackReplyEn: 'So sweet! You spoke wonderful English with Toby today!',
        fallbackReplyVi: 'Ngọt ngào quá! Hôm nay bạn nói tiếng Anh với Toby rất tuyệt!'
      }
    ]
  },
  {
    id: 'talk_weather_play',
    level: 'A1',
    ageHint: '6–8 tuổi',
    mascot: 'lulu',
    mascotName: 'Thỏ Lulu',
    bg: 'assets/art/books/scene_hills.webp',
    icon: '🪁',
    accent: '#EC4899',
    softBg: '#FDF2F8',
    titleVi: 'Thời Tiết & Đi Chơi',
    titleEn: 'Weather & Playtime',
    descVi: 'Nói về trời nắng, trời mưa và trò chơi yêu thích.',
    turns: [
      {
        botEn: 'Look outside the window! What is the weather like today?',
        botVi: 'Nhìn ra ngoài cửa sổ kìa! Thời tiết hôm nay thế nào nhỉ?',
        options: [
          { en: 'It is sunny and warm!', vi: 'Trời có nắng và ấm áp!', icon: '☀️', keywords: ['sunny', 'sun', 'warm', 'hot', 'bright'], replyEn: 'Wonderful! A sunny day is perfect for flying kites!', replyVi: 'Tuyệt vời! Ngày nắng ấm rất hợp để đi thả diều!' },
          { en: 'It is rainy today.', vi: 'Hôm nay trời mưa.', icon: '🌧️', keywords: ['rain', 'rainy', 'wet', 'storm'], replyEn: 'Pitter-patter! Rainy days are cozy for warm tea and books!', replyVi: 'Tí tách! Ngày mưa thật ấm cúng để uống trà và đọc truyện!' },
          { en: 'It is windy and cool!', vi: 'Trời nhiều gió và mát mẻ!', icon: '💨', keywords: ['wind', 'windy', 'cool', 'cloudy', 'cold'], replyEn: 'Whoosh! Cool wind makes kites dance high in the sky!', replyVi: 'Vù vù! Gió mát làm cánh diều bay lượn thật cao trên bầu trời!' }
        ],
        fallbackReplyEn: 'Every kind of weather can be fun in its own way!',
        fallbackReplyVi: 'Kiểu thời tiết nào cũng có niềm vui riêng nhỉ!'
      },
      {
        botEn: 'What should we wear when we go outside?',
        botVi: 'Chúng mình nên mặc gì khi ra ngoài trời nhỉ?',
        options: [
          { en: 'A hat and sunglasses!', vi: 'Một chiếc mũ và kính râm!', icon: '🧢', keywords: ['hat', 'cap', 'sunglasses', 'shirt', 'shorts'], replyEn: 'Smart! A hat keeps our head cool in the sun!', replyVi: 'Thông minh quá! Đội mũ giúp đầu luôn mát mẻ dưới nắng!' },
          { en: 'A raincoat and boots!', vi: 'Áo mưa và ủng đi mưa!', icon: '☂️', keywords: ['raincoat', 'coat', 'boots', 'umbrella', 'jacket'], replyEn: 'Splash! Rain boots are so fun for jumping over puddles!', replyVi: 'Tõm tõm! Đi ủng mưa để nhảy qua vũng nước vui lắm!' },
          { en: 'A warm sweater and sneakers!', vi: 'Áo len ấm và giày thể thao!', icon: '👟', keywords: ['sweater', 'shoes', 'sneakers', 'pants', 'jacket'], replyEn: 'Cozy and comfy! Ready to walk and explore!', replyVi: 'Ấm áp và thoải mái! Sẵn sàng đi khám phá thôi!' }
        ],
        fallbackReplyEn: 'Awesome outfit! You are all ready!',
        fallbackReplyVi: 'Trang phục chuẩn lắm! Bạn sẵn sàng rồi đấy!'
      },
      {
        botEn: 'What fun game shall we play together today?',
        botVi: 'Hôm nay chúng mình cùng chơi trò gì vui nhỉ?',
        options: [
          { en: 'Let us fly a colorful kite!', vi: 'Cùng thả một con diều sặc sỡ nhé!', icon: '🪁', keywords: ['kite', 'fly', 'wind'], replyEn: 'Wheee! Watch our kite soar up to the clouds!', replyVi: 'Vút lên nào! Nhìn con diều của chúng mình bay lên tận mây kìa!' },
          { en: 'Let us ride our bikes!', vi: 'Cùng đạp xe đạp nhé!', icon: '🚲', keywords: ['bike', 'bicycle', 'ride', 'ball', 'soccer', 'football'], replyEn: 'Ring, ring! Riding bikes down the green path is awesome!', replyVi: 'Kính coong! Đạp xe dọc con đường xanh thích mê!' },
          { en: 'Let us have a tea party!', vi: 'Cùng mở tiệc trà nhé!', icon: '🫖', keywords: ['tea', 'party', 'draw', 'paint', 'game', 'read'], replyEn: 'Yay! I will bring sweet cupcakes and storybooks!', replyVi: 'Hoan hô! Tớ sẽ mang bánh cupcake ngọt và truyện tranh tới!' }
        ],
        fallbackReplyEn: 'Ooh, I love playing that with you!',
        fallbackReplyVi: 'Ồ, tớ thích chơi trò đó cùng bạn lắm!'
      },
      {
        botEn: 'That was the best playtime ever! Are you ready for your stars?',
        botVi: 'Đúng là buổi đi chơi vui nhất luôn! Bạn sẵn sàng nhận sao chưa nào?',
        options: [
          { en: 'Yes! I had so much fun!', vi: 'Có ạ! Tớ thấy vui cực kỳ!', icon: '🎉', keywords: ['yes', 'fun', 'happy', 'great'], replyEn: 'Hooray! You spoke English like a champion!', replyVi: 'Hoan hô! Bạn nói tiếng Anh như một nhà vô địch!' },
          { en: 'Thank you, Lulu! See you again!', vi: 'Cảm ơn Lulu! Hẹn gặp lại nhé!', icon: '🐰', keywords: ['thank', 'lulu', 'see', 'bye'], replyEn: 'See you next time, my bright star!', replyVi: 'Hẹn gặp lại nhé, ngôi sao sáng của tớ!' }
        ],
        fallbackReplyEn: 'Yay! Here come your shiny stars!',
        fallbackReplyVi: 'Hoan hô! Những ngôi sao lấp lánh dành cho bạn đây!'
      }
    ]
  },
  {
    id: 'talk_cafe',
    level: 'A2',
    ageHint: '8–10 tuổi',
    mascot: 'mimi',
    mascotName: 'Đầu bếp Mimi',
    bg: 'assets/art/books/scene_cottage.webp',
    icon: '🧁',
    accent: '#D97706',
    softBg: '#FFFBEB',
    titleVi: 'Gọi Món Tiệm Bánh Ấm Cúng',
    titleEn: 'At the Cozy Bakery',
    descVi: 'Luyện gọi đồ ăn, đồ uống thật lịch sự bằng tiếng Anh.',
    turns: [
      {
        botEn: 'Good afternoon! Welcome to Cozy Bakery. What would you like to eat today?',
        botVi: 'Chào buổi chiều! Chào mừng đến Tiệm Bánh Ấm Cúng. Hôm nay bạn muốn dùng món bánh gì ạ?',
        options: [
          { en: 'I would like a warm blueberry muffin, please.', vi: 'Cho mình một chiếc bánh nướng việt quất ấm nhé.', icon: '🧁', keywords: ['muffin', 'blueberry', 'cupcake', 'cake'], replyEn: 'Excellent choice! Our blueberry muffins just came out of the oven!', replyVi: 'Lựa chọn tuyệt hảo! Bánh nướng việt quất vừa mới ra lò luôn!' },
          { en: 'Can I have a cheese sandwich, please?', vi: 'Mình gọi một chiếc bánh mì kẹp phô mai được không?', icon: '🥪', keywords: ['sandwich', 'bread', 'cheese', 'croissant'], replyEn: 'Of course! One fresh toasted cheese sandwich coming right up!', replyVi: 'Tất nhiên rồi! Một phần bánh mì kẹp phô mai nóng giòn có ngay!' },
          { en: 'I would like two chocolate cookies, please.', vi: 'Cho mình hai chiếc bánh quy sô-cô-la nhé.', icon: '🍪', keywords: ['cookie', 'cookies', 'chocolate'], replyEn: 'Yum! Crunchy chocolate cookies are everyone\'s favorite!', replyVi: 'Ngon tuyệt! Bánh quy sô-cô-la giòn rụm ai cũng mê!' }
        ],
        fallbackReplyEn: 'Sounds delicious! Let me prepare that fresh for you!',
        fallbackReplyVi: 'Nghe thật ngon! Để mình chuẩn bị nóng hổi cho bạn ngay!'
      },
      {
        botEn: 'And what would you like to drink with that?',
        botVi: 'Và bạn muốn gọi thêm đồ uống gì dùng kèm nào?',
        options: [
          { en: 'A glass of orange juice, please.', vi: 'Một ly nước cam ép nhé.', icon: '🍊', keywords: ['orange', 'juice', 'apple'], replyEn: 'Fresh squeezed orange juice — full of vitamins!', replyVi: 'Nước cam tươi vắt — tràn đầy vitamin luôn!' },
          { en: 'I would like warm milk with honey.', vi: 'Mình muốn một ly sữa ấm mật ong.', icon: '🥛', keywords: ['milk', 'honey', 'warm', 'hot', 'cocoa', 'chocolate'], replyEn: 'So cozy! Warm honey milk is super comforting!', replyVi: 'Ấm cúng quá! Sữa ấm mật ong thật dễ chịu!' },
          { en: 'Just a cup of cool water, please.', vi: 'Chỉ cần một ly nước mát thôi ạ.', icon: '💧', keywords: ['water', 'tea', 'cup'], replyEn: 'Coming right up! Cool fresh water is always healthy!', replyVi: 'Có ngay đây ạ! Nước mát tinh khiết luôn tốt cho sức khỏe!' }
        ],
        fallbackReplyEn: 'Great drink choice! I will bring it to your table.',
        fallbackReplyVi: 'Đồ uống chuẩn lắm! Mình sẽ mang ra bàn cho bạn ngay.'
      },
      {
        botEn: 'Would you like to eat here by the window, or take it to go?',
        botVi: 'Bạn muốn ngồi ăn ở bàn cạnh cửa sổ hay mang đi ạ?',
        options: [
          { en: 'I will eat here by the window, please.', vi: 'Mình ngồi ăn ở đây cạnh cửa sổ nhé.', icon: '🪟', keywords: ['here', 'window', 'stay', 'table'], replyEn: 'Lovely! You can watch the butterflies in the garden while eating!', replyVi: 'Tuyệt vời! Bạn có thể vừa ăn vừa ngắm bướm ngoài vườn đấy!' },
          { en: 'To go, please! I am having a picnic.', vi: 'Gói mang đi nhé! Mình sắp đi dã ngoại.', icon: '🧺', keywords: ['go', 'take', 'picnic', 'home', 'away'], replyEn: 'Fun! I will wrap it neatly in a picnic box for you!', replyVi: 'Vui quá! Mình sẽ gói thật gọn gàng vào hộp dã ngoại cho bạn!' }
        ],
        fallbackReplyEn: 'No problem at all! Here is your tray!',
        fallbackReplyVi: 'Không vấn đề gì! Khay bánh của bạn đây ạ!'
      },
      {
        botEn: 'Here is your order! Everything is on the house for such a polite speaker. How does it taste?',
        botVi: 'Món của bạn đây! Miễn phí luôn vì bạn nói chuyện rất lịch sự. Bạn thấy vị thế nào?',
        options: [
          { en: 'It is delicious! Thank you so much!', vi: 'Ngon tuyệt cú mèo! Cảm ơn bạn nhiều nhé!', icon: '😋', keywords: ['delicious', 'yummy', 'good', 'great', 'thank'], replyEn: 'My pleasure! Your polite English was 10 out of 10!', replyVi: 'Rất hân hạnh! Tiếng Anh giao tiếp lịch sự của bạn đạt 10/10 luôn!' },
          { en: 'So warm and tasty! See you again!', vi: 'Thật ấm và ngon miệng! Hẹn gặp lại nhé!', icon: '⭐', keywords: ['warm', 'tasty', 'sweet', 'see', 'bye'], replyEn: 'See you soon at Cozy Bakery! Great job!', replyVi: 'Hẹn sớm gặp lại tại Tiệm Bánh Ấm Cúng! Giỏi lắm!' }
        ],
        fallbackReplyEn: 'Thank you for visiting Cozy Bakery! You did wonderfully!',
        fallbackReplyVi: 'Cảm ơn bạn đã ghé Tiệm Bánh Ấm Cúng! Bạn làm xuất sắc lắm!'
      }
    ]
  },
  {
    id: 'talk_school',
    level: 'A2',
    ageHint: '8–10 tuổi',
    mascot: 'leo',
    mascotName: 'Sư tử Leo',
    bg: 'assets/art/painted_bg_montessori.webp',
    icon: '🎒',
    accent: '#3B82F6',
    softBg: '#EFF6FF',
    titleVi: 'Một Ngày Ở Trường Học',
    titleEn: 'My School Day',
    descVi: 'Kể về môn học yêu thích, bạn thân và sở thích sau giờ học.',
    turns: [
      {
        botEn: 'Hey friend! How was school today? What subject do you enjoy learning most?',
        botVi: 'Này bạn ơi! Hôm nay ở trường thế nào? Bạn thích học môn nào nhất?',
        options: [
          { en: 'I love English and reading stories!', vi: 'Tớ thích tiếng Anh và đọc truyện!', icon: '📚', keywords: ['english', 'reading', 'story', 'stories', 'literature'], replyEn: 'Awesome! Reading stories helps our imagination fly!', replyVi: 'Tuyệt vời! Đọc truyện giúp trí tưởng tượng bay cao!' },
          { en: 'My favorite subject is Math and Science.', vi: 'Môn yêu thích của tớ là Toán và Khoa học.', icon: '🔬', keywords: ['math', 'science', 'computer', 'coding'], replyEn: 'Cool! Solving puzzles and doing experiments is super exciting!', replyVi: 'Ngầu quá! Giải đố và làm thí nghiệm thật là thú vị!' },
          { en: 'I really like Art and Music!', vi: 'Tớ rất thích Mỹ thuật và Âm nhạc!', icon: '🎨', keywords: ['art', 'music', 'draw', 'drawing', 'sport', 'pe'], replyEn: 'Creative! Painting pictures and singing songs brings so much joy!', replyVi: 'Sáng tạo quá! Vẽ tranh và ca hát mang lại thật nhiều niềm vui!' }
        ],
        fallbackReplyEn: 'That is a really interesting subject! Keep being curious!',
        fallbackReplyVi: 'Đó là một môn học rất thú vị! Hãy luôn giữ sự ham học hỏi nhé!'
      },
      {
        botEn: 'Who do you like to play or study with during break time?',
        botVi: 'Giờ ra chơi bạn thích chơi hoặc học cùng ai?',
        options: [
          { en: 'I play games with my best friend.', vi: 'Tớ chơi trò chơi cùng bạn thân.', icon: '🤝', keywords: ['friend', 'friends', 'best', 'play'], replyEn: 'Best friends make every school day brighter!', replyVi: 'Có bạn thân khiến mỗi ngày đi học thêm rực rỡ!' },
          { en: 'I talk with my classmates in the yard.', vi: 'Tớ trò chuyện cùng các bạn cùng lớp ở sân trường.', icon: '🌳', keywords: ['classmate', 'classmates', 'yard', 'talk', 'soccer', 'football'], replyEn: 'Laughing and sharing stories at recess is the best!', replyVi: 'Cười đùa và kể chuyện giờ ra chơi là thích nhất!' },
          { en: 'I read books in the school library.', vi: 'Tớ đọc sách ở thư viện trường.', icon: '📖', keywords: ['library', 'read', 'book', 'books', 'quiet'], replyEn: 'A quiet library is like a treasure chest of knowledge!', replyVi: 'Thư viện yên tĩnh giống như một kho báu tri thức vậy!' }
        ],
        fallbackReplyEn: 'Sounds like you have wonderful friends at school!',
        fallbackReplyVi: 'Nghe thật vui, chắc bạn có nhiều bạn tốt ở trường lắm!'
      },
      {
        botEn: 'What do you like doing after school when you finish your homework?',
        botVi: 'Sau giờ học, khi làm xong bài tập về nhà bạn thích làm gì?',
        options: [
          { en: 'I like riding my bike or playing sports.', vi: 'Tớ thích đạp xe hoặc chơi thể thao.', icon: '⚽', keywords: ['bike', 'sport', 'sports', 'football', 'soccer', 'swim', 'play'], replyEn: 'Active and healthy! Moving our body gives us energy!', replyVi: 'Năng động và khỏe khoắn! Vận động giúp cơ thể tràn đầy năng lượng!' },
          { en: 'I like drawing or building Lego.', vi: 'Tớ thích vẽ tranh hoặc lắp ráp Lego.', icon: '🧱', keywords: ['draw', 'drawing', 'lego', 'build', 'music', 'piano'], replyEn: 'You have an inventor\'s imagination! I would love to see what you build!', replyVi: 'Bạn có trí tưởng tượng của nhà phát minh đấy! Tớ rất muốn xem sản phẩm của bạn!' },
          { en: 'I help my parents and practice English!', vi: 'Tớ phụ giúp bố mẹ và luyện tiếng Anh!', icon: '⭐', keywords: ['help', 'parent', 'mom', 'dad', 'english', 'study', 'read'], replyEn: 'Wow, so responsible and hardworking! Your parents must be super proud!', replyVi: 'Chà, thật có trách nhiệm và chăm chỉ! Bố mẹ chắc tự hào về bạn lắm!' }
        ],
        fallbackReplyEn: 'That is a great way to spend your afternoon!',
        fallbackReplyVi: 'Đó là một cách thật tuyệt để tận hưởng buổi chiều!'
      },
      {
        botEn: 'You told me all about your school day in clear English! Ready for your reward?',
        botVi: 'Bạn đã kể về ngày đi học bằng tiếng Anh thật rõ ràng! Sẵn sàng nhận thưởng chưa?',
        options: [
          { en: 'Yes! Speaking English is fun!', vi: 'Có ạ! Nói tiếng Anh thật vui!', icon: '🎉', keywords: ['yes', 'fun', 'love', 'great'], replyEn: 'High five! Keep practicing a little every day!', replyVi: 'Đập tay nào! Hãy luyện nói mỗi ngày một chút nhé!' },
          { en: 'Thank you, Leo! See you next time!', vi: 'Cảm ơn Leo! Hẹn gặp lại lần sau nhé!', icon: '🦁', keywords: ['thank', 'thanks', 'leo', 'see', 'bye'], replyEn: 'You are welcome, scholar! Shiny gold stars for you!', replyVi: 'Không có gì đâu học giả nhí! Sao vàng lấp lánh cho bạn đây!' }
        ],
        fallbackReplyEn: 'Awesome conversation! You did a fantastic job!',
        fallbackReplyVi: 'Cuộc trò chuyện tuyệt vời! Bạn đã làm rất tốt!'
      }
    ]
  },
  {
    id: 'talk_storybook',
    level: 'B1',
    ageHint: '10–13 tuổi',
    mascot: 'lulu',
    mascotName: 'Thủ thư Lulu',
    bg: 'assets/art/painted_hub_srs.webp',
    icon: '🏰',
    accent: '#8B5CF6',
    softBg: '#F3E8FF',
    titleVi: 'Câu Lạc Bộ Truyện Cổ Tích',
    titleEn: 'Storybook Book Club',
    descVi: 'Thảo luận nhân vật yêu thích và bài học từ truyện cổ tích & ngụ ngôn.',
    turns: [
      {
        botEn: 'Welcome to the Starlight Book Club! Which fairy tale or fable did you enjoy most?',
        botVi: 'Chào mừng đến Câu lạc bộ Sách Ánh Sao! Bạn thích truyện cổ tích hay ngụ ngôn nào nhất?',
        options: [
          { en: 'I loved The Three Little Pigs!', vi: 'Tớ rất thích truyện Ba Chú Heo Con!', icon: '🐷', keywords: ['pig', 'pigs', 'three', 'brick', 'wolf'], replyEn: 'Such a classic! The third pig\'s sturdy brick house saved everyone!', replyVi: 'Kinh điển luôn! Ngôi nhà gạch kiên cố của chú heo út đã cứu cả ba anh em!' },
          { en: 'My favorite is The Tortoise and the Hare.', vi: 'Truyện tớ thích nhất là Rùa và Thỏ.', icon: '🐢', keywords: ['tortoise', 'turtle', 'hare', 'rabbit', 'race'], replyEn: 'Great pick! Slow and steady really does win the race!', replyVi: 'Lựa chọn hay quá! Chậm mà chắc thực sự sẽ về đích chiến thắng!' },
          { en: 'I enjoyed Jack and the Beanstalk!', vi: 'Tớ thích truyện Jack và Cây Đậu Thần!', icon: '🌱', keywords: ['jack', 'bean', 'beanstalk', 'giant', 'red', 'lion', 'mouse', 'ant'], replyEn: 'What an exciting adventure up above the clouds!', replyVi: 'Đúng là một chuyến phiêu lưu kỳ thú lên tận trên tầng mây!' }
        ],
        fallbackReplyEn: 'Ooh, that is a wonderful story with a great adventure!',
        fallbackReplyVi: 'Ồ, đó là một câu chuyện tuyệt hay với cuộc phiêu lưu thú vị!'
      },
      {
        botEn: 'Why did you like the main character in that story?',
        botVi: 'Vì sao bạn lại ấn tượng với nhân vật chính trong câu chuyện đó?',
        options: [
          { en: 'Because they were brave and clever!', vi: 'Bởi vì nhân vật ấy rất dũng cảm và thông minh!', icon: '💡', keywords: ['brave', 'clever', 'smart', 'courage'], replyEn: 'Yes! Courage and quick thinking help us solve tough problems!', replyVi: 'Đúng vậy! Lòng dũng cảm và sự nhanh trí giúp ta giải quyết khó khăn!' },
          { en: 'Because they worked hard and never gave up.', vi: 'Vì họ chăm chỉ và không bao giờ bỏ cuộc.', icon: '💪', keywords: ['work', 'worked', 'hard', 'steady', 'patient', 'careful', 'give up'], replyEn: 'That is a superpower in real life too — patience always pays off!', replyVi: 'Đó cũng là siêu năng lực ngoài đời thực đấy — sự kiên trì luôn được đền đáp!' },
          { en: 'Because they were kind and helped friends.', vi: 'Vì họ tốt bụng và biết giúp đỡ bạn bè.', icon: '💛', keywords: ['kind', 'help', 'helped', 'friend', 'share', 'shared'], replyEn: 'Beautiful answer! Even the smallest act of kindness matters!', replyVi: 'Câu trả lời thật đẹp! Ngay cả hành động tử tế nhỏ bé nhất cũng thật đáng quý!' }
        ],
        fallbackReplyEn: 'That is a very thoughtful reason! You are a great reader!',
        fallbackReplyVi: 'Lý do rất sâu sắc! Bạn đúng là một độc giả xuất sắc!'
      },
      {
        botEn: 'If you could write your own storybook, what would it be about?',
        botVi: 'Nếu được tự viết một cuốn truyện tranh của riêng mình, bạn sẽ viết về điều gì?',
        options: [
          { en: 'A story about exploring space and planets!', vi: 'Một câu chuyện khám phá vũ trụ và các hành tinh!', icon: '🚀', keywords: ['space', 'planet', 'planets', 'star', 'stars', 'galaxy', 'moon'], replyEn: 'Whoa! A cosmic adventure across the stars sounds unforgettable!', replyVi: 'Chà! Một chuyến phiêu lưu vũ trụ xuyên các vì sao nghe thật khó quên!' },
          { en: 'An ocean adventure saving sea animals.', vi: 'Chuyến phiêu lưu đại dương giải cứu sinh vật biển.', icon: '🐳', keywords: ['ocean', 'sea', 'whale', 'turtle', 'fish', 'animal', 'animals'], replyEn: 'Wonderful! Protecting nature and ocean friends is an inspiring theme!', replyVi: 'Tuyệt vời! Bảo vệ thiên nhiên và các bạn biển là chủ đề đầy cảm hứng!' },
          { en: 'A magical forest with talking animals.', vi: 'Một khu rừng phép thuật với các bạn thú biết nói.', icon: '🌲', keywords: ['forest', 'magic', 'magical', 'dragon', 'castle', 'friend'], replyEn: 'I would definitely read that book from cover to cover!', replyVi: 'Tớ chắc chắn sẽ đọc nghiền ngẫm cuốn sách đó từ trang đầu đến trang cuối!' }
        ],
        fallbackReplyEn: 'What an imaginative idea! Every reader can become an author!',
        fallbackReplyVi: 'Ý tưởng thật giàu trí tưởng tượng! Mỗi độc giả đều có thể trở thành tác giả!'
      },
      {
        botEn: 'Thank you for sharing your ideas in our Book Club! What is your takeaway today?',
        botVi: 'Cảm ơn bạn đã chia sẻ ý tưởng trong Câu lạc bộ Sách! Thông điệp bạn tâm đắc hôm nay là gì?',
        options: [
          { en: 'Reading helps us learn new words every day!', vi: 'Đọc sách giúp chúng ta học từ mới mỗi ngày!', icon: '📖', keywords: ['read', 'reading', 'learn', 'words', 'english'], replyEn: 'Spot on! You spoke thoughtfully and fluently — Bravo!', replyVi: 'Chuẩn không cần chỉnh! Bạn diễn đạt thật sâu sắc và trôi chảy — Hoan hô!' },
          { en: 'Be kind, brave, and keep trying!', vi: 'Hãy tử tế, dũng cảm và không ngừng cố gắng!', icon: '🌟', keywords: ['kind', 'brave', 'try', 'trying', 'good'], replyEn: 'A golden motto! Here are your Book Club gold stars!', replyVi: 'Một châm ngôn vàng! Sao vàng Câu lạc bộ Sách dành cho bạn đây!' }
        ],
        fallbackReplyEn: 'Bravo! You are an articulate young storyteller!',
        fallbackReplyVi: 'Hoan hô! Bạn là người kể chuyện trẻ diễn đạt thật mạch lạc!'
      }
    ]
  },
  {
    id: 'talk_dream_trip',
    level: 'B1',
    ageHint: '10–13 tuổi',
    mascot: 'toby',
    mascotName: 'Nhà thám hiểm Toby',
    bg: 'assets/art/books/scene_beach.webp',
    icon: '🧭',
    accent: '#0EA5E9',
    softBg: '#F0F9FF',
    titleVi: 'Chuyến Du Lịch Mơ Ước',
    titleEn: 'My Dream Adventure',
    descVi: 'Lên kế hoạch du lịch biển, núi hoặc khám phá thế giới bằng tiếng Anh.',
    turns: [
      {
        botEn: 'Pack your compass, explorer! If you could travel anywhere in the world, where would you go?',
        botVi: 'Chuẩn bị la bàn nào nhà thám hiểm! Nếu được đi du lịch bất cứ đâu trên thế giới, bạn muốn tới đâu?',
        options: [
          { en: 'I would love to visit a sunny tropical beach!', vi: 'Tớ rất muốn tới một bãi biển nhiệt đới ngập nắng!', icon: '🏖️', keywords: ['beach', 'sea', 'ocean', 'island', 'swim'], replyEn: 'Crystal blue waves and golden sand — count me in!', replyVi: 'Sóng xanh trong vắt và cát vàng — cho tớ đi cùng với nhé!' },
          { en: 'I want to hike up snowy mountains!', vi: 'Tớ muốn leo lên những ngọn núi phủ tuyết!', icon: '⛰️', keywords: ['mountain', 'mountains', 'snow', 'hike', 'forest', 'nature'], replyEn: 'Fresh mountain air and breathtaking views from the summit!', replyVi: 'Không khí núi cao trong lành và khung cảnh đỉnh núi ngoạn mục!' },
          { en: 'I would like to explore a famous city and museums!', vi: 'Tớ muốn khám phá một thành phố nổi tiếng và các bảo tàng!', icon: '🏙️', keywords: ['city', 'museum', 'london', 'japan', 'paris', 'world', 'country'], replyEn: 'Exciting! Visiting museums and tasting new food is unforgettable!', replyVi: 'Thú vị quá! Thăm bảo tàng và nếm thử món ăn mới thật khó quên!' }
        ],
        fallbackReplyEn: 'Ooh, what a dream destination! That sounds amazing!',
        fallbackReplyVi: 'Ồ, đúng là điểm đến trong mơ! Nghe tuyệt vời quá!'
      },
      {
        botEn: 'What are two important things you will pack in your backpack?',
        botVi: 'Hai món đồ quan trọng nhất bạn sẽ bỏ vào ba lô là gì?',
        options: [
          { en: 'A water bottle and a map!', vi: 'Một bình nước và một tấm bản đồ!', icon: '🗺️', keywords: ['water', 'map', 'compass', 'bottle', 'snack', 'food'], replyEn: 'Spoken like a true explorer! Staying hydrated and knowing the trail is key!', replyVi: 'Chuẩn phong thái nhà thám hiểm! Đủ nước và biết đường đi là quan trọng nhất!' },
          { en: 'A camera and my sketchbook!', vi: 'Một chiếc máy ảnh và sổ vẽ!', icon: '📷', keywords: ['camera', 'book', 'sketchbook', 'notebook', 'phone', 'photo'], replyEn: 'Wonderful! You can capture memories and draw everything you discover!', replyVi: 'Tuyệt quá! Bạn có thể lưu giữ kỷ niệm và vẽ lại mọi khám phá!' },
          { en: 'A warm jacket and comfortable shoes!', vi: 'Một chiếc áo khoác ấm và đôi giày êm!', icon: '🥾', keywords: ['jacket', 'shoes', 'clothes', 'hat', 'umbrella'], replyEn: 'Smart planning! Being prepared for any weather makes every trip smoother!', replyVi: 'Chuẩn bị chu đáo quá! Sẵn sàng cho mọi thời tiết giúp chuyến đi suôn sẻ!' }
        ],
        fallbackReplyEn: 'Great packing list! You are totally ready for takeoff!',
        fallbackReplyVi: 'Danh sách đồ đạc chuẩn lắm! Bạn sẵn sàng lên đường rồi!'
      },
      {
        botEn: 'What is the very first thing you want to do when you arrive?',
        botVi: 'Điều đầu tiên bạn muốn làm ngay khi đặt chân tới nơi là gì?',
        options: [
          { en: 'Try the delicious local food!', vi: 'Thử các món ăn địa phương thơm ngon!', icon: '🍜', keywords: ['food', 'eat', 'try', 'taste', 'ice cream'], replyEn: 'Yum! Tasting new dishes is the tastiest way to learn about a culture!', replyVi: 'Ngon quá! Thưởng thức món mới là cách thú vị nhất để hiểu văn hóa!' },
          { en: 'Take photos and explore nature!', vi: 'Chụp ảnh và khám phá thiên nhiên!', icon: '🌿', keywords: ['photo', 'photos', 'explore', 'nature', 'walk', 'swim', 'look'], replyEn: 'Awesome! Discovering hidden trails and wildlife is pure magic!', replyVi: 'Tuyệt vời! Khám phá những lối nhỏ và thiên nhiên hoang dã thật kỳ diệu!' },
          { en: 'Make new friends and practice English!', vi: 'Kết bạn mới và thực hành nói tiếng Anh!', icon: '🌍', keywords: ['friend', 'friends', 'english', 'speak', 'people', 'talk'], replyEn: 'That is the superpower of English — it connects us with friends everywhere!', replyVi: 'Đó chính là siêu năng lực của tiếng Anh — kết nối chúng ta với bạn bè khắp nơi!' }
        ],
        fallbackReplyEn: 'I love your adventurous spirit! That will be a blast!',
        fallbackReplyVi: 'Tớ rất thích tinh thần phiêu lưu của bạn! Chắc chắn sẽ vui nổ trời!'
      },
      {
        botEn: 'Bon voyage, explorer! Ready to collect your adventure stars?',
        botVi: 'Thượng lộ bình an nhé nhà thám hiểm! Sẵn sàng nhận sao phiêu lưu chưa?',
        options: [
          { en: 'Yes! Let the adventure begin!', vi: 'Sẵn sàng! Bắt đầu cuộc phiêu lưu thôi!', icon: '🚀', keywords: ['yes', 'adventure', 'ready', 'go'], replyEn: 'Hooray! Your fluent English unlocked shiny gold stars!', replyVi: 'Hoan hô! Khả năng nói tiếng Anh trôi chảy của bạn đã mở khóa sao vàng!' },
          { en: 'Thank you, Toby! That was awesome!', vi: 'Cảm ơn Toby! Cuộc trò chuyện tuyệt lắm!', icon: '🦊', keywords: ['thank', 'thanks', 'toby', 'awesome', 'great'], replyEn: 'Anytime, fellow traveler! See you on our next journey!', replyVi: 'Lúc nào cũng sẵn lòng nhé bạn đồng hành! Hẹn gặp ở hành trình tiếp theo!' }
        ],
        fallbackReplyEn: 'Fantastic job! You are ready to explore the world in English!',
        fallbackReplyVi: 'Xuất sắc! Bạn đã sẵn sàng khám phá thế giới bằng tiếng Anh rồi!'
      }
    ]
  },
  {
    id: 'talk_family_home',
    level: 'Pre-A1',
    ageHint: '3–6 tuổi',
    mascot: 'lulu',
    mascotName: 'Thỏ Lulu',
    bg: 'assets/art/books/scene_cottage.webp',
    icon: '👨‍👩‍👧‍👦',
    accent: '#EC4899',
    softBg: '#FCE7F3',
    titleVi: 'Gia Đình Yêu Thương Của Bé',
    titleEn: 'My Loving Family',
    descVi: 'Kể cho Thỏ Lulu nghe về bố, mẹ, anh chị em và hoạt động vui ở nhà.',
    turns: [
      {
        botEn: 'Welcome to my cozy cottage! Who is in your family?',
        botVi: 'Chào mừng đến ngôi nhà nhỏ ấm áp của tớ! Gia đình bạn có những ai nào?',
        options: [
          { en: 'My mom, my dad, and me!', vi: 'Có mẹ, bố và tớ!', icon: '👨‍👩‍👧', keywords: ['mom', 'mother', 'dad', 'father', 'me', 'family'], replyEn: 'Aww, what a sweet and happy family!', replyVi: 'Ôi, một gia đình thật ngọt ngào và hạnh phúc!' },
          { en: 'I have a brother and a sister!', vi: 'Tớ có anh/em trai và chị/em gái!', icon: '👫', keywords: ['brother', 'sister', 'baby', 'grandma', 'grandpa'], replyEn: 'Yay! Having siblings to play with is so much fun!', replyVi: 'Hoan hô! Có anh chị em chơi cùng vui lắm đấy!' },
          { en: 'I live with my parents and grandparents!', vi: 'Tớ sống cùng bố mẹ và ông bà!', icon: '🏡', keywords: ['parents', 'grandma', 'grandpa', 'grandparents', 'live'], replyEn: 'How wonderful! Big families give the warmest hugs!', replyVi: 'Tuyệt quá! Đại gia đình luôn có những cái ôm ấm áp nhất!' }
        ],
        fallbackReplyEn: 'Your family sounds so loving and kind!',
        fallbackReplyVi: 'Gia đình của bạn nghe thật ấm áp và yêu thương!'
      },
      {
        botEn: 'What do you like doing with your mom or dad at home?',
        botVi: 'Ở nhà bạn thích làm gì cùng bố hoặc mẹ nhất?',
        options: [
          { en: 'We read picture books together!', vi: 'Chúng tớ cùng đọc truyện tranh!', icon: '📖', keywords: ['read', 'book', 'books', 'story', 'stories'], replyEn: 'Bedtime stories are my favorite part of the day!', replyVi: 'Đọc truyện trước giờ ngủ là khoảnh khắc tớ thích nhất trong ngày!' },
          { en: 'We cook yummy food in the kitchen!', vi: 'Chúng tớ nấu món ngon trong bếp!', icon: '🍳', keywords: ['cook', 'eat', 'kitchen', 'cake', 'food'], replyEn: 'Yum! Helping in the kitchen makes food taste even better!', replyVi: 'Ngon quá! Phụ giúp trong bếp làm món ăn càng ngon hơn!' },
          { en: 'We play games and sing songs!', vi: 'Chúng tớ chơi trò chơi và hát vang!', icon: '🎶', keywords: ['play', 'game', 'games', 'sing', 'song'], replyEn: 'Haha, singing and laughing together makes a happy home!', replyVi: 'Haha, ca hát và cười đùa cùng nhau làm ngôi nhà ngập niềm vui!' }
        ],
        fallbackReplyEn: 'Spending time together at home is the best!',
        fallbackReplyVi: 'Quây quần bên nhau ở nhà là tuyệt nhất!'
      },
      {
        botEn: 'How do you help your family tidy up your room?',
        botVi: 'Bạn thường giúp gia đình dọn phòng gọn gàng như thế nào?',
        options: [
          { en: 'I put away my toys!', vi: 'Tớ tự cất gọn đồ chơi!', icon: '🧸', keywords: ['toy', 'toys', 'put', 'box', 'clean'], replyEn: 'Good job! Putting toys in the basket is super helpful!', replyVi: 'Giỏi lắm! Cất đồ chơi vào giỏ giúp nhà cửa gọn tinh tươm!' },
          { en: 'I make my bed every morning!', vi: 'Tớ tự gấp chăn mỗi sáng!', icon: '🛏️', keywords: ['bed', 'morning', 'fold', 'blanket'], replyEn: 'Wow, you are so independent and grown-up!', replyVi: 'Chà, bạn thật tự lập và chững chạc quá!' },
          { en: 'I sweep the floor with Mom!', vi: 'Tớ quét nhà cùng mẹ!', icon: '🧹', keywords: ['sweep', 'floor', 'wash', 'help', 'mom'], replyEn: 'Teamwork makes the whole house sparkle!', replyVi: 'Làm việc cùng nhau giúp cả ngôi nhà sáng bóng!' }
        ],
        fallbackReplyEn: 'What a helpful little superstar you are!',
        fallbackReplyVi: 'Bạn đúng là một siêu sao nhí chăm ngoan!'
      },
      {
        botEn: 'What sweet words can we say to our family tonight?',
        botVi: 'Tối nay chúng mình có thể nói câu ngọt ngào gì với gia đình nhỉ?',
        options: [
          { en: 'I love you, Mom and Dad!', vi: 'Con yêu bố mẹ nhiều lắm!', icon: '❤️', keywords: ['love', 'mom', 'dad', 'family'], replyEn: 'Aww, that will make them smile from ear to ear! Gold stars for you!', replyVi: 'Ôi, câu nói ấy sẽ làm bố mẹ cười tít mắt đấy! Tặng bạn sao vàng nhé!' },
          { en: 'Good night! Sweet dreams!', vi: 'Chúc cả nhà ngủ ngon và mơ đẹp!', icon: '🌙', keywords: ['night', 'good', 'sleep', 'dream', 'dreams'], replyEn: 'Good night, sweet friend! You spoke English beautifully!', replyVi: 'Chúc ngủ ngon nhé bạn nhỏ! Bạn nói tiếng Anh hay lắm!' }
        ],
        fallbackReplyEn: 'So sweet! Your family will be super proud of your English!',
        fallbackReplyVi: 'Ngọt ngào quá! Gia đình chắc chắn rất tự hào về tiếng Anh của bạn!'
      }
    ]
  },
  {
    id: 'talk_colors_toys',
    level: 'Pre-A1',
    ageHint: '3–6 tuổi',
    mascot: 'toby',
    mascotName: 'Cáo Toby',
    bg: 'assets/art/painted_bg_montessori.webp',
    icon: '🧸',
    accent: '#8B5CF6',
    softBg: '#F3E8FF',
    titleVi: 'Đồ Chơi & Màu Sắc Quanh Bé',
    titleEn: 'Toys & Bright Colors',
    descVi: 'Chọn món đồ chơi yêu thích, gọi tên màu sắc và tập đếm cùng Toby.',
    turns: [
      {
        botEn: 'Look at our toy shelf! Which toy do you want to play with?',
        botVi: 'Nhìn kệ đồ chơi của chúng mình kìa! Bạn muốn chơi món nào?',
        options: [
          { en: 'I want the teddy bear!', vi: 'Tớ muốn bạn gấu bông!', icon: '🧸', keywords: ['teddy', 'bear', 'doll'], replyEn: 'So soft and cuddly! This teddy bear loves hugs!', replyVi: 'Mềm mại đáng yêu quá! Bạn gấu bông này thích ôm lắm!' },
          { en: 'Let us play with the toy car!', vi: 'Cùng chơi xe ô tô đồ chơi nhé!', icon: '🚗', keywords: ['car', 'train', 'truck', 'bus'], replyEn: 'Vroom, vroom! That fast little car is ready to race!', replyVi: 'Bíp bíp! Chiếc xe nhỏ chạy nhanh sẵn sàng đua rồi!' },
          { en: 'I like building blocks!', vi: 'Tớ thích xếp hình khối gỗ!', icon: '🧱', keywords: ['block', 'blocks', 'puzzle', 'robot', 'ball'], replyEn: 'Awesome! Let us build a tall castle together!', replyVi: 'Tuyệt vời! Cùng xây một tòa lâu đài thật cao nhé!' }
        ],
        fallbackReplyEn: 'Yay! That is a super fun toy!',
        fallbackReplyVi: 'Hoan hô! Món đồ chơi đó vui cực kỳ!'
      },
      {
        botEn: 'What color is your favorite toy?',
        botVi: 'Món đồ chơi yêu thích của bạn có màu gì thế?',
        options: [
          { en: 'It is bright yellow!', vi: 'Nó có màu vàng tươi!', icon: '🟡', keywords: ['yellow', 'gold', 'orange'], replyEn: 'Sunny yellow! Just like warm sunshine!', replyVi: 'Màu vàng tươi! Giống hệt ánh nắng ấm áp!' },
          { en: 'It is blue and white!', vi: 'Nó màu xanh dương và trắng!', icon: '🔵', keywords: ['blue', 'white', 'green'], replyEn: 'Cool colors! Like white clouds in the blue sky!', replyVi: 'Màu mát mắt quá! Như mây trắng trên bầu trời xanh!' },
          { en: 'It is red and purple!', vi: 'Nó màu đỏ và tím!', icon: '🟣', keywords: ['red', 'purple', 'pink', 'rainbow'], replyEn: 'Wow, colorful and magical like a rainbow!', replyVi: 'Chà, rực rỡ như cầu vồng vậy!' }
        ],
        fallbackReplyEn: 'Ooh, what a wonderful color!',
        fallbackReplyVi: 'Ồ, màu sắc đẹp tuyệt vời!'
      },
      {
        botEn: 'Can you count the balls on the rug with me? One, two...',
        botVi: 'Bạn đếm bóng trên thảm cùng tớ nhé? Một, hai...',
        options: [
          { en: 'One, two, three, four!', vi: 'Một, hai, ba, bốn!', icon: '4️⃣', keywords: ['one', 'two', 'three', 'four', '4'], replyEn: 'Spot on! Four bouncy balls on the rug!', replyVi: 'Chuẩn luôn! Bốn quả bóng nảy tưng tưng trên thảm!' },
          { en: 'Three, four, five!', vi: 'Ba, bốn, năm!', icon: '5️⃣', keywords: ['three', 'four', 'five', '5'], replyEn: 'High five! You count in English like a pro!', replyVi: 'Đập tay nào! Bạn đếm tiếng Anh siêu quá!' }
        ],
        fallbackReplyEn: 'Great counting! Every number sounded clear!',
        fallbackReplyVi: 'Đếm giỏi lắm! Từng con số đều rất rõ ràng!'
      },
      {
        botEn: 'Can we share our toys with Lulu too?',
        botVi: 'Chúng mình cùng chia sẻ đồ chơi với bạn Lulu nữa nhé?',
        options: [
          { en: 'Yes! Sharing is fun!', vi: 'Đồng ý! Chia sẻ vui lắm!', icon: '🤗', keywords: ['yes', 'share', 'sharing', 'fun', 'sure'], replyEn: 'You have the kindest heart! Here are your shiny stars!', replyVi: 'Bạn có trái tim thật tốt bụng! Tặng bạn những ngôi sao lấp lánh!' },
          { en: 'Here you go, Lulu! Let us play!', vi: 'Của cậu đây Lulu! Cùng chơi nào!', icon: '🌟', keywords: ['here', 'play', 'lulu', 'together'], replyEn: 'Hooray! Playing together makes everyone happy!', replyVi: 'Hoan hô! Chơi cùng nhau làm ai cũng vui vẻ!' }
        ],
        fallbackReplyEn: 'Thank you for sharing and speaking English so well!',
        fallbackReplyVi: 'Cảm ơn bạn đã biết sẻ chia và nói tiếng Anh thật giỏi!'
      }
    ]
  },
  {
    id: 'talk_morning_routine',
    level: 'A1',
    ageHint: '6–8 tuổi',
    mascot: 'leo',
    mascotName: 'Sư tử Leo',
    bg: 'assets/art/books/scene_hills.webp',
    icon: '☀️',
    accent: '#F59E0B',
    softBg: '#FEF3C7',
    titleVi: 'Một Buổi Sáng Tự Lập',
    titleEn: 'My Morning Routine',
    descVi: 'Kể về giờ thức dậy, đánh răng rửa mặt, ăn sáng và chuẩn bị đi học.',
    turns: [
      {
        botEn: 'Rise and shine! What time do you usually wake up in the morning?',
        botVi: 'Dậy thôi nào! Buổi sáng bạn thường thức dậy lúc mấy giờ?',
        options: [
          { en: 'I wake up at six thirty.', vi: 'Tớ thức dậy lúc 6 giờ rưỡi.', icon: '⏰', keywords: ['six', '6', 'thirty', 'early', 'wake'], replyEn: 'Wow, an early bird! The morning air is so fresh at six thirty!', replyVi: 'Chà, dậy sớm thế! Không khí lúc 6 rưỡi sáng thật trong lành!' },
          { en: 'I get up at seven o’clock.', vi: 'Tớ dậy lúc 7 giờ đúng.', icon: '🌤️', keywords: ['seven', '7', 'clock', 'get'], replyEn: 'Seven o’clock is a great time to start a bright new day!', replyVi: '7 giờ là khung giờ tuyệt đẹp để bắt đầu ngày mới!' },
          { en: 'On weekends, I wake up at eight!', vi: 'Cuối tuần tớ dậy lúc 8 giờ!', icon: '😊', keywords: ['eight', '8', 'weekend', 'sunday'], replyEn: 'Haha, sleeping in a little on weekends feels wonderful!', replyVi: 'Haha, cuối tuần ngủ thêm một chút thật sảng khoái!' }
        ],
        fallbackReplyEn: 'Great! Starting the morning with energy is awesome!',
        fallbackReplyVi: 'Tuyệt lắm! Bắt đầu buổi sáng đầy năng lượng thật thích!'
      },
      {
        botEn: 'What do you do right after you get out of bed?',
        botVi: 'Ngay sau khi bước ra khỏi giường, bạn làm gì đầu tiên?',
        options: [
          { en: 'I brush my teeth and wash my face.', vi: 'Tớ đánh răng và rửa mặt.', icon: '🪥', keywords: ['brush', 'teeth', 'wash', 'face'], replyEn: 'Sparkling clean teeth and a fresh face — awesome habit!', replyVi: 'Hàm răng trắng sạch và khuôn mặt tỉnh táo — thói quen xịn quá!' },
          { en: 'I make my bed and do morning stretches.', vi: 'Tớ gấp chăn gối và tập thể dục nhẹ.', icon: '🤸', keywords: ['make', 'bed', 'stretch', 'exercise'], replyEn: 'Stretching wakes up every muscle! I love stretching my paws too!', replyVi: 'Vươn vai giúp đánh thức cơ thể! Tớ cũng thích duỗi chân lắm!' }
        ],
        fallbackReplyEn: 'That is a super healthy morning habit!',
        fallbackReplyVi: 'Đó là một thói quen buổi sáng cực kỳ lành mạnh!'
      },
      {
        botEn: 'Yum, breakfast time! What do you like to eat and drink for breakfast?',
        botVi: 'Đến giờ ăn sáng rồi! Bạn thích ăn và uống gì vào bữa sáng?',
        options: [
          { en: 'I eat bread with eggs and drink warm milk.', vi: 'Tớ ăn bánh mì trứng và uống sữa ấm.', icon: '🥛', keywords: ['bread', 'egg', 'eggs', 'milk'], replyEn: 'Nutritious and delicious! That gives you lots of brain power!', replyVi: 'Đủ chất và ngon miệng quá! Bữa sáng ấy tiếp thêm bao nhiêu năng lượng!' },
          { en: 'I love a warm bowl of noodles!', vi: 'Tớ thích một bát phở/mì nóng hổi!', icon: '🍜', keywords: ['noodle', 'noodles', 'pho', 'rice', 'soup'], replyEn: 'Ooh, warm noodles in the morning are unbeatable!', replyVi: 'Ồ, một bát mì/phở ấm buổi sáng thì ngon hết sảy!' },
          { en: 'I eat cereal and fresh fruit.', vi: 'Tớ ăn ngũ cốc và trái cây tươi.', icon: '🥣', keywords: ['cereal', 'fruit', 'banana', 'apple', 'juice'], replyEn: 'Crunchy and sweet! Vitamins help you shine at school!', replyVi: 'Giòn tan và ngọt lành! Vitamin giúp bạn học thật tập trung!' }
        ],
        fallbackReplyEn: 'What a tasty breakfast to fuel your day!',
        fallbackReplyVi: 'Bữa sáng ngon tuyệt để nạp năng lượng cho cả ngày!'
      },
      {
        botEn: 'How do you go to school after breakfast?',
        botVi: 'Ăn sáng xong, bạn đến trường bằng phương tiện gì?',
        options: [
          { en: 'My dad takes me by motorbike or car.', vi: 'Bố chở tớ bằng xe máy hoặc ô tô.', icon: '🛵', keywords: ['dad', 'mom', 'motorbike', 'car', 'bike'], replyEn: 'Put on your helmet and have a super day at school!', replyVi: 'Đội mũ bảo hiểm cẩn thận và chúc bạn một ngày đi học thật vui nhé!' },
          { en: 'I walk or ride my bicycle to school!', vi: 'Tớ đi bộ hoặc đạp xe tới trường!', icon: '🚲', keywords: ['walk', 'bicycle', 'bus', 'foot'], replyEn: 'Healthy and eco-friendly! High five for your great English!', replyVi: 'Vừa khỏe vừa bảo vệ môi trường! Đập tay khen tiếng Anh siêu chuẩn của bạn!' }
        ],
        fallbackReplyEn: 'Have an amazing day at school! You earned gold stars!',
        fallbackReplyVi: 'Chúc bạn một ngày học thật vui! Bạn nhận được sao vàng rồi!'
      }
    ]
  },
  {
    id: 'talk_doctor_visit',
    level: 'A1',
    ageHint: '6–8 tuổi',
    mascot: 'mimi',
    mascotName: 'Bác sĩ Gấu Mimi',
    bg: 'assets/art/books/scene_valley_green.webp',
    icon: '🩺',
    accent: '#14B8A6',
    softBg: '#CCFBF1',
    titleVi: 'Khám Sức Khỏe Cùng Bác Sĩ Mimi',
    titleEn: 'Healthy Checkup with Dr. Mimi',
    descVi: 'Mô tả triệu chứng cảm nhẹ và học cách giữ cơ thể khỏe mạnh.',
    turns: [
      {
        botEn: 'Hello! Welcome to my friendly clinic. How are you feeling today?',
        botVi: 'Xin chào! Chào mừng tới phòng khám thân thiện của tớ. Hôm nay bạn thấy trong người thế nào?',
        options: [
          { en: 'I have a little cough and a runny nose.', vi: 'Tớ hơi ho và sổ mũi một chút.', icon: '🤧', keywords: ['cough', 'nose', 'cold', 'sneeze'], replyEn: 'Oh dear, let me check! Don’t worry, you will feel better soon.', replyVi: 'Ồ, để bác sĩ kiểm tra nhé! Đừng lo, bạn sẽ nhanh khỏe lại thôi.' },
          { en: 'My throat feels a bit sore.', vi: 'Cổ họng của tớ hơi đau rát.', icon: '🧣', keywords: ['throat', 'sore', 'hurt', 'fever', 'tired'], replyEn: 'Thank you for telling me clearly! Warm honey water will soothe your throat.', replyVi: 'Cảm ơn bạn đã mô tả rõ nhé! Nước ấm mật ong sẽ làm dịu cổ họng đấy.' },
          { en: 'I feel healthy! I am here for a checkup.', vi: 'Tớ thấy khỏe! Tớ đến khám định kỳ thôi.', icon: '💪', keywords: ['healthy', 'good', 'strong', 'fine', 'checkup'], replyEn: 'Wonderful! Regular checkups keep strong kids growing tall!', replyVi: 'Tuyệt quá! Khám sức khỏe đều đặn giúp bạn luôn cao lớn khỏe mạnh!' }
        ],
        fallbackReplyEn: 'Thank you for sharing! Let us take good care of your health.',
        fallbackReplyVi: 'Cảm ơn bạn nhé! Chúng mình cùng chăm sóc sức khỏe thật tốt nào.'
      },
      {
        botEn: 'Open wide and say "Ahhh"! Did you drink enough water today?',
        botVi: 'Há miệng to nói "Aaaa" nào! Hôm nay bạn đã uống đủ nước chưa?',
        options: [
          { en: 'Yes, I drank four glasses of water!', vi: 'Rồi ạ, tớ đã uống 4 cốc nước!', icon: '💧', keywords: ['yes', 'water', 'drink', 'drank', 'four', 'cup'], replyEn: 'Bravo! Drinking clean water helps your body stay strong!', replyVi: 'Giỏi quá! Uống đủ nước sạch giúp cơ thể luôn dẻo dai!' },
          { en: 'Only a little. I will drink more warm water!', vi: 'Mới một ít thôi ạ. Tớ sẽ uống thêm nước ấm!', icon: '🍵', keywords: ['little', 'more', 'warm', 'will'], replyEn: 'Good promise! Sipping warm water all day works wonders!', replyVi: 'Hứa ngoan lắm! Uống từng ngụm nước ấm cả ngày rất tốt đấy!' }
        ],
        fallbackReplyEn: 'Remember to drink plenty of warm water today!',
        fallbackReplyVi: 'Nhớ uống đầy đủ nước ấm hôm nay nhé!'
      },
      {
        botEn: 'What healthy foods help our body fight germs?',
        botVi: 'Những món ăn lành mạnh nào giúp cơ thể chúng mình tăng sức đề kháng nhỉ?',
        options: [
          { en: 'Oranges, apples, and green vegetables!', vi: 'Cam, táo và các loại rau xanh!', icon: '🍊', keywords: ['orange', 'oranges', 'apple', 'vegetable', 'vegetables', 'fruit'], replyEn: '100% right! Vitamin C in oranges and veggies is a superhero shield!', replyVi: 'Chuẩn 100%! Vitamin C trong cam và rau xanh là chiếc khiên siêu anh hùng!' },
          { en: 'Warm soup, milk, and eggs!', vi: 'Súp nóng, sữa và trứng!', icon: '🍲', keywords: ['soup', 'milk', 'egg', 'eggs', 'fish'], replyEn: 'Delicious and full of protein! Doctor Mimi approves!', replyVi: 'Vừa ngon vừa giàu đạm! Bác sĩ Mimi khen ngợi 10 điểm!' }
        ],
        fallbackReplyEn: 'Great choice! Fresh fruits and warm meals keep us strong!',
        fallbackReplyVi: 'Lựa chọn tuyệt vời! Trái cây tươi và bữa ăn ấm giúp cơ thể khỏe khoắn!'
      },
      {
        botEn: 'Checkup finished! You are a brave patient. What will you do before eating?',
        botVi: 'Khám xong rồi! Bạn là bệnh nhân rất dũng cảm. Trước khi ăn bạn sẽ nhớ làm gì nào?',
        options: [
          { en: 'I will wash my hands with soap!', vi: 'Tớ sẽ rửa tay sạch bằng xà phòng!', icon: '🧼', keywords: ['wash', 'hand', 'hands', 'soap', 'clean'], replyEn: 'Gold star answer! Clean hands keep everyone healthy and happy!', replyVi: 'Câu trả lời xứng đáng sao vàng! Đôi tay sạch giúp cả nhà luôn khỏe!' },
          { en: 'Wash my hands and sleep early tonight!', vi: 'Rửa tay sạch và đi ngủ sớm tối nay!', icon: '🌟', keywords: ['sleep', 'early', 'rest', 'wash'], replyEn: 'Doctor Mimi gives you an A+ and shiny gold stars!', replyVi: 'Bác sĩ Mimi chấm điểm A+ và tặng bạn sao vàng lấp lánh!' }
        ],
        fallbackReplyEn: 'Awesome! Stay healthy and keep speaking great English!',
        fallbackReplyVi: 'Tuyệt lắm! Luôn khỏe mạnh và nói tiếng Anh thật giỏi nhé!'
      }
    ]
  },
  {
    id: 'talk_city_directions',
    level: 'A2',
    ageHint: '8–11 tuổi',
    mascot: 'toby',
    mascotName: 'Hướng dẫn viên Toby',
    bg: 'assets/art/books/scene_path.webp',
    icon: '🗺️',
    accent: '#2563EB',
    softBg: '#DBEAFE',
    titleVi: 'Hỏi Đường & Khám Phá Phố Thị',
    titleEn: 'Around the Town',
    descVi: 'Luyện hỏi và chỉ đường lịch sự tới thư viện, công viên và hiệu sách.',
    turns: [
      {
        botEn: 'Hello! I am new in town. Excuse me, where is the city library?',
        botVi: 'Xin chào! Tớ mới tới thị trấn này. Cho tớ hỏi thăm thư viện thành phố ở đâu nhỉ?',
        options: [
          { en: 'Go straight ahead and turn left at the park.', vi: 'Bạn đi thẳng rồi rẽ trái ở chỗ công viên nhé.', icon: '⬅️', keywords: ['straight', 'left', 'park', 'turn', 'street'], replyEn: 'Go straight and turn left at the park — got it! Thank you!', replyVi: 'Đi thẳng rồi rẽ trái ở công viên — tớ nhớ rồi! Cảm ơn bạn!' },
          { en: 'It is across from the school, next to the bakery.', vi: 'Nó nằm đối diện trường học, cạnh tiệm bánh.', icon: '🏫', keywords: ['across', 'next', 'school', 'bakery', 'near'], replyEn: 'Oh, right next to the bakery! That is super easy to find!', replyVi: 'Ồ, ngay cạnh tiệm bánh! Thế thì dễ tìm quá!' }
        ],
        fallbackReplyEn: 'Thank you for the clear directions!',
        fallbackReplyVi: 'Cảm ơn bạn đã chỉ đường thật rõ ràng!'
      },
      {
        botEn: 'Is it far from here, or can I walk there?',
        botVi: 'Từ đây tới đó có xa không, hay tớ có thể đi bộ được?',
        options: [
          { en: 'It is quite close. It takes only five minutes on foot.', vi: 'Khá gần thôi. Đi bộ chỉ mất khoảng 5 phút.', icon: '🚶', keywords: ['close', 'five', 'minutes', 'walk', 'foot', 'near'], replyEn: 'Only five minutes on foot! Walking is great on a sunny day!', replyVi: 'Chỉ 5 phút đi bộ thôi à! Trời nắng đẹp đi bộ thích lắm!' },
          { en: 'You can take bus number three for two stops.', vi: 'Bạn có thể bắt xe buýt số 3 đi 2 trạm.', icon: '🚌', keywords: ['bus', 'bike', 'far', 'stop', 'stops'], replyEn: 'Bus number three for two stops — super helpful tip!', replyVi: 'Xe buýt số 3 đi 2 trạm — mẹo hữu ích quá!' }
        ],
        fallbackReplyEn: 'Good to know! That makes my trip much easier!',
        fallbackReplyVi: 'Biết vậy tiện quá! Chuyến đi của tớ dễ hơn nhiều rồi!'
      },
      {
        botEn: 'What is your favorite place to visit in your neighborhood on weekends?',
        botVi: 'Cuối tuần bạn thích ghé thăm địa điểm nào nhất trong khu phố của mình?',
        options: [
          { en: 'I love going to the bookstore and the park!', vi: 'Tớ rất thích tới hiệu sách và công viên!', icon: '📚', keywords: ['bookstore', 'library', 'park', 'playground'], replyEn: 'New books and green trees — what a relaxing weekend!', replyVi: 'Sách mới và hàng cây xanh — một cuối tuần thư giãn tuyệt vời!' },
          { en: 'I enjoy visiting the science museum with my friends.', vi: 'Tớ thích đi bảo tàng khoa học cùng các bạn.', icon: '🏛️', keywords: ['museum', 'cinema', 'zoo', 'pool', 'sports', 'friends'], replyEn: 'Cool! Science museums have so many hands-on experiments!', replyVi: 'Hay quá! Bảo tàng khoa học có bao nhiêu thí nghiệm thú vị!' }
        ],
        fallbackReplyEn: 'Your neighborhood sounds lively and wonderful!',
        fallbackReplyVi: 'Khu phố của bạn nghe nhộn nhịp và đáng sống quá!'
      },
      {
        botEn: 'Thank you so much for being my town guide today!',
        botVi: 'Cảm ơn bạn rất nhiều vì đã làm hướng dẫn viên cho tớ hôm nay!',
        options: [
          { en: 'You are welcome! Enjoy exploring our town!', vi: 'Không có gì đâu! Chúc bạn khám phá thị trấn thật vui!', icon: '🌟', keywords: ['welcome', 'enjoy', 'town', 'have', 'nice'], replyEn: 'You gave directions like a native speaker! Stars unlocked!', replyVi: 'Bạn chỉ đường tự nhiên như người bản xứ vậy! Mở khóa sao vàng!' },
          { en: 'My pleasure! Have a great day, Toby!', vi: 'Rất vui được giúp bạn! Chúc một ngày tốt lành nhé Toby!', icon: '🦊', keywords: ['pleasure', 'great', 'day', 'bye'], replyEn: 'See you at the library soon, superstar!', replyVi: 'Hẹn gặp lại bạn ở thư viện nhé siêu sao nhỏ!' }
        ],
        fallbackReplyEn: 'Amazing job! Thank you, my friendly guide!',
        fallbackReplyVi: 'Xuất sắc! Cảm ơn người bạn hướng dẫn thân thiện nhé!'
      }
    ]
  },
  {
    id: 'talk_eco_science',
    level: 'B1',
    ageHint: '10–14 tuổi',
    mascot: 'mimi',
    mascotName: 'Nhà khoa học Mimi',
    bg: 'assets/art/books/scene_forest.webp',
    icon: '🌿',
    accent: '#059669',
    softBg: '#ECFDF5',
    titleVi: 'Dự Án Khoa Học & Bảo Vệ Trái Đất',
    titleEn: 'Eco-Science Project',
    descVi: 'Thảo luận giải pháp giảm rác thải nhựa, tiết kiệm năng lượng và trồng cây.',
    turns: [
      {
        botEn: 'Welcome to our Eco-Science Lab! Our school wants to reduce plastic waste. What practical idea should we try first?',
        botVi: 'Chào mừng tới Phòng thí nghiệm Xanh! Trường mình muốn giảm rác thải nhựa. Chúng ta nên thử ý tưởng thiết thực nào trước?',
        options: [
          { en: 'Everyone can bring a reusable water bottle instead of plastic cups.', vi: 'Mọi người có thể mang bình nước cá nhân thay vì dùng cốc nhựa.', icon: '🍶', keywords: ['reusable', 'bottle', 'plastic', 'cup', 'water'], replyEn: 'Brilliant! One reusable bottle can replace hundreds of single-use cups every year!', replyVi: 'Xuất sắc! Một bình cá nhân có thể thay thế hàng trăm cốc nhựa dùng một lần mỗi năm!' },
          { en: 'We should use cloth bags and set up recycling bins in each classroom.', vi: 'Chúng ta nên dùng túi vải và đặt thùng phân loại rác ở mỗi lớp.', icon: '♻️', keywords: ['recycle', 'recycling', 'bag', 'bags', 'bin', 'bins', 'sort'], replyEn: 'Smart thinking! Sorting paper, plastic, and cans makes recycling much more effective!', replyVi: 'Tư duy rất thông minh! Phân loại giấy, nhựa và lon giúp tái chế hiệu quả hơn hẳn!' }
        ],
        fallbackReplyEn: 'That is a very practical environmental solution!',
        fallbackReplyVi: 'Đó là một giải pháp bảo vệ môi trường rất thiết thực!'
      },
      {
        botEn: 'How can students save electricity and energy at home and at school?',
        botVi: 'Học sinh có thể tiết kiệm điện và năng lượng ở nhà cũng như ở trường bằng cách nào?',
        options: [
          { en: 'We should turn off lights and fans whenever we leave a room.', vi: 'Chúng ta nên tắt đèn và quạt mỗi khi ra khỏi phòng.', icon: '💡', keywords: ['turn', 'off', 'light', 'lights', 'fan', 'save', 'energy'], replyEn: 'Simple Habits, Big Impact! Saving electricity reduces carbon emissions too.', replyVi: 'Thói quen nhỏ, tác động lớn! Tiết kiệm điện cũng giúp giảm khí thải carbon.' },
          { en: 'We can use natural sunlight during the day and ride bicycles.', vi: 'Chúng ta có thể tận dụng ánh sáng tự nhiên ban ngày và đi xe đạp.', icon: '☀️', keywords: ['sunlight', 'natural', 'solar', 'bicycle', 'walk'], replyEn: 'Wonderful! Clean solar light and cycling keep both our planet and bodies healthy!', replyVi: 'Tuyệt vời! Ánh sáng tự nhiên và đạp xe giúp cả hành tinh lẫn cơ thể khỏe mạnh!' }
        ],
        fallbackReplyEn: 'Great point! Every kilowatt saved helps protect our planet.',
        fallbackReplyVi: 'Ý kiến rất hay! Mỗi số điện tiết kiệm đều góp phần bảo vệ hành tinh.'
      },
      {
        botEn: 'Why are trees and forests so important for wildlife and our climate?',
        botVi: 'Vì sao cây xanh và rừng lại quan trọng đến vậy đối với động vật hoang dã và khí hậu?',
        options: [
          { en: 'Trees absorb carbon dioxide, produce oxygen, and cool the air.', vi: 'Cây hấp thụ khí CO2, tạo ra oxy và làm mát bầu không khí.', icon: '🌳', keywords: ['oxygen', 'carbon', 'air', 'cool', 'absorb', 'clean'], replyEn: 'Spoken like a true scientist! Forests are the green lungs of the Earth!', replyVi: 'Chuẩn phong thái nhà khoa học! Rừng chính là lá phổi xanh của Trái Đất!' },
          { en: 'Forests provide shelter and food for thousands of species.', vi: 'Rừng cung cấp nơi trú ẩn và thức ăn cho hàng ngàn loài sinh vật.', icon: '🦋', keywords: ['shelter', 'home', 'animals', 'species', 'wildlife', 'food', 'habitat'], replyEn: 'Exactly! Protecting habitats keeps the entire ecosystem balanced.', replyVi: 'Chính xác! Bảo vệ môi trường sống giúp toàn bộ hệ sinh thái cân bằng.' }
        ],
        fallbackReplyEn: 'Spot on! Trees are essential for all living things on Earth.',
        fallbackReplyVi: 'Chính xác! Cây xanh vô cùng thiết yếu với mọi sự sống trên Trái Đất.'
      },
      {
        botEn: 'Let us create a catchy English slogan for our Green School Poster! Which one do you like?',
        botVi: 'Hãy chọn một khẩu hiệu tiếng Anh thật ấn tượng cho áp phích Trường Học Xanh nhé!',
        options: [
          { en: 'Small actions today create a greener tomorrow!', vi: 'Hành động nhỏ hôm nay kiến tạo ngày mai xanh hơn!', icon: '🌍', keywords: ['small', 'action', 'actions', 'greener', 'tomorrow', 'green'], replyEn: 'Inspiring slogan! Our Eco-Science project wins first prize and gold stars!', replyVi: 'Khẩu hiệu truyền cảm hứng quá! Dự án của chúng mình xứng đáng giải Nhất và sao vàng!' },
          { en: 'Protect nature, protect our future!', vi: 'Bảo vệ thiên nhiên là bảo vệ tương lai của chúng ta!', icon: '🌱', keywords: ['protect', 'nature', 'future', 'earth', 'planet'], replyEn: 'Short, powerful, and memorable! Bravo, young eco-leader!', replyVi: 'Ngắn gọn, mạnh mẽ và dễ nhớ! Hoan hô thủ lĩnh xanh nhí!' }
        ],
        fallbackReplyEn: 'Awesome slogan! Your B1 English communication is top-notch!',
        fallbackReplyVi: 'Khẩu hiệu tuyệt lắm! Khả năng giao tiếp tiếng Anh B1 của bạn xuất sắc!'
      }
    ]
  },
  {
    id: 'talk_debate_ai',
    level: 'B2',
    ageHint: '11–15+ tuổi',
    mascot: 'toby',
    mascotName: 'Điều phối viên Toby',
    bg: 'assets/art/books/scene_night.webp',
    icon: '🧠',
    accent: '#6366F1',
    softBg: '#EEF2FF',
    titleVi: 'Tranh Luận: Công Nghệ & Tương Lai Học Tập',
    titleEn: 'Debate: Technology & Learning',
    descVi: 'Rèn tư duy phản biện B2: nêu lập luận, ưu nhược điểm của AI và cách dùng công nghệ thông minh.',
    turns: [
      {
        botEn: 'Welcome to our B2 Youth Debate Forum! In your opinion, what is the biggest benefit of technology in education?',
        botVi: 'Chào mừng tới Diễn đàn Tranh biện Trẻ B2! Theo bạn, lợi ích lớn nhất của công nghệ trong giáo dục là gì?',
        options: [
          { en: 'It personalizes learning so students can practice at their own pace anywhere.', vi: 'Công nghệ cá nhân hóa việc học, giúp học sinh luyện tập theo nhịp độ riêng ở bất cứ đâu.', icon: '💻', keywords: ['personalize', 'pace', 'anywhere', 'access', 'knowledge', 'interactive'], replyEn: 'Compelling argument! Personalized pacing empowers self-directed learners worldwide.', replyVi: 'Lập luận rất thuyết phục! Nhịp độ cá nhân hóa trao quyền tự chủ cho người học khắp thế giới.' },
          { en: 'Interactive simulations make abstract science and languages much easier to grasp.', vi: 'Các mô phỏng tương tác giúp kiến thức khoa học trừu tượng và ngoại ngữ dễ hiểu hơn hẳn.', icon: '🔬', keywords: ['interactive', 'simulation', 'visual', 'understand', 'science', 'language'], replyEn: 'Well articulated! Visual experimentation bridges the gap between theory and practice.', replyVi: 'Diễn đạt sắc sảo lắm! Trực quan hóa giúp nối liền khoảng cách giữa lý thuyết và thực hành.' }
        ],
        fallbackReplyEn: 'Strong opening point! You expressed your perspective very clearly.',
        fallbackReplyVi: 'Luận điểm mở đầu rất vững! Bạn trình bày góc nhìn rất mạch lạc.'
      },
      {
        botEn: 'On the other hand, some educators worry that over-relying on AI might weaken critical thinking. How do you respond?',
        botVi: 'Mặt khác, có ý kiến lo ngại việc phụ thuộc quá mức vào AI sẽ làm giảm tư duy phản biện. Bạn phản biện sao?',
        options: [
          { en: 'AI should serve as a supportive tutor, not a shortcut to copy answers.', vi: 'AI nên đóng vai trò gia sư hỗ trợ gợi mở, chứ không phải lối tắt để chép đáp án.', icon: '🧭', keywords: ['tutor', 'tool', 'support', 'copy', 'think', 'critical'], replyEn: 'Nuanced rebuttal! Treating AI as a thinking partner preserves intellectual curiosity.', replyVi: 'Phản biện rất tinh tế! Coi AI là người bạn đồng hành tư duy sẽ giữ vững trí tò mò học thuật.' },
          { en: 'Students still need to verify evidence, ask deep questions, and solve problems independently.', vi: 'Học sinh vẫn cần kiểm chứng dẫn chứng, đặt câu hỏi sâu và tự giải quyết vấn đề.', icon: '⚖️', keywords: ['verify', 'evidence', 'question', 'questions', 'solve', 'independent'], replyEn: 'Spot-on analysis! Fact-checking and independent reasoning remain irreplaceable skills.', replyVi: 'Phân tích chuẩn xác! Kiểm chứng thông tin và tư duy độc lập luôn là kỹ năng không thể thay thế.' }
        ],
        fallbackReplyEn: 'Balanced and thoughtful counter-argument!',
        fallbackReplyVi: 'Lập luận phản biện rất cân bằng và sâu sắc!'
      },
      {
        botEn: 'Why can technology never fully replace inspiring human teachers and classmates?',
        botVi: 'Vì sao công nghệ không bao giờ thay thế hoàn toàn được thầy cô truyền cảm hứng và bạn bè cùng lớp?',
        options: [
          { en: 'Because empathy, mentorship, and real teamwork come from human connection.', vi: 'Bởi sự thấu cảm, dìu dắt và tinh thần đồng đội thực thụ đến từ kết nối con người.', icon: '🤝', keywords: ['empathy', 'human', 'teamwork', 'teacher', 'connection', 'emotion', 'inspire'], replyEn: 'Beautifully stated! Empathy and shared human experiences shape character, not just grades.', replyVi: 'Câu nói tuyệt hay! Sự thấu cảm và trải nghiệm cùng nhau hun đúc nhân cách chứ không chỉ điểm số.' },
          { en: 'Classrooms build communication confidence and lifelong friendships.', vi: 'Lớp học xây dựng sự tự tin giao tiếp và những tình bạn bền lâu.', icon: '🏫', keywords: ['confidence', 'friendship', 'friends', 'classroom', 'social', 'communicate'], replyEn: 'Absolutely! Collaborative dialogue in a real community is priceless.', replyVi: 'Hoàn toàn đồng ý! Đối thoại hợp tác trong cộng đồng thực tế là điều vô giá.' }
        ],
        fallbackReplyEn: 'Insightful point about the irreplaceable value of human empathy!',
        fallbackReplyVi: 'Góc nhìn sâu sắc về giá trị không thể thay thế của sự thấu cảm con người!'
      },
      {
        botEn: 'To conclude your speech, what golden rule would you propose for smart digital learners?',
        botVi: 'Để kết lại bài hùng biện, bạn đề xuất nguyên tắc vàng nào cho người học thời đại số?',
        options: [
          { en: 'Use technology intentionally to create, question, and connect — never stop thinking for yourself!', vi: 'Hãy dùng công nghệ có chủ đích để sáng tạo, đặt câu hỏi và kết nối — đừng bao giờ ngừng tự tư duy!', icon: '🏆', keywords: ['create', 'question', 'think', 'intentionally', 'balance', 'smart'], replyEn: 'Standing ovation! That closing statement is B2 debate mastery! +15 Stars!', replyVi: 'Cả hội trường vỗ tay! Lời kết chuẩn đẳng cấp hùng biện B2! +15 Sao vàng!' },
          { en: 'Balance screen time with real-world reading, sports, and meaningful conversations.', vi: 'Cân bằng thời gian màn hình với đọc sách, thể thao và những cuộc trò chuyện ý nghĩa.', icon: '🌟', keywords: ['balance', 'screen', 'real', 'read', 'sport', 'conversation'], replyEn: 'Wise, articulate, and persuasive! Congratulations, B2 Debate Champion!', replyVi: 'Sâu sắc, lưu loát và đầy thuyết phục! Chúc mừng Nhà vô địch Tranh biện B2!' }
        ],
        fallbackReplyEn: 'Outstanding B2 debate performance! You argued with clarity and wisdom!',
        fallbackReplyVi: 'Phần tranh biện B2 xuất sắc! Bạn lập luận rất sáng rõ và sâu sắc!'
      }
    ]
  },
  {
    id: 'talk_global_leader',
    level: 'B2',
    ageHint: '11–15+ tuổi',
    mascot: 'leo',
    mascotName: 'Cố vấn Lãnh đạo Leo',
    bg: 'assets/art/books/scene_hills_wide.webp',
    icon: '🌍',
    accent: '#8B5CF6',
    softBg: '#F3E8FF',
    titleVi: 'Diễn Đàn Sáng Kiến Lãnh Đạo Trẻ',
    titleEn: 'Young Global Leaders Pitch',
    descVi: 'Thuyết trình dự án cộng đồng, phân công nhóm công bằng và giải quyết bất đồng tích cực (B2).',
    turns: [
      {
        botEn: 'Welcome, Young Leader! You are pitching a community initiative today. Which social project would your team launch?',
        botVi: 'Chào mừng Thủ lĩnh trẻ! Hôm nay bạn thuyết trình sáng kiến cộng đồng. Nhóm bạn muốn khởi xướng dự án nào?',
        options: [
          { en: 'A mobile mini-library that brings free English and science books to rural children.', vi: 'Một thư viện lưu động mang sách tiếng Anh và khoa học miễn phí tới trẻ em vùng xa.', icon: '📚', keywords: ['library', 'book', 'books', 'children', 'rural', 'education', 'read'], replyEn: 'What a transformative vision! Empowering kids through literacy creates lasting opportunity.', replyVi: 'Một tầm nhìn giàu sức lan tỏa! Trao tri thức cho trẻ em tạo nên cơ hội bền vững.' },
          { en: 'A weekend urban garden where neighbors grow clean vegetables and compost food waste.', vi: 'Một khu vườn cộng đồng cuối tuần nơi cư dân trồng rau sạch và ủ phân hữu cơ.', icon: '🌱', keywords: ['garden', 'urban', 'green', 'food', 'community', 'tree', 'compost'], replyEn: 'Holistic and sustainable! It strengthens community bonds while promoting green living.', replyVi: 'Toàn diện và bền vững! Dự án vừa gắn kết cộng đồng vừa thúc đẩy lối sống xanh.' }
        ],
        fallbackReplyEn: 'Inspiring initiative! Your vision shows true leadership and empathy.',
        fallbackReplyVi: 'Sáng kiến đầy cảm hứng! Tầm nhìn của bạn thể hiện tố chất lãnh đạo và lòng thấu cảm.'
      },
      {
        botEn: 'How would you delegate tasks fairly so every team member feels valued and motivated?',
        botVi: 'Bạn sẽ phân công công việc thế nào để mọi thành viên đều thấy được trân trọng và có động lực?',
        options: [
          { en: 'I would listen to each member’s strengths and match roles with their passions.', vi: 'Tớ sẽ lắng nghe thế mạnh của từng thành viên và giao vai trò khớp với đam mê của họ.', icon: '🎯', keywords: ['strength', 'strengths', 'listen', 'passion', 'role', 'roles', 'talent'], replyEn: 'Exemplary leadership! Aligning tasks with intrinsic strengths unlocks everyone’s best work.', replyVi: 'Phong thái lãnh đạo mẫu mực! Giao việc đúng sở trường khơi dậy năng lực tốt nhất của mỗi người.' },
          { en: 'We would set clear milestones together and rotate responsibilities equitably.', vi: 'Chúng tớ sẽ cùng đặt các cột mốc rõ ràng và luân phiên trách nhiệm một cách công bằng.', icon: '⚖️', keywords: ['clear', 'milestone', 'fair', 'equitable', 'together', 'share'], replyEn: 'Transparent and equitable! Shared ownership builds deep trust across the team.', replyVi: 'Minh bạch và công bằng! Quyền làm chủ chung xây dựng niềm tin bền chặt trong nhóm.' }
        ],
        fallbackReplyEn: 'Great strategy! Inclusive leaders always bring out the best in others.',
        fallbackReplyVi: 'Chiến lược tuyệt vời! Người lãnh đạo bao dung luôn khơi dậy điều tốt đẹp nhất ở đồng đội.'
      },
      {
        botEn: 'Suppose two teammates strongly disagree on how to spend the budget. How would you mediate?',
        botVi: 'Giả sử hai thành viên bất đồng gay gắt về cách phân bổ ngân sách. Bạn sẽ hòa giải thế nào?',
        options: [
          { en: 'I would invite both sides to present objective impact data and find a compromise.', vi: 'Tớ sẽ mời cả hai bên đưa ra số liệu tác động khách quan và tìm giải pháp dung hòa.', icon: '🤝', keywords: ['both', 'data', 'evidence', 'compromise', 'listen', 'mediate', 'calm'], replyEn: 'Calm, constructive mediation! Focusing on shared goals turns conflict into innovation.', replyVi: 'Hòa giải bình tĩnh và xây dựng! Tập trung vào mục tiêu chung biến bất đồng thành sáng tạo.' },
          { en: 'We could test a small pilot of each idea first before committing the full budget.', vi: 'Chúng tớ có thể thử nghiệm quy mô nhỏ từng ý tưởng trước khi quyết định toàn bộ ngân sách.', icon: '🧪', keywords: ['test', 'pilot', 'small', 'try', 'experiment', 'budget'], replyEn: 'Pragmatic and brilliant! Prototyping removes guesswork and respects both ideas.', replyVi: 'Thực tế và cực kỳ thông minh! Thử nghiệm nhỏ giúp đánh giá khách quan và tôn trọng cả hai ý tưởng.' }
        ],
        fallbackReplyEn: 'Wise conflict resolution! Listening with empathy is the key to unity.',
        fallbackReplyVi: 'Cách giải quyết mâu thuẫn rất khéo léo! Lắng nghe thấu cảm là chìa khóa của đoàn kết.'
      },
      {
        botEn: 'Final question from the jury: What defines a great leader in the 21st century?',
        botVi: 'Câu hỏi cuối từ ban giám khảo: Điều gì làm nên một nhà lãnh đạo xuất sắc trong thế kỷ 21?',
        options: [
          { en: 'A great leader leads by example with integrity, empathy, and a willingness to learn.', vi: 'Nhà lãnh đạo giỏi dẫn dắt bằng sự chính trực, lòng thấu cảm và tinh thần ham học hỏi.', icon: '👑', keywords: ['example', 'integrity', 'empathy', 'learn', 'humble', 'inspire'], replyEn: 'Bravo! The jury unanimously awards your pitch Gold Honours! +15 Stars!', replyVi: 'Xuất sắc! Ban giám khảo đồng thuận trao Giải Vàng cho bài thuyết trình của bạn! +15 Sao!' },
          { en: 'Someone who empowers others to shine and leaves a positive legacy for the community.', vi: 'Người nâng đỡ người khác tỏa sáng và để lại giá trị tốt đẹp cho cộng đồng.', icon: '🌟', keywords: ['empower', 'others', 'shine', 'positive', 'legacy', 'community'], replyEn: 'Magnificent closing! Your B2 fluency and leadership mindset are truly inspiring!', replyVi: 'Lời kết tuyệt đẹp! Sự lưu loát B2 và tư duy lãnh đạo của bạn thực sự truyền cảm hứng!' }
        ],
        fallbackReplyEn: 'Remarkable pitch! You are ready to lead global conversations in English!',
        fallbackReplyVi: 'Bài thuyết trình ấn tượng! Bạn đã sẵn sàng dẫn dắt các cuộc đối thoại quốc tế bằng tiếng Anh!'
      }
    ]
  },
  {
    id: 'talk_startup_pitch',
    level: 'B2',
    ageHint: '11–15+ tuổi',
    mascot: 'mimi',
    mascotName: 'Chuyên gia Đổi mới Mimi',
    bg: 'assets/art/books/scene_valley_green.webp',
    icon: '🚀',
    accent: '#059669',
    softBg: '#ECFDF5',
    titleVi: 'Thuyết Trình Khởi Nghiệp Xanh',
    titleEn: 'Green Innovation Pitch',
    descVi: 'Luyện trình bày giải pháp sáng tạo B2: nêu vấn đề môi trường, mô hình giải pháp, tính khả thi và tác động.',
    turns: [
      {
        botEn: 'Welcome to the Green Innovation Lab! What environmental problem does your startup idea aim to solve?',
        botVi: 'Chào mừng tới Phòng Thí Nghiệm Đổi Mới Xanh! Ý tưởng khởi nghiệp của bạn hướng tới giải quyết vấn đề môi trường nào?',
        options: [
          { en: 'Reducing single-use plastic bottles by placing smart refill stations at schools.', vi: 'Giảm chai nhựa dùng một lần bằng cách đặt trạm nước uống thông minh ở trường học.', icon: '💧', keywords: ['plastic', 'bottle', 'refill', 'school', 'water', 'waste'], replyEn: 'Practical and high-impact! Schools are ideal places to spark lifelong green habits.', replyVi: 'Thiết thực và tác động lớn! Trường học là nơi lý tưởng để hình thành thói quen xanh suốt đời.' },
          { en: 'Turning leftover cafeteria food into organic compost for community gardens.', vi: 'Chuyển thức ăn thừa ở căn-tin thành phân hữu cơ cho các khu vườn cộng đồng.', icon: '🌱', keywords: ['food', 'compost', 'organic', 'garden', 'waste', 'green'], replyEn: 'Circular thinking at its finest! Converting waste into value solves two challenges at once.', replyVi: 'Tư duy kinh tế tuần hoàn tuyệt vời! Biến rác thành giá trị giải quyết cùng lúc hai bài toán.' }
        ],
        fallbackReplyEn: 'Strong mission statement! Identifying a real local problem is step one.',
        fallbackReplyVi: 'Tuyên bố sứ mệnh rất rõ nét! Xác định đúng vấn đề thực tế là bước đầu tiên.'
      },
      {
        botEn: 'Impressive! How would you test whether your solution is realistic and affordable before expanding?',
        botVi: 'Ấn tượng đấy! Bạn sẽ thử nghiệm thế nào để chứng minh giải pháp khả thi và vừa túi tiền trước khi nhân rộng?',
        options: [
          { en: 'We would run a small one-month pilot in two classrooms and gather feedback.', vi: 'Chúng tớ sẽ chạy thử nghiệm nhỏ 1 tháng ở hai lớp học và thu thập phản hồi.', icon: '🧪', keywords: ['pilot', 'test', 'small', 'feedback', 'month', 'classroom'], replyEn: 'Smart prototyping! Measuring real adoption early saves budget and sharpens the design.', replyVi: 'Thử nghiệm rất bài bản! Đo lường sớm giúp tiết kiệm ngân sách và tinh chỉnh thiết kế.' },
          { en: 'We would partner with local eco-brands to share maintenance costs fairly.', vi: 'Chúng tớ sẽ hợp tác với thương hiệu xanh địa phương để chia sẻ chi phí bảo trì.', icon: '🤝', keywords: ['partner', 'brand', 'cost', 'share', 'sponsor', 'support'], replyEn: 'Strategic thinking! Cross-sector partnerships make green projects financially resilient.', replyVi: 'Tư duy chiến lược! Hợp tác đa bên giúp dự án xanh bền vững về tài chính.' }
        ],
        fallbackReplyEn: 'Thoughtful feasibility plan! Investors love realistic milestones.',
        fallbackReplyVi: 'Kế hoạch khả thi rất chặt chẽ! Nhà đầu tư luôn đánh giá cao các cột mốc thực tế.'
      },
      {
        botEn: 'How would you measure whether your project is truly succeeding after six months?',
        botVi: 'Sau sáu tháng, bạn sẽ đo lường thế nào để biết dự án có thực sự thành công hay không?',
        options: [
          { en: 'By tracking how many kilograms of waste or plastic we prevented every week.', vi: 'Bằng cách theo dõi số kg rác hoặc chai nhựa đã giảm được mỗi tuần.', icon: '📊', keywords: ['track', 'kilogram', 'measure', 'data', 'plastic', 'waste', 'week'], replyEn: 'Clear, transparent metrics! Quantifiable impact builds real credibility.', replyVi: 'Chỉ số rõ ràng và minh bạch! Tác động đo được tạo nên uy tín vững chắc.' },
          { en: 'By surveying how many students adopt the habit voluntarily at home too.', vi: 'Bằng cách khảo sát xem có bao nhiêu học sinh tự giác duy trì thói quen ở nhà.', icon: '🏡', keywords: ['survey', 'habit', 'home', 'student', 'adopt', 'behavior'], replyEn: 'Long-term behavior change is the gold standard of sustainable innovation!', replyVi: 'Thay đổi thói quen dài hạn chính là chuẩn vàng của đổi mới bền vững!' }
        ],
        fallbackReplyEn: 'Evidence-based evaluation! You think like a true changemaker.',
        fallbackReplyVi: 'Đánh giá dựa trên dữ liệu! Bạn tư duy như một người tạo thay đổi thực thụ.'
      },
      {
        botEn: 'Last pitch question: In one sentence, why should our community back your idea today?',
        botVi: 'Câu hỏi chốt: Chỉ trong một câu, vì sao cộng đồng nên ủng hộ ý tưởng của bạn ngay hôm nay?',
        options: [
          { en: 'Small daily choices compound into a cleaner, healthier planet for every child.', vi: 'Những lựa chọn nhỏ mỗi ngày sẽ cộng hưởng thành một hành tinh xanh và khỏe mạnh hơn cho mọi trẻ em.', icon: '🌍', keywords: ['small', 'daily', 'clean', 'planet', 'future', 'child', 'together'], replyEn: 'Bravo! That pitch earned full backing and +15 Stars!', replyVi: 'Xuất sắc! Bài thuyết trình giành trọn ủng hộ và +15 Sao vàng!' },
          { en: 'Because investing in sustainable habits today costs far less than repairing damage tomorrow.', vi: 'Vì đầu tư cho thói quen bền vững hôm nay tiết kiệm hơn nhiều so với khắc phục hậu quả ngày mai.', icon: '🏆', keywords: ['invest', 'sustainable', 'today', 'tomorrow', 'cost', 'protect'], replyEn: 'Persuasive, visionary, and memorable! Green Pitch Champion! +15 Stars!', replyVi: 'Thuyết phục, có tầm nhìn và đáng nhớ! Quán quân Khởi nghiệp Xanh! +15 Sao!' }
        ],
        fallbackReplyEn: 'Compelling closing pitch! You communicated your vision with confidence!',
        fallbackReplyVi: 'Lời kết đầy sức thuyết phục! Bạn truyền tải tầm nhìn cực kỳ tự tin!'
      }
    ]
  },
  {
    id: 'talk_media_literacy',
    level: 'B2',
    ageHint: '11–15+ tuổi',
    mascot: 'lulu',
    mascotName: 'Biên tập viên Lulu',
    bg: 'assets/art/books/scene_sunset.webp',
    icon: '🔍',
    accent: '#7C3AED',
    softBg: '#F5F3FF',
    titleVi: 'Kiểm Chứng Tin Tức & Tư Duy Phản Biện',
    titleEn: 'Fact-Checking & Media Literacy',
    descVi: 'Phân tích nguồn tin, nhận diện thiên kiến nhận thức và kiểm chứng thông tin đáng tin cậy ở trình độ B2.',
    turns: [
      {
        botEn: 'Imagine a shocking headline goes viral overnight claiming a miracle food cures every illness. What is your first reaction?',
        botVi: 'Giả sử một tiêu đề gây sốc lan truyền chỉ sau một đêm nói rằng có món ăn thần kỳ chữa bách bệnh. Phản ứng đầu tiên của bạn là gì?',
        options: [
          { en: 'I pause, stay skeptical, and avoid sharing it before verifying reliable sources.', vi: 'Tớ dừng lại, giữ sự hoài nghi lành mạnh và không chia sẻ trước khi kiểm chứng nguồn uy tín.', icon: '🛑', keywords: ['pause', 'skeptical', 'verify', 'reliable', 'source', 'share'], replyEn: 'Wise instinct! Healthy skepticism stops misinformation from spreading further.', replyVi: 'Phản xạ cực kỳ khôn ngoan! Sự hoài nghi lành mạnh giúp ngăn tin giả lan rộng.' },
          { en: 'I check whether peer-reviewed research or respected medical organizations confirm it.', vi: 'Tớ kiểm tra xem nghiên cứu khoa học hay tổ chức y tế uy tín có xác nhận hay không.', icon: '🔬', keywords: ['research', 'science', 'medical', 'confirm', 'study', 'expert'], replyEn: 'Excellent scientific literacy! Extraordinary claims always require credible evidence.', replyVi: 'Tư duy khoa học tuyệt vời! Tuyên bố phi thường luôn cần bằng chứng đáng tin cậy.' }
        ],
        fallbackReplyEn: 'Thoughtful pause! Never letting viral headlines rush your judgment is key.',
        fallbackReplyVi: 'Biết dừng lại suy nghĩ là tuyệt nhất! Đừng để tiêu đề gây sốc dẫn dắt vội vàng.'
      },
      {
        botEn: 'How can you tell whether an article is sharing balanced facts versus trying to trigger strong emotions?',
        botVi: 'Làm sao bạn nhận ra một bài viết đưa sự thật cân bằng hay đang cố kích động cảm xúc mạnh?',
        options: [
          { en: 'Emotional articles often use exaggerated words, omit context, and show only one side.', vi: 'Bài viết kích động thường dùng từ phóng đại, cắt bỏ bối cảnh và chỉ đưa một chiều.', icon: '⚖️', keywords: ['emotion', 'exaggerate', 'context', 'one', 'side', 'bias', 'balance'], replyEn: 'Sharp observation! Spotting loaded language and missing context reveals hidden bias.', replyVi: 'Quan sát sắc bén! Nhận ra từ ngữ mang tính dẫn dắt và thiếu bối cảnh sẽ lộ rõ thiên kiến.' },
          { en: 'Balanced articles cite verifiable data, name experts clearly, and acknowledge counter-arguments.', vi: 'Bài viết cân bằng trích dẫn số liệu kiểm chứng được, nêu rõ chuyên gia và thừa nhận góc nhìn phản biện.', icon: '📚', keywords: ['data', 'cite', 'expert', 'counter', 'fact', 'transparent'], replyEn: 'Spot on! Transparency and multiple perspectives are the hallmarks of quality journalism.', replyVi: 'Chuẩn xác! Sự minh bạch và đa góc nhìn là dấu ấn của báo chí chất lượng.' }
        ],
        fallbackReplyEn: 'Brilliant analysis! Reading tone and evidence carefully is a B2 superpower.',
        fallbackReplyVi: 'Phân tích xuất sắc! Đọc kỹ giọng điệu và dẫn chứng là kỹ năng đỉnh cao ở B2.'
      },
      {
        botEn: 'Have you noticed how confirmation bias affects smart people too? How do we guard against it?',
        botVi: 'Bạn có thấy thiên kiến xác nhận cũng ảnh hưởng cả người thông minh không? Ta phòng tránh thế nào?',
        options: [
          { en: 'By intentionally reading credible viewpoints that respectfully challenge our own beliefs.', vi: 'Bằng cách chủ động đọc những góc nhìn đáng tin cậy phản biện lại niềm tin sẵn có của mình.', icon: '🧭', keywords: ['challenge', 'viewpoint', 'other', 'read', 'belief', 'different', 'open'], replyEn: 'Remarkable humility! Seeking disconfirming evidence strengthens clear judgment.', replyVi: 'Sự khiêm tốn đáng nể! Chủ động tìm góc nhìn ngược lại giúp tư duy sáng rõ hơn.' },
          { en: 'By discussing ideas openly with friends who ask tough, fair questions.', vi: 'Bằng cách thảo luận cởi mở với những người bạn biết đặt câu hỏi sâu và công bằng.', icon: '💬', keywords: ['discuss', 'friend', 'question', 'listen', 'dialogue', 'fair'], replyEn: 'Collaborative thinking catches blind spots we could never notice alone!', replyVi: 'Tư duy hợp tác giúp phát hiện những điểm mù mà một mình ta khó nhận ra!' }
        ],
        fallbackReplyEn: 'Self-awareness is the foundation of lifelong critical thinking!',
        fallbackReplyVi: 'Tự nhận thức chính là nền tảng của tư duy phản biện suốt đời!'
      },
      {
        botEn: 'Before we wrap up our editorial review, what golden advice would you give younger readers online?',
        botVi: 'Trước khi kết thúc buổi biên tập, bạn muốn gửi lời khuyên vàng nào tới các bạn nhỏ khi dùng Internet?',
        options: [
          { en: 'Always check the source, think twice, and share only what you know is true and kind.', vi: 'Luôn kiểm tra nguồn tin, suy nghĩ hai lần và chỉ chia sẻ điều bạn biết là đúng và tử tế.', icon: '🌟', keywords: ['check', 'source', 'think', 'share', 'true', 'kind'], replyEn: 'A golden rule worth framing! Certified Fact-Checker! +15 Stars!', replyVi: 'Nguyên tắc vàng đáng đóng khung! Chuyên gia Kiểm chứng nhí! +15 Sao!' },
          { en: 'Stay curious, ask why, and never be afraid to say "let me double-check that first."', vi: 'Luôn tò mò, đặt câu hỏi vì sao và đừng ngại nói "để tớ kiểm tra lại trước nhé."', icon: '🏆', keywords: ['curious', 'why', 'check', 'double', 'ask', 'verify'], replyEn: 'Brilliant closing line! You mastered B2 media literacy! +15 Stars!', replyVi: 'Câu kết tuyệt vời! Bạn đã làm chủ kỹ năng kiểm chứng thông tin B2! +15 Sao!' }
        ],
        fallbackReplyEn: 'Inspiring advice! You are a responsible, sharp digital citizen!',
        fallbackReplyVi: 'Lời khuyên truyền cảm hứng! Bạn là một công dân số tỉnh táo và có trách nhiệm!'
      }
    ]
  }
];

const TALK_AI_STARTERS = [
  { icon: '🦁', en: 'Hi Leo! Let us talk about animals.', vi: 'Chào Leo! Nói chuyện về động vật nhé.' },
  { icon: '🏰', en: 'Can we make up a short fairy tale together?', vi: 'Cùng nghĩ một truyện cổ tích ngắn nhé?' },
  { icon: '🍕', en: 'Let us pretend you run a pizza shop!', vi: 'Giả vờ cậu mở tiệm pizza đi!' },
  { icon: '🚀', en: 'Ask me 3 fun trivia questions in English!', vi: 'Đố tớ 3 câu hỏi vui bằng tiếng Anh đi!' }
];
