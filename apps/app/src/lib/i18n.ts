import { useSyncExternalStore } from "react";

/**
 * One language for the whole app, chosen with the globe button. English text is the key: t("Near me").
 * Translations live in src/i18n/<code>.json and are loaded only when needed. Missing text falls back to English.
 */
export const LANGUAGES = {
  en: { name: "English", short: "EN", speech: "en-US" },
  ko: { name: "한국어", short: "한국어", speech: "ko-KR" },
  zh: { name: "中文", short: "中文", speech: "zh-CN" },
  ja: { name: "日本語", short: "日本語", speech: "ja-JP" },
  vi: { name: "Tiếng Việt", short: "VI", speech: "vi-VN" },
  th: { name: "ไทย", short: "ไทย", speech: "th-TH" },
  my: { name: "မြန်မာ", short: "မြန်မာ", speech: "my-MM" },
} as const;
export type Lang = keyof typeof LANGUAGES;

const KEY = "healix.lang";
const files = import.meta.glob<{ default: Record<string, string> }>("../i18n/*.json");
const listeners = new Set<() => void>();
let lang: Lang = "en";
let words: Record<string, string> = {};
let chosen = false;

const isLang = (x: string | null | undefined): x is Lang => !!x && x in LANGUAGES;
const device = () => navigator.languages?.length ? navigator.languages : [navigator.language];

async function load(next: Lang) {
  words = next === "en" ? {} : (await files[`../i18n/${next}.json`]()).default;
  lang = next;
  document.documentElement.lang = next === "zh" ? "zh-CN" : next;
}

/** Saved choice first, then the phone's own language, then English. */
export async function startLanguage() {
  let saved: string | null = null;
  try { saved = localStorage.getItem(KEY); } catch { /* private browsing */ }
  chosen = isLang(saved);
  const next = isLang(saved) ? saved : device().map((l) => l.slice(0, 2)).find(isLang) ?? "en";
  await load(next).catch(() => load("en"));
}

export async function setLanguage(next: Lang) {
  await load(next);
  chosen = true;
  try { localStorage.setItem(KEY, next); } catch { /* still works until the app is closed */ }
  listeners.forEach((f) => f());
}

export const getLang = () => lang;
export const useLang = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, getLang);

export function t(text: string, vars?: Record<string, string | number>) {
  const out = words[text] ?? text;
  return vars ? out.replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m)) : out;
}

/** The microphone follows the app language. If the app isn't available in the phone's language, it listens in that one. */
export function speechLang() {
  const own = device()[0] ?? "en-US";
  return lang === "en" && (!chosen || own.startsWith("en")) ? own : LANGUAGES[lang].speech;
}
export const dateLang = () => (lang === "en" ? "en-US" : LANGUAGES[lang].speech);
