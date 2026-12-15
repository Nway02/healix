import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Activity, AlertTriangle, ArrowRight, BookOpen, Languages, MapPin, MessageSquare, Mic, Send, ShieldCheck, Square, X } from "lucide-react";
import { PHRASES, type Phrase } from "@triage/phrases";
import { Button, buttonClass, CallButton, Card, Chip, Listen, Segmented, Sheet } from "@/components/ui";
import { DEPTS, EMERGENCIES, TOPICS } from "@/data/departments";
import { canListen, findPhrases, LANGS, listen, triage, warmUp } from "@/lib/ai";
import { cn, speak } from "@/lib/utils";

type Tab = "chat" | "translate";

export default function Assistant() {
  const [tab, setTab] = useState<Tab>(() => (new URLSearchParams(location.search).get("tab") === "translate" ? "translate" : "chat"));
  useEffect(warmUp, []);
  return (
    <div className="flex h-[calc(100dvh-3.5rem-4.25rem-env(safe-area-inset-top)-env(safe-area-inset-bottom)-1px)] flex-col">
      <h1 className="sr-only">Healix AI</h1>
      <div className="px-5 pb-3 pt-4">
        <Segmented value={tab} onChange={setTab} options={[
          { value: "chat", label: "Symptom Chat", icon: <MessageSquare className="size-4" /> },
          { value: "translate", label: "Live Interpreter", icon: <Languages className="size-4" /> },
        ]} />
      </div>
      {tab === "chat" ? <Chat /> : <Interpreter />}
    </div>
  );
}

