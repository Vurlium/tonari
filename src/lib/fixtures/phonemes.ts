import type { PhonemeGroup } from "@/lib/types";

export const PHONEME_GROUPS: PhonemeGroup[] = [
  {
    slug: "r-l",
    ipa: ["ɹ", "l"],
    displayIpa: "/r/ vs /l/",
    nicknameJa: "ラ行の壁",
    category: "consonant",
    whyHardJa:
      "日本語の「ら」は舌先で上顎を弾く音です。英語の /r/（舌を丸めて触れない）とも /l/（舌先を歯茎につける）とも別の音なので、right と light が同じに聞こえます。",
    articulationJa: [
      "/r/：舌先を上顎に触れず、口の中で丸める",
      "/l/：舌先を上の歯茎の裏に軽くつける",
      "舌の位置だけで区別する — 日本語の「ら」は使わない",
    ],
    minimalPairs: [
      { a: "right", b: "light", ipaA: "/ɹaɪt/", ipaB: "/laɪt/" },
      { a: "rice", b: "lice", ipaA: "/ɹaɪs/", ipaB: "/laɪs/" },
      { a: "collect", b: "correct", ipaA: "/kəˈlɛkt/", ipaB: "/kəˈɹɛkt/" },
      { a: "pray", b: "play", ipaA: "/pɹeɪ/", ipaB: "/pleɪ/" },
    ],
    exampleWords: ["really", "later", "travel", "world", "clearly"],
    exampleSentences: [
      "I'd really like to collect it later.",
      "The light on the right is broken.",
      "We'll travel around the world next year.",
    ],
    diagramSlot: "mouth/r-l",
  },
  {
    slug: "th",
    ipa: ["θ", "ð"],
    displayIpa: "/θ/ /ð/",
    nicknameJa: "歯を使う音",
    category: "consonant",
    whyHardJa:
      "日本語には舌を歯で挟んで出す音がありません。そのため think が sink、they が day のように置き換わります。",
    articulationJa: [
      "舌先を上下の歯で軽くはさむ",
      "息だけを細く出す(/θ/)",
      "同じ形で声を加える(/ð/)",
    ],
    exampleWords: ["think", "three", "birthday", "mouth", "the"],
    exampleSentences: [
      "I think that's a great idea.",
      "There are three of them.",
      "Thanks for everything, both of you.",
    ],
    minimalPairs: [
      { a: "think", b: "sink", ipaA: "/θɪŋk/", ipaB: "/sɪŋk/" },
      { a: "thin", b: "sin", ipaA: "/θɪn/", ipaB: "/sɪn/" },
      { a: "they", b: "day", ipaA: "/ðeɪ/", ipaB: "/deɪ/" },
      { a: "mouth", b: "mouse", ipaA: "/maʊθ/", ipaB: "/maʊs/" },
    ],
    diagramSlot: "mouth/th",
  },
  {
    slug: "v-b",
    ipa: ["v", "b"],
    displayIpa: "/v/ vs /b/",
    nicknameJa: "唇を噛む音",
    category: "consonant",
    whyHardJa:
      "日本語の「バ」は両唇を閉じて出す破裂音です。/v/ は下唇を上の歯に当てて摩擦させる音なので、vest が best に聞こえます。",
    articulationJa: [
      "下唇を軽く上の歯に当てる",
      "唇を閉じずに息を摩擦させる",
      "声を出すときも歯と唇の位置を保つ",
    ],
    minimalPairs: [
      { a: "vest", b: "best", ipaA: "/vɛst/", ipaB: "/bɛst/" },
      { a: "van", b: "ban", ipaA: "/væn/", ipaB: "/bæn/" },
      { a: "vote", b: "boat", ipaA: "/voʊt/", ipaB: "/boʊt/" },
      { a: "curve", b: "curb", ipaA: "/kɝv/", ipaB: "/kɝb/" },
    ],
    exampleWords: ["very", "over", "arrive", "love", "have"],
    exampleSentences: [
      "I've never been there before.",
      "She arrived very early today.",
      "We have to leave now.",
    ],
    diagramSlot: "mouth/v-b",
  },
  {
    slug: "f-h",
    ipa: ["f", "h"],
    displayIpa: "/f/ vs /h/",
    nicknameJa: "フの落とし穴",
    category: "consonant",
    whyHardJa:
      "日本語の「ふ」は両唇で息を出す音です。英語の /f/ は下唇と上歯で作るので、food と hood の区別がつきにくくなります。",
    articulationJa: [
      "下唇を上の歯に軽く当てる",
      "息を唇と歯の間から出す",
      "/h/ との違いは唇を使うかどうか",
    ],
    minimalPairs: [
      { a: "food", b: "hood", ipaA: "/fuːd/", ipaB: "/hʊd/" },
      { a: "fair", b: "hair", ipaA: "/fɛɹ/", ipaB: "/hɛɹ/" },
      { a: "feel", b: "heel", ipaA: "/fiːl/", ipaB: "/hiːl/" },
      { a: "fan", b: "Han", ipaA: "/fæn/", ipaB: "/hæn/" },
    ],
    exampleWords: ["first", "coffee", "after", "office", "half"],
    exampleSentences: [
      "I'll have a coffee first.",
      "We met after the meeting.",
      "It's half past three.",
    ],
    diagramSlot: "mouth/f-h",
  },
  {
    slug: "s-sh",
    ipa: ["s", "ʃ"],
    displayIpa: "/s/ vs /ʃ/",
    nicknameJa: "シとスィ",
    category: "consonant",
    whyHardJa:
      "日本語では /si/ が自動的に「し」になるため、see が she に、seat が sheet に寄りやすいです。",
    articulationJa: [
      "/s/：舌先を歯茎の少し手前に置き、隙間から息を出す",
      "/ʃ/：舌を丸めて口の中央に向ける",
      "唇を少し丸めると /ʃ/ に近づく",
    ],
    minimalPairs: [
      { a: "seat", b: "sheet", ipaA: "/siːt/", ipaB: "/ʃiːt/" },
      { a: "see", b: "she", ipaA: "/siː/", ipaB: "/ʃiː/" },
      { a: "sip", b: "ship", ipaA: "/sɪp/", ipaB: "/ʃɪp/" },
      { a: "sock", b: "shock", ipaA: "/sɑk/", ipaB: "/ʃɑk/" },
    ],
    exampleWords: ["sit", "share", "session", "wish", "pass"],
    exampleSentences: [
      "Can we sit over there?",
      "I'll share the document with you.",
      "I wish I had more time.",
    ],
    diagramSlot: "mouth/s-sh",
  },
  {
    slug: "z-dz",
    ipa: ["z", "dz"],
    displayIpa: "/z/ vs /dz/",
    nicknameJa: "ザの濁り",
    category: "consonant",
    whyHardJa:
      "語頭の「ざ」が破擦音になり、/z/ の摩擦が濁点付き「ヂ」になることがあります。zoo や easy の z が不自然になります。",
    articulationJa: [
      "舌先を歯茎の手前に置き、隙間から声を出す",
      "破裂音 /dz/ ではなく連続した摩擦にする",
      "語中の z も同じ口の形を保つ",
    ],
    minimalPairs: [
      { a: "zoo", b: "do", ipaA: "/zuː/", ipaB: "/duː/" },
      { a: "easy", b: "edgy", ipaA: "/ˈiːzi/", ipaB: "/ˈɛdʒi/" },
      { a: "cousin", b: "cuzzin", ipaA: "/ˈkʌzən/", ipaB: "/ˈkʌdzən/" },
      { a: "pizza", b: "pisa", ipaA: "/ˈpiːtsə/", ipaB: "/ˈpiːsə/" },
    ],
    exampleWords: ["zero", "busy", "reason", "because", "was"],
    exampleSentences: [
      "The reason is pretty simple.",
      "I was busy all day.",
      "Because of the rain, we stayed in.",
    ],
    diagramSlot: "mouth/z-dz",
  },
  {
    slug: "n-ng",
    ipa: ["n", "ŋ"],
    displayIpa: "/n/ /ŋ/ /ん/",
    nicknameJa: "鼻に抜ける音",
    category: "consonant",
    whyHardJa:
      "日本語の「ん」は後続音で変化する曖昧な音です。英語では語末の /n/ と /ŋ/ を区別する必要があり、sin と sing が混同されます。",
    articulationJa: [
      "/n/：舌先を歯茎につけて鼻に抜ける",
      "/ŋ/：舌の奥を軟口蓋につけて鼻に抜ける",
      "語末で舌先を上げない — 口を開いたまま鼻音にする",
    ],
    minimalPairs: [
      { a: "sin", b: "sing", ipaA: "/sɪn/", ipaB: "/sɪŋ/" },
      { a: "thin", b: "thing", ipaA: "/θɪn/", ipaB: "/θɪŋ/" },
      { a: "ban", b: "bang", ipaA: "/bæn/", ipaB: "/bæŋ/" },
      { a: "ran", b: "rang", ipaA: "/ɹæn/", ipaB: "/ɹæŋ/" },
    ],
    exampleWords: ["running", "thinking", "long", "morning", "wrong"],
    exampleSentences: [
      "I've been thinking about it.",
      "It's a long way from here.",
      "Something went wrong this morning.",
    ],
    diagramSlot: "mouth/n-ng",
  },
  {
    slug: "dark-l",
    ipa: ["l"],
    displayIpa: "/l/ (coda)",
    nicknameJa: "語末のル",
    category: "consonant",
    whyHardJa:
      "語末の /l/ に母音を足して「コール」にしてしまいます。舌先は歯茎に残したまま、母音を挿入しないことがポイントです。",
    articulationJa: [
      "語末でも舌先を上の歯茎に置く",
      "「ル」の母音を足さない",
      "次の音が来るまで舌の位置を保つ",
    ],
    minimalPairs: [
      { a: "call", b: "ca", ipaA: "/kɔl/", ipaB: "/kɑ/" },
      { a: "feel", b: "fee", ipaA: "/fiːl/", ipaB: "/fiː/" },
      { a: "little", b: "litter", ipaA: "/ˈlɪtəl/", ipaB: "/ˈlɪtɚ/" },
      { a: "milk", b: "mick", ipaA: "/mɪlk/", ipaB: "/mɪk/" },
    ],
    exampleWords: ["call", "feel", "little", "people", "milk"],
    exampleSentences: [
      "I'll call you later tonight.",
      "A little help would be great.",
      "Most people feel the same way.",
    ],
    diagramSlot: "mouth/dark-l",
  },
  {
    slug: "w-u",
    ipa: ["w", "uː"],
    displayIpa: "/w/ + /uː/",
    nicknameJa: "ウとワの境目",
    category: "consonant",
    whyHardJa:
      "日本語の「わ」以外に /w/ がなく、would が「ウッド」、we が「ウィー」のように母音が入りやすいです。",
    articulationJa: [
      "唇を丸めてから素早く開く",
      "「ウ」の母音を先に入れない",
      "次の母音へ滑らかにつなぐ",
    ],
    minimalPairs: [
      { a: "would", b: "wood", ipaA: "/wʊd/", ipaB: "/wʊd/" },
      { a: "we", b: "wee", ipaA: "/wiː/", ipaB: "/wiː/" },
      { a: "woman", b: "women", ipaA: "/ˈwʊmən/", ipaB: "/ˈwɪmɪn/" },
      { a: "wait", b: "wit", ipaA: "/weɪt/", ipaB: "/wɪt/" },
    ],
    exampleWords: ["work", "week", "away", "question", "always"],
    exampleSentences: [
      "We work from home on Fridays.",
      "That's a good question.",
      "I always forget my umbrella.",
    ],
    diagramSlot: "mouth/w-u",
  },
  {
    slug: "ae",
    ipa: ["æ", "ʌ", "ɑ"],
    displayIpa: "/æ/ vs /ʌ/ vs /ɑ/",
    nicknameJa: "アが3つある",
    category: "vowel",
    whyHardJa:
      "日本語の「あ」1つに英語の3母音が集約されます。cat / cut / cot が同じ「キャット」に聞こえることがあります。",
    articulationJa: [
      "/æ/：口を横に開き、舌を前に（cat）",
      "/ʌ/：口をリラックスして中央（cut）",
      "/ɑ/：口を大きく開き、舌を下げる（cot）",
    ],
    minimalPairs: [
      { a: "cat", b: "cut", ipaA: "/kæt/", ipaB: "/kʌt/" },
      { a: "bad", b: "bud", ipaA: "/bæd/", ipaB: "/bʌd/" },
      { a: "hat", b: "hot", ipaA: "/hæt/", ipaB: "/hɑt/" },
      { a: "cap", b: "cop", ipaA: "/kæp/", ipaB: "/kɑp/" },
    ],
    exampleWords: ["back", "enough", "office", "happy", "problem"],
    exampleSentences: [
      "I'll be back in an hour.",
      "That's enough for today.",
      "We have a problem with the order.",
    ],
    diagramSlot: "mouth/ae",
  },
  {
    slug: "i-vowels",
    ipa: ["ɪ", "iː"],
    displayIpa: "/ɪ/ vs /iː/",
    nicknameJa: "イの長さ",
    category: "vowel",
    whyHardJa:
      "日本語は長短だけの区別ですが、英語では sit と seat のように音質そのものが違います。",
    articulationJa: [
      "/ɪ/：短く、口をやや横に開く（sit）",
      "/iː/：長く、口を横に引き、舌を高く（seat）",
      "長さだけでなく口の形も変える",
    ],
    minimalPairs: [
      { a: "sit", b: "seat", ipaA: "/sɪt/", ipaB: "/siːt/" },
      { a: "fit", b: "feet", ipaA: "/fɪt/", ipaB: "/fiːt/" },
      { a: "ship", b: "sheep", ipaA: "/ʃɪp/", ipaB: "/ʃiːp/" },
      { a: "live", b: "leave", ipaA: "/lɪv/", ipaB: "/liːv/" },
    ],
    exampleWords: ["this", "need", "minute", "really", "city"],
    exampleSentences: [
      "This will only take a minute.",
      "I really need to leave soon.",
      "The city looks different at night.",
    ],
    diagramSlot: "mouth/i-vowels",
  },
  {
    slug: "u-vowels",
    ipa: ["ʊ", "uː"],
    displayIpa: "/ʊ/ vs /uː/",
    nicknameJa: "ウの長さ",
    category: "vowel",
    whyHardJa:
      "日本語の「う」は唇を丸めません。英語の /ʊ/ と /uː/ は唇の丸めと音質の両方が異なり、full と fool の区別が難しいです。",
    articulationJa: [
      "/ʊ/：短く、唇をやや丸める（book）",
      "/uː/：長く、唇をしっかり丸める（boot）",
      "日本語の「ウ」とは口の形が違う",
    ],
    minimalPairs: [
      { a: "full", b: "fool", ipaA: "/fʊl/", ipaB: "/fuːl/" },
      { a: "pull", b: "pool", ipaA: "/pʊl/", ipaB: "/puːl/" },
      { a: "could", b: "cooed", ipaA: "/kʊd/", ipaB: "/kuːd/" },
      { a: "look", b: "Luke", ipaA: "/lʊk/", ipaB: "/luːk/" },
    ],
    exampleWords: ["good", "food", "book", "room", "June"],
    exampleSentences: [
      "That sounds good to me.",
      "I booked a room for two.",
      "See you in June.",
    ],
    diagramSlot: "mouth/u-vowels",
  },
  {
    slug: "schwa",
    ipa: ["ə"],
    displayIpa: "/ə/",
    nicknameJa: "弱い母音",
    category: "vowel",
    whyHardJa:
      "すべての母音をはっきり発音するため、弱化すべき音が強く残り、リズムが崩れます。about や banana の弱い音節が目立ちます。",
    articulationJa: [
      "弱い音節では口をリラックスさせる",
      "母音をはっきり言わず、短く中央寄りに",
      "強い音節との長さの差をつける",
    ],
    minimalPairs: [
      { a: "about", b: "a boot", ipaA: "/əˈbaʊt/", ipaB: "/ə buːt/" },
      { a: "banana", b: "ba nana", ipaA: "/bəˈnænə/", ipaB: "/bæ ˈnænə/" },
      { a: "support", b: "sup port", ipaA: "/səˈpɔɹt/", ipaB: "/sʌp pɔɹt/" },
      { a: "today", b: "to day", ipaA: "/təˈdeɪ/", ipaB: "/tuː deɪ/" },
    ],
    exampleWords: ["about", "banana", "computer", "support", "again"],
    exampleSentences: [
      "I support the idea in general.",
      "The computer needs about an hour.",
      "Let's talk about it again tomorrow.",
    ],
    diagramSlot: "mouth/schwa",
  },
  {
    slug: "er",
    ipa: ["ɚ", "ɝ"],
    displayIpa: "/ɚ/ /ɝ/",
    nicknameJa: "曖昧なアー",
    category: "vowel",
    whyHardJa:
      "日本語の「アー」で代用され、舌の丸めがないため、her や water が不自然に聞こえます。",
    articulationJa: [
      "舌を中央で丸める",
      "口を半開きに保ち、長さを一定に",
      "語末の -er は短く、母音を足さない",
    ],
    minimalPairs: [
      { a: "her", b: "ha", ipaA: "/hɚ/", ipaB: "/hɑ/" },
      { a: "bird", b: "bad", ipaA: "/bɝd/", ipaB: "/bæd/" },
      { a: "teacher", b: "teacha", ipaA: "/ˈtiːtʃɚ/", ipaB: "/ˈtiːtʃɑ/" },
      { a: "water", b: "watta", ipaA: "/ˈwɔtɚ/", ipaB: "/ˈwɑtɑ/" },
    ],
    exampleWords: ["her", "water", "computer", "bird", "teacher"],
    exampleSentences: [
      "Her office is on the third floor.",
      "Could I get some water, please?",
      "My teacher explained it clearly.",
    ],
    diagramSlot: "mouth/er",
  },
  {
    slug: "clusters",
    ipa: ["st", "str", "sk", "ks"],
    displayIpa: "consonant clusters",
    nicknameJa: "母音を足さない",
    category: "prosody",
    whyHardJa:
      "子音連続に母音を挿入します（straight → su-to-re-i-to）。音節数が増えて別の語に聞こえます。",
    articulationJa: [
      "子音と子音の間に母音を入れない",
      "最初の子音だけを短く発音して次につなぐ",
      "口の形を素早く切り替える",
    ],
    minimalPairs: [
      { a: "street", b: "sutoreeto", ipaA: "/stɹiːt/", ipaB: "/sutoreːto/" },
      { a: "strength", b: "sutoren", ipaA: "/stɹɛŋθ/", ipaB: "/sutoren/" },
      { a: "texts", b: "tekisuto", ipaA: "/tɛksts/", ipaB: "/tekisuto/" },
      { a: "asked", b: "asuto", ipaA: "/æskt/", ipaB: "/asuto/" },
    ],
    exampleWords: ["street", "strength", "texts", "asked", "crisps"],
    exampleSentences: [
      "I walked straight past the street entrance.",
      "She asked for the texts yesterday.",
      "It's not as easy as it looks.",
    ],
    diagramSlot: "mouth/clusters",
  },
  {
    slug: "final-consonants",
    ipa: ["t", "d", "p", "b", "k", "g"],
    displayIpa: "word-final stops",
    nicknameJa: "語末に母音を足さない",
    category: "prosody",
    whyHardJa:
      "語末の破裂音に母音が付きます（cat → catto）。破裂を止めるだけでよく、余分な「ト」を足さないことが大切です。",
    articulationJa: [
      "舌や唇で音を止めるだけで終わる",
      "語末に「ト」「ド」を足さない",
      "次の単語の前で音を切る",
    ],
    minimalPairs: [
      { a: "cat", b: "ca", ipaA: "/kæt/", ipaB: "/kæ/" },
      { a: "bag", b: "ba", ipaA: "/bæɡ/", ipaB: "/bæ/" },
      { a: "hot", b: "ho", ipaA: "/hɑt/", ipaB: "/hɑ/" },
      { a: "stop", b: "sta", ipaA: "/stɑp/", ipaB: "/stɑ/" },
    ],
    exampleWords: ["cat", "bag", "hot", "big", "stop"],
    exampleSentences: [
      "Stop, that's a big bag.",
      "It's hot, let's sit outside.",
      "The cat ran under the desk.",
    ],
    diagramSlot: "mouth/final-consonants",
  },
  {
    slug: "word-stress",
    ipa: ["ˈ"],
    displayIpa: "word stress",
    nicknameJa: "語のアクセント",
    category: "prosody",
    whyHardJa:
      "日本語は高低アクセントですが、英語の強勢は長さ・強さ・音質の組み合わせです。vegetable や comfortable が平坦になります。",
    articulationJa: [
      "強い音節を長く、はっきり発音する",
      "弱い音節は短く、小さく",
      "辞書で強勢位置を確認してから練習する",
    ],
    minimalPairs: [
      { a: "vegetable", b: "vege table", ipaA: "/ˈvɛdʒtəbəl/", ipaB: "/vɛdʒ ˈteɪbəl/" },
      { a: "comfortable", b: "com for table", ipaA: "/ˈkʌmfərtəbəl/", ipaB: "/kʌm ˈfɔɹ təbəl/" },
      { a: "hotel", b: "ho tel", ipaA: "/hoʊˈtɛl/", ipaB: "/hoʊ ˈtɛl/" },
      { a: "career", b: "ca reer", ipaA: "/kəˈɹɪɹ/", ipaB: "/kæ ˈɹɪɹ/" },
    ],
    exampleWords: ["vegetable", "comfortable", "hotel", "McDonald's", "career"],
    exampleSentences: [
      "The hotel was surprisingly comfortable.",
      "It's a career decision, not a job.",
      "I'll have a vegetable sandwich, please.",
    ],
    diagramSlot: "mouth/word-stress",
  },
  {
    slug: "rhythm",
    ipa: ["ˈ", "ə"],
    displayIpa: "stress timing + linking",
    nicknameJa: "文のリズム",
    category: "prosody",
    whyHardJa:
      "モーラ拍でどの音も等間隔になり、内容語の強調と機能語の弱化・連結が起きません。",
    articulationJa: [
      "内容語（名詞・動詞）を強く、機能語（the, to, at）を弱く",
      "単語の境界で音をつなぐ（linking）",
      "等間隔ではなく、強い拍の間隔を一定にする",
    ],
    minimalPairs: [
      { a: "not at all", b: "not-a-tall", ipaA: "/nɑt æt ɔl/", ipaB: "/nɑtətɔl/" },
      { a: "what do you", b: "what-do-you", ipaA: "/wʌt də ju/", ipaB: "/wʌtdəju/" },
      { a: "I'd like to", b: "I'd-like-to", ipaA: "/aɪd laɪk tu/", ipaB: "/aɪdlaɪktu/" },
      { a: "kind of", b: "kinda", ipaA: "/kaɪnd əv/", ipaB: "/ˈkaɪndə/" },
    ],
    exampleWords: ["not", "what", "like", "kind", "about"],
    exampleSentences: [
      "Not at all, go ahead.",
      "What do you want to do about it?",
      "I'd like to check in, please.",
    ],
    diagramSlot: "mouth/rhythm",
  },
];

export function getPhonemeGroup(slug: string): PhonemeGroup | undefined {
  return PHONEME_GROUPS.find((g) => g.slug === slug);
}
