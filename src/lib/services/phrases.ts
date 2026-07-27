import { SAVED_PHRASES } from "@/lib/fixtures";
import type { Register, Rewrite, SavedPhrase } from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";

let phraseStore = [...SAVED_PHRASES];

/** Client-side filter over saved phrases fixture. */
export async function listPhrases(filter?: {
  register?: Register;
  q?: string;
}): Promise<SavedPhrase[]> {
  maybeFail();
  const { min, max } = getDevDelay(300, 600);
  await delay(min, max);

  let results = [...phraseStore];

  if (filter?.register) {
    results = results.filter((p) => p.register === filter.register);
  }

  if (filter?.q) {
    const q = filter.q.toLowerCase();
    results = results.filter(
      (p) =>
        p.en.toLowerCase().includes(q) ||
        p.glossJa.includes(filter.q!) ||
        p.sourceJa.includes(filter.q!),
    );
  }

  return results;
}

/** Save a rewrite as a new phrase (mock: append to in-memory store). */
export async function savePhrase(
  rewrite: Rewrite,
  sourceJa: string,
): Promise<SavedPhrase> {
  maybeFail();
  const { min, max } = getDevDelay(400, 700);
  await delay(min, max);

  const phrase: SavedPhrase = {
    id: `p-${Date.now()}`,
    en: rewrite.natural,
    glossJa: rewrite.reasonJa,
    register: rewrite.register,
    sourceJa,
    savedAt: new Date().toISOString(),
    practiceCount: 0,
  };

  phraseStore = [phrase, ...phraseStore];
  return phrase;
}

/** Delete a saved phrase by id. */
export async function deletePhrase(id: string): Promise<void> {
  maybeFail();
  const { min, max } = getDevDelay(200, 400);
  await delay(min, max);
  phraseStore = phraseStore.filter((p) => p.id !== id);
}
