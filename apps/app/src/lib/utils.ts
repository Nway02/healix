import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { dateLang, t } from "@/lib/i18n";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
export const won = (n: number) => `₩${Math.round(n).toLocaleString("en-US")}`;
export const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;

const DAY = 86_400_000;
export function ago(iso: string) {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / DAY);
  return days < 1 ? t("Today") : days === 1 ? t("Yesterday") : d.toLocaleDateString(dateLang(), { month: "short", day: "numeric", year: "numeric" });
}
/** "2026-12-15" -> "Tue, Dec 15" without time zone shifts. */
export const day = (ymd: string) =>
  ymd ? new Date(`${ymd}T12:00:00`).toLocaleDateString(dateLang(), { weekday: "short", month: "short", day: "numeric" }) : "";
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function km(aLat: number, aLon: number, bLat: number, bLon: number) {
  const r = Math.PI / 180;
  const h = Math.sin(((bLat - aLat) * r) / 2) ** 2 + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(((bLon - aLon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
export const distance = (d: number) => (d < 1 ? `${Math.round(d * 100) * 10} m` : `${d.toFixed(d < 10 ? 1 : 0)} km`);

const VOICES: Record<string, string> = { ko: "ko-KR", en: "en-US" };
export function speak(text: string, lang: "ko" | "en" = "ko") {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = VOICES[lang];
  u.rate = 0.9;
  speechSynthesis.speak(u);
}
