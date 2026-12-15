// Healix's AI model: downloaded once, pinned to one version and checked before use.
// sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2 (Apache 2.0), ONNX build by Xenova.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = "https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2/resolve/2c4055b12046f11709e9df2c122e59ffbdc2f900/";
const FILES = [
  ["model_quantized.onnx", "onnx/model_quantized.onnx", "66fc00f5f29afcaff34092e1bdd20008ca3918265a82fb9695a551e510cc4ebc"],
  ["tokenizer.json", "tokenizer.json", "b60b6b43406a48bf3638526314f3d232d97058bc93472ff2de930d43686fa441"],
  ["tokenizer_config.json", "tokenizer_config.json", "3f5961b9ac86288cccdb97f32fb848d6187c78e1603958c53f3ea1f296b7d8a2"],
];
const sha = (data) => createHash("sha256").update(data).digest("hex");

/** Puts verified model files in `dir`, downloading only what is missing. */
export async function getModel(dir) {
  await mkdir(dir, { recursive: true });
  for (const [name, url, expected] of FILES) {
    const file = path.join(dir, name);
    const have = await readFile(file).catch(() => null);
    if (have && sha(have) === expected) continue;
    let data;
    for (let attempt = 1; ; attempt++) {
      try {
        const res = await fetch(BASE + url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        data = Buffer.from(await res.arrayBuffer());
        break;
      } catch (err) {
        if (attempt === 4) throw new Error(`Could not download ${name}: ${err.message}`);
        await new Promise((r) => setTimeout(r, attempt * 3000));
      }
    }
    if (sha(data) !== expected) throw new Error(`${name} does not match its checksum`);
    await writeFile(file, data);
    console.log(`Downloaded ${name} (${(data.length / 1e6).toFixed(1)} MB)`);
  }
}
