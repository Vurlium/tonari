import type { PracticeSentence } from "@/lib/types";

export const PRACTICE_SENTENCES: PracticeSentence[] = [
  {
    text: "I'd really like to collect it later.",
    phonemeSlugs: ["r-l"],
    translationJa: "後で受け取りたいんです。",
  },
  {
    text: "The light on the right is broken.",
    phonemeSlugs: ["r-l"],
    translationJa: "右側のライトが壊れています。",
  },
  {
    text: "I think that's worth another look.",
    phonemeSlugs: ["th"],
    translationJa: "もう一度見る価値があると思います。",
  },
  {
    text: "Thanks, I'll think about it.",
    phonemeSlugs: ["th"],
    translationJa: "ありがとう、考えておきます。",
  },
  {
    text: "I think that's a great idea.",
    phonemeSlugs: ["th"],
    translationJa: "それはいい考えだと思います。",
  },
  {
    text: "I've never been there before.",
    phonemeSlugs: ["v-b"],
    translationJa: "そこには行ったことがありません。",
  },
  {
    text: "She arrived very early today.",
    phonemeSlugs: ["v-b"],
    translationJa: "彼女は今日とても早く到着しました。",
  },
  {
    text: "I'll have a coffee first.",
    phonemeSlugs: ["f-h"],
    translationJa: "まずコーヒーをください。",
  },
  {
    text: "We met after the meeting.",
    phonemeSlugs: ["f-h"],
    translationJa: "会議の後に会いました。",
  },
  {
    text: "Can we sit over there?",
    phonemeSlugs: ["s-sh"],
    translationJa: "あそこに座れますか？",
  },
  {
    text: "I'll share the document with you.",
    phonemeSlugs: ["s-sh"],
    translationJa: "資料を共有します。",
  },
  {
    text: "The reason is pretty simple.",
    phonemeSlugs: ["z-dz"],
    translationJa: "理由はとてもシンプルです。",
  },
  {
    text: "I've been thinking about it.",
    phonemeSlugs: ["n-ng", "th"],
    translationJa: "それについて考えています。",
  },
  {
    text: "Something went wrong this morning.",
    phonemeSlugs: ["n-ng", "r-l"],
    translationJa: "今朝何か問題がありました。",
  },
  {
    text: "I'll call you later tonight.",
    phonemeSlugs: ["dark-l", "r-l"],
    translationJa: "今夜遅くお電話します。",
  },
  {
    text: "We work from home on Fridays.",
    phonemeSlugs: ["w-u"],
    translationJa: "金曜日は在宅勤務です。",
  },
  {
    text: "I'll be back in an hour.",
    phonemeSlugs: ["ae"],
    translationJa: "1時間後に戻ります。",
  },
  {
    text: "We have a problem with the order.",
    phonemeSlugs: ["ae", "r-l"],
    translationJa: "注文に問題があります。",
  },
  {
    text: "This will only take a minute.",
    phonemeSlugs: ["i-vowels"],
    translationJa: "1分で終わります。",
  },
  {
    text: "I really need to leave soon.",
    phonemeSlugs: ["i-vowels", "r-l"],
    translationJa: "もうすぐ出なきゃ。",
  },
  {
    text: "That sounds good to me.",
    phonemeSlugs: ["u-vowels"],
    translationJa: "それでいいと思います。",
  },
  {
    text: "I support the idea in general.",
    phonemeSlugs: ["schwa"],
    translationJa: "概ねその考えに賛成です。",
  },
  {
    text: "The computer needs about an hour.",
    phonemeSlugs: ["schwa", "er"],
    translationJa: "コンピューターは約1時間かかります。",
  },
  {
    text: "Could I get some water, please?",
    phonemeSlugs: ["er", "r-l"],
    translationJa: "お水をもらえますか？",
  },
  {
    text: "I walked straight past the street entrance.",
    phonemeSlugs: ["clusters", "r-l"],
    translationJa: "通りの入口を真っ直ぐ通り過ぎました。",
  },
  {
    text: "She asked for the texts yesterday.",
    phonemeSlugs: ["clusters", "ae"],
    translationJa: "彼女は昨日テキストを求めました。",
  },
  {
    text: "Stop, that's a big bag.",
    phonemeSlugs: ["final-consonants"],
    translationJa: "待って、それ大きいバッグだよ。",
  },
  {
    text: "It's hot, let's sit outside.",
    phonemeSlugs: ["final-consonants", "i-vowels"],
    translationJa: "暑いから外に座ろう。",
  },
  {
    text: "The hotel was surprisingly comfortable.",
    phonemeSlugs: ["word-stress"],
    translationJa: "ホテルは驚くほど快適でした。",
  },
  {
    text: "It's a career decision, not a job.",
    phonemeSlugs: ["word-stress", "r-l"],
    translationJa: "仕事ではなく、キャリアの決断です。",
  },
  {
    text: "Not at all, go ahead.",
    phonemeSlugs: ["rhythm"],
    translationJa: "全然、どうぞ。",
  },
  {
    text: "What do you want to do about it?",
    phonemeSlugs: ["rhythm", "ae"],
    translationJa: "それについてどうしたい？",
  },
  {
    text: "I'd like to check in, please.",
    phonemeSlugs: ["rhythm", "dark-l"],
    translationJa: "チェックインお願いします。",
  },
  {
    text: "Can I get a large latte?",
    phonemeSlugs: ["r-l", "ae", "final-consonants"],
    translationJa: "ラージのラテをください。",
  },
  {
    text: "I'm good, thanks.",
    phonemeSlugs: ["rhythm", "final-consonants"],
    translationJa: "大丈夫です、ありがとう。",
  },
];

export function getSentencesForPhoneme(slug: string): PracticeSentence[] {
  return PRACTICE_SENTENCES.filter((s) => s.phonemeSlugs.includes(slug));
}
