import { RED_FLAGS } from "./data";

export type Vec = ArrayLike<number>;
export type Example = { topic: string; text: string };

const dot = (a: Vec, b: Vec) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};

const grams = (s: string) => {
  const t = ` ${s.toLowerCase().normalize("NFC").replace(/[\s.,!?'"。、？！]+/g, " ").trim()} `;
  const out = new Set<string>();
  for (let n = 2; n <= 3; n++) for (let i = 0; i + n <= t.length; i++) out.add(t.slice(i, i + n));
  return out;
};
/** How much spelling two sentences share (0 to 1). Helps short sentences in Korean, Thai and Burmese. */
const overlap = (a: Set<string>, b: Set<string>) => {
  let n = 0;
  for (const g of a) if (b.has(g)) n++;
  return (2 * n) / (a.size + b.size || 1);
};

export function createMatcher(examples: Example[], vectors: Vec[]) {
  const exampleGrams = examples.map((e) => grams(e.text));
  return (text: string, vector: Vec) => {
    const g = grams(text);
    const best = new Map<string, { score: number; text: string }>();
    examples.forEach((e, i) => {
      const score = 0.65 * dot(vectors[i], vector) + 0.35 * overlap(exampleGrams[i], g);
      const prev = best.get(e.topic);
      if (!prev || score > prev.score) best.set(e.topic, { score, text: e.text });
    });
    return [...best].map(([topic, b]) => ({ topic, ...b })).sort((a, b) => b.score - a.score);
  };
}

export const redFlag = (text: string) => RED_FLAGS.find(([, re]) => re.test(text.normalize("NFC")))?.[0] ?? null;

export type Triage = {
  /** Emergency topic to act on now, if any. */
  emergency: string | null;
  /** Best topics, strongest first. Empty when the message isn't about health. */
  topics: string[];
  /** False when the user should confirm which topic is right. */
  sure: boolean;
};

export function decide(text: string, ranked: { topic: string; score: number }[]): Triage {
  const flag = redFlag(text);
  const top = ranked[0];
  const normal = ranked.filter((r) => !r.topic.startsWith("em_"));
  const emergency = flag ?? (top.topic.startsWith("em_") && top.score >= 0.42 && top.score - normal[0].score >= 0.02 ? top.topic : null);
  if (!emergency && (normal[0].topic === "none" || normal[0].score < 0.3)) {
    return { emergency: null, topics: [], sure: normal[0].topic === "none" && normal[0].score >= 0.5 };
  }
  const topics = normal.filter((r) => r.topic !== "none").slice(0, 3);
  return {
    emergency,
    topics: topics.map((t) => t.topic),
    sure: topics[0].score >= 0.5 && topics[0].score - topics[1].score >= 0.06,
  };
}
