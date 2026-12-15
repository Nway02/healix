export type Triage = { emergency: string | null; topics: string[]; sure: boolean };

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`/api/ai/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`AI request failed (${res.status})`);
  return res.json();
}
export const triage = (text: string) => post<Triage>("triage", { text });
export const findPhrases = (text: string, side: "you" | "staff") =>
  post<{ matches: { en: string; close: boolean }[] }>("phrases", { text, side }).then((r) => r.matches);
/** Starts loading the model while the user is still typing. */
export const warmUp = () => void fetch("/api/ai/ready").catch(() => {});

export const LANGS = [
  ["en-US", "English"], ["ko-KR", "한국어"], ["zh-CN", "中文"], ["ja-JP", "日本語"], ["vi-VN", "Tiếng Việt"], ["th-TH", "ไทย"],
  ["my-MM", "မြန်မာ"], ["mn-MN", "Монгол"], ["ru-RU", "Русский"], ["es-ES", "Español"], ["fr-FR", "Français"],
] as const;

const SR = () => (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
export const canListen = () => Boolean(SR());
/** Listens once. Returns a function that stops listening. */
export function listen(lang: string, on: { text: (t: string) => void; end: (final: string) => void; error: (message: string) => void }) {
  const rec = new (SR())();
  rec.lang = lang;
  rec.interimResults = true;
  let final = "";
  rec.onresult = (e: any) => {
    let live = "";
    for (let i = e.resultIndex; i < e.results.length; i++) e.results[i].isFinal ? (final += e.results[i][0].transcript) : (live += e.results[i][0].transcript);
    on.text(final + live);
  };
  rec.onerror = (e: any) =>
    on.error(e.error === "not-allowed" ? "Allow the microphone in your browser settings, or type instead." : e.error === "no-speech" ? "I didn't hear anything. Try again." : "The microphone didn't work. Type instead.");
  rec.onend = () => on.end(final.trim());
  rec.start();
  return () => rec.stop();
}
