import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { LANGUAGES, setLanguage, t, useLang, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Globe button in the header. It changes the language of the whole app, including the microphone. */
export default function LanguageMenu() {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", key); };
  }, [open]);
  const pick = (l: Lang) => setLanguage(l).then(() => { setOpen(false); setFailed(false); }, () => setFailed(true));
  return (
    <div ref={box} className="relative">
      <button type="button" aria-label={`${t("Language")}: ${LANGUAGES[lang].name}`} aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex min-h-10 items-center gap-1.5 rounded-full bg-primary/8 px-3 text-sm font-semibold text-primary">
        <Globe className="size-[18px]" /><span>{LANGUAGES[lang].short}</span><ChevronDown className={cn("size-3.5 transition-transform max-[359px]:hidden", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute -right-20 top-full mt-2 w-56 overflow-hidden rounded-2xl border bg-card p-1.5 shadow-xl">
          {(Object.keys(LANGUAGES) as Lang[]).map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={l === lang} onClick={() => pick(l)}
              className={cn("flex min-h-11 w-full items-center justify-between rounded-xl px-3.5 text-left text-[15px]", l === lang ? "bg-primary/10 font-semibold text-primary" : "text-foreground active:bg-muted")}>
              {LANGUAGES[l].name}{l === lang && <Check className="size-4" />}
            </button>
          ))}
          {failed && <p role="alert" className="px-3.5 py-2 text-sm text-destructive">{t("Couldn't load this language. Check your internet.")}</p>}
        </div>
      )}
    </div>
  );
}
