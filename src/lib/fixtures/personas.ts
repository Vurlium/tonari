import type { Persona } from "@/lib/types";

export const PERSONAS: Persona[] = [
  {
    id: "emma",
    name: "Emma",
    city: "Seattle, US",
    accent: "us-west",
    speed: 4,
    patience: 3,
    personalityJa:
      "気さくで早口。省略や略語をよく使う。カジュアルな会話に慣れたい人向け",
    avatar: "personas/emma",
    registerDefault: "casual",
  },
  {
    id: "liam",
    name: "Liam",
    city: "London, UK",
    accent: "uk",
    speed: 3,
    patience: 4,
    personalityJa:
      "落ち着いた話し方。皮肉まじりのユーモア。イギリス英語に慣れたい人向け",
    avatar: "personas/liam",
    registerDefault: "polite",
  },
  {
    id: "aisha",
    name: "Aisha",
    city: "Toronto, CA",
    accent: "ca",
    speed: 2,
    patience: 5,
    personalityJa:
      "ゆっくり、はっきり話す。聞き返しても嫌がらない。初めての人におすすめ",
    avatar: "personas/aisha",
    registerDefault: "polite",
  },
  {
    id: "daniel",
    name: "Daniel",
    city: "New York, US",
    accent: "us-east",
    speed: 5,
    patience: 2,
    personalityJa:
      "仕事の場面向け。要点を急ぐ。会議やプレゼンの練習に",
    avatar: "personas/daniel",
    registerDefault: "business",
  },
  {
    id: "mia",
    name: "Mia",
    city: "Melbourne, AU",
    accent: "au",
    speed: 3,
    patience: 4,
    personalityJa:
      "世間話が得意。趣味の話題を広げてくれる",
    avatar: "personas/mia",
    registerDefault: "casual",
  },
];

export function getPersona(id: string): Persona | undefined {
  return PERSONAS.find((p) => p.id === id);
}
