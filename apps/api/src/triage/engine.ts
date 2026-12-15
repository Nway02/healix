/**
 * Healix's own AI: a small open model (paraphrase-multilingual-MiniLM-L12-v2, Apache 2.0) that runs
 * inside our server. No API key, no cost per message, and messages are not sent to another company.
 */
import fs from "node:fs";
import path from "node:path";
import * as ort from "onnxruntime-web";
import { Tokenizer } from "@huggingface/tokenizers";
import { TOPICS } from "./data";
import { createMatcher, decide, type Example } from "./match";
import { PHRASES } from "./phrases";
import { ALSO, staffMaySay } from "./phrase-examples";
import ja from "../../../app/src/i18n/ja.json";
import my from "../../../app/src/i18n/my.json";
import th from "../../../app/src/i18n/th.json";
import vi from "../../../app/src/i18n/vi.json";
import zh from "../../../app/src/i18n/zh.json";

const SIZE = 384;
const topicExamples: Example[] = Object.entries(TOPICS).flatMap(([topic, groups]) =>
  groups.flatMap((g) => g.split("|")).map((text) => ({ topic, text })),
);
/** The app's own translations of a phrase, so what a patient reads in the app is always understood. */
const translated = (en: string) => [ja, my, th, vi, zh].flatMap((d) => (d as Record<string, string>)[en] ?? []);
const phraseExamples = (side: "you" | "staff"): Example[] =>
  PHRASES.filter((g) => g.side === side).flatMap((g) => g.items.flatMap((p) => [p.en, p.ko, ...(ALSO[p.en]?.split("|") ?? []), ...(side === "you" ? translated(p.en) : [])].map((text) => ({ topic: p.en, text }))));
const youExamples = phraseExamples("you");
const staffExamples = phraseExamples("staff");
const all = [...topicExamples, ...youExamples, ...staffExamples];

async function createEmbedder(dir: string) {
  ort.env.wasm.numThreads = 1;
  const read = (f: string) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const tokenizer = new Tokenizer(read("tokenizer.json"), read("tokenizer_config.json"));
  const session = await ort.InferenceSession.create(fs.readFileSync(path.join(dir, "model_quantized.onnx")));
  return async (text: string) => {
    const ids = tokenizer.encode(text).ids.slice(0, 128);
    const shape = [1, ids.length];
    const out = (await session.run({
      input_ids: new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), shape),
      attention_mask: new ort.Tensor("int64", new BigInt64Array(ids.length).fill(1n), shape),
      token_type_ids: new ort.Tensor("int64", new BigInt64Array(ids.length), shape),
    }))[session.outputNames[0]].data as Float32Array;
    const v = new Float32Array(SIZE);
    for (let i = 0; i < out.length; i++) v[i % SIZE] += out[i];
    const length = Math.hypot(...v);
    return v.map((x) => x / length);
  };
}

/** Run once at build time, so the server does not embed every example when it starts. */
export async function writeVectors(dir: string) {
  const embed = await createEmbedder(dir);
  const out = new Float32Array(all.length * SIZE);
  for (let i = 0; i < all.length; i++) out.set(await embed(all[i].text), i * SIZE);
  fs.writeFileSync(path.join(dir, "vectors.bin"), Buffer.from(out.buffer));
  return all.length;
}

export async function loadEngine(dir: string) {
  const embed = await createEmbedder(dir);
  const raw = fs.readFileSync(path.join(dir, "vectors.bin"));
  const flat = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  if (flat.length !== all.length * SIZE) throw new Error("vectors.bin is out of date; rebuild it");
  const vectors = all.map((_, i) => flat.subarray(i * SIZE, (i + 1) * SIZE));
  const a = topicExamples.length;
  const b = a + youExamples.length;
  const matchTopic = createMatcher(topicExamples, vectors.slice(0, a));
  const matchYou = createMatcher(youExamples, vectors.slice(a, b));
  const matchStaff = createMatcher(staffExamples, vectors.slice(b));
  return {
    triage: async (text: string) => decide(text, matchTopic(text, await embed(text))),
    phrases: async (text: string, side: "you" | "staff") => {
      const v = await embed(text);
      // Patients can check the meaning in English before they use a phrase, so a near match still helps them.
      // They can't check what staff said, so there the key words must be present too.
      const ranked = side === "you" ? matchYou(text, v) : matchStaff(text, v).filter((r) => staffMaySay(r.topic, text));
      return ranked
        .filter((r) => r.score >= Math.max(0.45, ranked[0].score - 0.25))
        .slice(0, 3)
        .map((r) => ({ en: r.topic, close: r.score >= 0.65 }));
    },
  };
}