/* ── Shared message box with microphone ── */
function Composer({ placeholder, busy, onSend, tone = "primary", lang, setLang }: {
  placeholder: string; busy: boolean; onSend: (t: string) => void; tone?: "primary" | "orange"; lang: string; setLang?: (l: string) => void;
}) {
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [listening, setListening] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const send = (t: string) => {
    if (!t.trim() || busy) return;
    onSend(t.trim());
    setText("");
  };
  const mic = () => {
    if (listening) return stop.current?.();
    setNote("");
    setListening(true);
    stop.current = listen(lang, {
      text: setText,
      error: setNote,
      end: (final) => { setListening(false); if (final) setText(final); }, // the user checks the words, then sends
    });
  };
  const color = tone === "orange" ? "bg-orange-600 shadow-orange-600/20 hover:bg-orange-600" : "";
  return (
    <div>
      {note && <p role="status" className="mb-2 flex items-center justify-between gap-2 rounded-xl bg-destructive/8 px-3 py-2 text-sm text-destructive">{note}<button type="button" aria-label="Dismiss" onClick={() => setNote("")} className="p-1"><X className="size-4" /></button></p>}
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-center gap-2">
        {canListen() && (
          <button type="button" onClick={mic} aria-label={listening ? "Stop listening" : "Speak"}
            className={cn("flex size-12 shrink-0 items-center justify-center rounded-full transition", listening ? "bg-destructive text-white" : tone === "orange" ? "bg-orange-500/10 text-orange-700" : "bg-primary/8 text-primary")}>
            {listening ? <Square className="size-4 fill-current" /> : <Mic className="size-5" />}
          </button>
        )}
        <div className="flex min-w-0 flex-1 items-center rounded-2xl border-2 bg-card pl-4 pr-1 focus-within:border-primary">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={400} aria-label={placeholder} placeholder={listening ? "Listening…" : placeholder}
            className="h-12 min-w-0 flex-1 bg-transparent text-base placeholder:text-muted-foreground focus:outline-none" />
          <Button type="submit" aria-label="Send" disabled={!text.trim() || busy} className={cn("min-h-10 w-10 rounded-xl px-0", color)}><Send className="size-[18px]" /></Button>
        </div>
      </form>
      {canListen() && setLang && (
        <label className="mt-2 flex items-center justify-center gap-1.5 text-[13px] text-muted-foreground">
          Microphone language
          <select value={lang} onChange={(e) => setLang(e.target.value)} className="min-h-8 rounded-lg bg-transparent font-semibold text-primary">
            {LANGS.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}

/* ── Symptom chat ── */
type Msg =
  | { who: "you"; text: string }
  | { who: "ai"; text: string }
  | { who: "ai"; kind: "emergency"; id: string; others: string[] }
  | { who: "ai"; kind: "topic"; id: string; others: string[] }
  | { who: "ai"; kind: "ask"; ids: string[] }
  | { who: "ai"; kind: "insurance" };

const STARTERS = ["I have a fever and a cough", "My stomach hurts", "I have a toothache", "I can't sleep"];
const HELLO: Msg = { who: "ai", text: "Hello! I'm Healix AI. Tell me what's wrong, in any language, and I'll help you find the right doctor. How are you feeling today?" };

const deviceLang = () => LANGS.find(([c]) => c.slice(0, 2) === navigator.language.slice(0, 2))?.[0] ?? "en-US";

/** Kept in memory while the app is open, so visiting another tab does not lose the chat. Never stored. */
let savedChat: Msg[] = [HELLO];

function Chat() {
  const [messages, setMessages] = useState<Msg[]>(savedChat);
  useEffect(() => { savedChat = messages; }, [messages]);
  const [busy, setBusy] = useState(false);
  const [lang, setLang] = useState<string>(deviceLang);
  const end = useRef<HTMLDivElement>(null);
  const lastAsked = messages.findLastIndex((m) => m.who === "you");
  const add = (...m: Msg[]) => setMessages((p) => [...p, ...m]);

  const send = async (text: string) => {
    add({ who: "you", text });
    setBusy(true);
    try {
      const r = await triage(text);
      const out: Msg[] = [];
      const topics = r.topics.filter((t) => TOPICS[t]);
      if (r.emergency) out.push({ who: "ai", kind: "emergency", id: r.emergency, others: r.emergency === "em_sui" ? [] : topics });
      if (r.emergency === "em_sui") out.push({ who: "ai", kind: "topic", id: "mind", others: [] });
      else if (!r.emergency) {
        if (r.topics[0] === "insurance") out.push({ who: "ai", kind: "insurance" });
        else if (topics.length && r.sure) out.push({ who: "ai", kind: "topic", id: topics[0], others: topics.slice(1) });
        else if (topics.length) out.push({ who: "ai", kind: "ask", ids: topics });
        else out.push({ who: "ai", text: "I can help with symptoms, clinics and insurance. Try telling me where it hurts or how you feel, for example \"my ear hurts\"." });
      }
      add(...out);
    } catch {
      add({ who: "ai", text: "I couldn't connect just now. Check your internet and try again. If this is an emergency, call 119." });
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const asked = sessionStorage.getItem("healix.ask");
    if (!asked) return;
    sessionStorage.removeItem("healix.ask");
    void send(asked);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Show the question and the start of its answer, so a long answer is read from the top
  useEffect(() => { if (messages.length > 1) end.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [messages, busy]);

  return (
    <>
      <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 pb-4" aria-live="polite">
        {messages.map((m, i) => (
          <motion.div key={i} ref={i === lastAsked ? end : undefined} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={m.who === "you" ? "flex scroll-mt-2 justify-end" : "flex"}>
            <Message m={m} onPick={(id) => add({ who: "you", text: TOPICS[id].label }, { who: "ai", kind: "topic", id, others: [] })} />
          </motion.div>
        ))}
        {messages.length === 1 && !busy && (
          <div className="flex flex-wrap gap-2">{STARTERS.map((s) => <Chip key={s} onClick={() => send(s)}>{s}</Chip>)}</div>
        )}
        {busy && <div className="w-fit rounded-2xl rounded-tl-md border bg-card px-4 py-3.5 text-sm text-muted-foreground shadow-sm">Thinking…</div>}
      </div>
      <div className="border-t bg-card px-5 pb-2.5 pt-3">
        <Composer placeholder="Describe your symptoms" busy={busy} onSend={send} lang={lang} setLang={setLang} />
        <p className="mt-1.5 text-center text-xs text-muted-foreground">Healix is an AI and can be wrong. It doesn't replace a doctor.</p>
      </div>
    </>
  );
}

const bubble = "max-w-[85%] rounded-2xl rounded-tl-md border bg-card px-4 py-3 text-[15px] leading-relaxed shadow-sm";

function Message({ m, onPick }: { m: Msg; onPick: (id: string) => void }) {
  if (m.who === "you") return <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-md bg-primary px-4 py-3 text-[15px] leading-relaxed text-white shadow-md shadow-primary/20">{m.text}</p>;
  if (!("kind" in m)) return <p className={bubble}>{m.text}</p>;

  if (m.kind === "emergency") {
    const crisis = m.id === "em_sui";
    return (
      <div className="w-full rounded-2xl border-2 border-destructive/30 bg-destructive/5 p-4">
        <p className="flex items-center gap-2 font-display text-lg font-bold text-destructive"><AlertTriangle className="size-5 shrink-0" />{crisis ? "Please talk to someone now" : "This could be an emergency"}</p>
        <p className="mb-4 mt-1.5 text-[15px] leading-relaxed">{EMERGENCIES[m.id]} {crisis ? "" : "If it's happening now, call 119. Don't wait for an appointment."}</p>
        <div className="grid gap-2">
          {crisis && <CallButton number="109" variant="danger">Call 109, crisis line</CallButton>}
          <CallButton number="119" variant={crisis ? "outline" : "danger"}>Call 119, ambulance</CallButton>
          {crisis && <CallButton number="1577-1366" variant="outline">Interpreter: 1577-1366</CallButton>}
        </div>
        {m.others.length > 0 && (
          <div className="mt-4 border-t border-destructive/20 pt-3">
            <p className="mb-2 text-sm text-foreground/80">Not what you meant?</p>
            <div className="flex flex-wrap gap-2">{m.others.map((id) => <Chip key={id} onClick={() => onPick(id)}>{TOPICS[id].label}</Chip>)}</div>
          </div>
        )}
      </div>
    );
  }
  if (m.kind === "insurance") {
    return (
      <div className={cn(bubble, "space-y-3")}>
        <p>I can help with costs. With national insurance you pay 30% at a local clinic and up to 60% at a university hospital.</p>
        <Link href="/insurance" className={buttonClass("soft", "w-full")}><ShieldCheck className="size-4" /> Estimate my bill</Link>
      </div>
    );
  }
  if (m.kind === "ask") {
    return (
      <div className={cn(bubble, "w-full max-w-full space-y-3")}>
        <p>I want to get this right. Which one is closest?</p>
        <div className="grid gap-2">
          {m.ids.map((id) => <button key={id} type="button" onClick={() => onPick(id)} className="flex min-h-12 items-center justify-between gap-2 rounded-xl border-2 px-4 text-left font-semibold active:bg-muted">{TOPICS[id].label}<ArrowRight className="size-4 shrink-0 text-primary" /></button>)}
        </div>
        <p className="text-sm text-muted-foreground">None of these? Describe it another way.</p>
      </div>
    );
  }
  const t = TOPICS[m.id];
  const d = DEPTS[t.dept];
  return (
    <Card className="w-full overflow-hidden border-t-4 border-t-accent">
      <div className="space-y-4 p-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-accent"><Activity className="size-4" /> {t.label}</p>
          <p className="mt-2 font-display text-xl font-bold">See: {d.en}</p>
          <p className="mt-1 text-[15px] leading-relaxed text-foreground/85">{t.advice}</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-primary/5 p-3">
          <div className="flex-1">
            <p className="text-[13px] text-muted-foreground">Look for this sign</p>
            <p lang="ko" className="font-display text-2xl font-bold text-primary">{d.ko}</p>
            <p className="text-[13px] text-muted-foreground">{d.say}</p>
          </div>
          <Listen text={d.ko} label={d.en} className="bg-white shadow-sm" />
        </div>
        <dl className="space-y-2 text-sm leading-relaxed">
          <div><dt className="font-semibold">The doctor may ask</dt><dd className="text-foreground/80">{t.ask}</dd></div>
          <div><dt className="font-semibold text-destructive">Call 119 if</dt><dd className="text-foreground/80">{t.emergency}</dd></div>
        </dl>
        <Link href={`/clinics?department=${t.dept}`} className={buttonClass("default", "w-full")}><MapPin className="size-4" /> Find a clinic</Link>
        {m.others.length > 0 && (
          <div>
            <p className="mb-2 text-sm text-muted-foreground">Not quite right?</p>
            <div className="flex flex-wrap gap-2">{m.others.map((id) => <Chip key={id} onClick={() => onPick(id)}>{TOPICS[id].label}</Chip>)}</div>
          </div>
        )}
      </div>
    </Card>
  );
}

/* ── Live interpreter ── */
const BY_EN = new Map(PHRASES.flatMap((g) => g.items).map((p) => [p.en, p]));
type Line = { side: "you" | "staff"; said: string; matches: { phrase: Phrase; close: boolean }[]; pick: number; failed?: boolean };

function Interpreter() {
  const [lines, setLines] = useState<Line[]>([]);
  const [side, setSide] = useState<"you" | "staff">("you");
  const [busy, setBusy] = useState(false);
  const [book, setBook] = useState(false);
  const [show, setShow] = useState<Phrase | null>(null);
  const [lang, setLang] = useState<string>(deviceLang);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (lines.length) end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [lines, busy]);

  const send = async (said: string) => {
    setBusy(true);
    try {
      const found = await findPhrases(said, side);
      const matches = found.flatMap((f) => { const phrase = BY_EN.get(f.en); return phrase ? [{ phrase, close: f.close }] : []; });
      setLines((p) => [...p, { side, said, matches, pick: 0 }]);
    } catch {
      setLines((p) => [...p, { side, said, matches: [], pick: 0, failed: true }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 pb-4" aria-live="polite">
        {lines.length === 0 && !busy && (
          <div className="rounded-2xl border bg-card p-5 shadow-lg shadow-primary/5">
            <p className="font-display text-lg font-bold">Ready to interpret</p>
            <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">Say or type what you need in your language. Healix finds the matching hospital phrase, then plays it or shows it in Korean.</p>
            <div className="mt-4 flex flex-wrap gap-2">{["My throat hurts", "How much is it?", "I'm allergic to penicillin"].map((s) => <Chip key={s} onClick={() => send(s)}>{s}</Chip>)}</div>
          </div>
        )}
        {lines.map((l, i) => <InterpretedLine key={i} line={l} onShow={setShow} onPick={(pick) => setLines((p) => p.map((x, j) => (j === i ? { ...x, pick } : x)))} />)}
        {busy && <p className="text-sm text-muted-foreground">Finding the phrase…</p>}
        <div ref={end} />
      </div>
      <div className="border-t bg-card px-5 pb-3 pt-3">
        <div className="mb-3 flex items-center gap-2">
          <div className="grid flex-1 grid-cols-2 gap-1 rounded-xl bg-muted p-1">
            <button type="button" aria-pressed={side === "you"} onClick={() => setSide("you")} className={cn("min-h-11 rounded-lg text-sm font-semibold", side === "you" ? "bg-primary text-white" : "text-muted-foreground")}>You speak</button>
            <button type="button" aria-pressed={side === "staff"} onClick={() => setSide("staff")} className={cn("min-h-11 rounded-lg text-sm font-semibold", side === "staff" ? "bg-orange-600 text-white" : "text-muted-foreground")}>Staff <span lang="ko">한국어</span></button>
          </div>
          <Button variant="outline" onClick={() => setBook(true)} className="px-3.5"><BookOpen className="size-4" /> Phrases</Button>
        </div>
        <Composer key={side} busy={busy} onSend={send} tone={side === "staff" ? "orange" : "primary"} placeholder={side === "staff" ? "한국어로 말씀해 주세요" : "Type in your language"}
          lang={side === "staff" ? "ko-KR" : lang} setLang={side === "staff" ? undefined : setLang} />
      </div>

      <Sheet open={book} onClose={() => setBook(false)} title="Hospital phrases">
        <div className="space-y-6">
          {PHRASES.map((g) => (
            <section key={g.id}>
              <h3 className="mb-2 font-bold text-primary">{g.label}</h3>
              <ul className="divide-y rounded-2xl border">
                {g.items.map((p) => (
                  <li key={p.en} className="flex items-center gap-3 px-4 py-2.5">
                    <button type="button" onClick={() => { setBook(false); setShow(p); }} className="min-w-0 flex-1 text-left">
                      <span className="block text-[15px] font-semibold">{p.en}</span><span lang="ko" className="block text-sm text-muted-foreground">{p.ko}</span>
                    </button>
                    <Listen text={p.ko} label={p.en} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Sheet>

      <Sheet open={!!show} onClose={() => setShow(null)} title="Show this to staff">
        {show && (
          <div className="space-y-5">
            <p lang="ko" className="rounded-2xl bg-gradient-to-br from-primary to-accent p-6 font-display text-[34px] font-bold leading-snug text-white">{show.ko}</p>
            <div><p className="text-lg font-semibold">{show.say}</p><p className="text-muted-foreground">{show.en}</p></div>
            <Button className="w-full" onClick={() => speak(show.ko)}>Play in Korean</Button>
          </div>
        )}
      </Sheet>
    </>
  );
}

function InterpretedLine({ line, onPick, onShow }: { line: Line; onPick: (i: number) => void; onShow: (p: Phrase) => void }) {
  const you = line.side === "you";
  const m = line.matches[line.pick];
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("rounded-2xl border p-4", you ? "border-primary/15 bg-primary/5" : "border-orange-500/25 bg-orange-500/5")}>
      <p className="text-sm text-muted-foreground"><span className="sr-only">{you ? "You said: " : "Staff said: "}</span>{line.said}</p>
      {m ? (
        <>
          <div className="mt-2 flex items-start gap-3">
            <button type="button" onClick={() => onShow(m.phrase)} className="min-w-0 flex-1 text-left">
              <span lang={you ? "ko" : "en"} className={cn("block font-display text-xl font-bold leading-snug", you ? "text-primary" : "text-orange-700")}>{you ? m.phrase.ko : m.phrase.en}</span>
              <span lang={you ? "en" : "ko"} className="mt-0.5 block text-sm text-foreground/80">{you ? `Means: ${m.phrase.en}` : m.phrase.ko}</span>
            </button>
            {you && <Listen text={m.phrase.ko} label={m.phrase.en} className="bg-white shadow-sm" />}
          </div>
          {!m.close && <p className="mt-2 text-sm font-medium text-amber-800">Closest phrase. Check the meaning before you use it.</p>}
          {line.matches.length > 1 && (
            <div className="mt-3 border-t pt-3">
              <p className="mb-1.5 text-[13px] text-muted-foreground">Or did {you ? "you" : "they"} mean</p>
              <div className="flex flex-col items-start gap-1">{line.matches.map((o, i) => i !== line.pick && <button key={i} type="button" onClick={() => onPick(i)} className="min-h-10 text-left text-sm font-semibold text-primary underline decoration-primary/30 underline-offset-4">{o.phrase.en}</button>)}</div>
            </div>
          )}
        </>
      ) : (
        <div className="mt-2 space-y-3">
          <p className="text-[15px]">{line.failed ? "I couldn't connect. Check your internet and try again." : "I don't have a phrase for that yet. An interpreter can help by phone."}</p>
          <CallButton number="1577-1366" variant="outline" className="w-full">Danuri interpreter, 1577-1366</CallButton>
        </div>
      )}
    </motion.div>
  );
}
