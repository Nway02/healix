import { t } from "@/lib/i18n";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, CalendarDays, ChevronRight, Languages, MapPin, MessageSquare, Send, ShieldCheck, UserCheck, UserRound, Users } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { useProfile, useVisits } from "@/lib/store";
import { day, today } from "@/lib/utils";

const QUICK_LINKS = [
  { title: "Symptom Checker", desc: "Find out which doctor you need", icon: MessageSquare, href: "/chatbot", color: "text-purple-600", bg: "bg-purple-500/10" },
  { title: "Live Interpreter", desc: "Speak and show Korean", icon: Languages, href: "/chatbot?tab=translate", color: "text-blue-600", bg: "bg-blue-500/10" },
  { title: "Find a Clinic", desc: "Real clinics on a map", icon: MapPin, href: "/clinics", color: "text-emerald-600", bg: "bg-emerald-500/10" },
  { title: "NHIS Calculator", desc: "Estimate your hospital bill", icon: ShieldCheck, href: "/insurance", color: "text-orange-600", bg: "bg-orange-500/10" },
];

export default function Home() {
  const [, go] = useLocation();
  const [text, setText] = useState("");
  const [profile] = useProfile();
  const [visits] = useVisits();
  const next = visits.filter((v) => v.date >= today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const ask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sessionStorage.setItem("healix.ask", text.trim()); // not in the address, so symptoms stay out of browser history
    go("/chatbot");
  };

  // "Care Without *Borders*": the part between stars is highlighted
  const [before, accent, after] = t("Care Without *Borders*").split("*");

  return (
    <div className="space-y-7 p-5">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0048b4] via-[#0a56c9] to-[#0b7fae] p-6 text-white shadow-xl shadow-primary/25">
        <svg viewBox="0 0 200 200" aria-hidden className="absolute -right-14 -top-12 size-56 opacity-[0.13]"><path d="M75 10h50v65h65v50h-65v65H75v-65H10V75h65z" fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" /><path d="M88 34h24v54h54v24h-54v54H88v-54H34V88h54z" fill="#fff" /></svg>
        <div className="relative">
          <h1 className="text-[34px] font-bold leading-[1.1]">{before}<span className="italic text-sky-200">{accent}</span>{after}</h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-white/90">{t("Korean healthcare in your language. Tell Healix AI what's wrong, in any language.")}</p>
          <form onSubmit={ask} className="mt-5 flex gap-2 rounded-2xl bg-white p-1.5 shadow-lg shadow-black/15">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={400} aria-label={t("Describe your symptoms")} placeholder={t("My stomach hurts…")}
              className="h-12 min-w-0 flex-1 rounded-xl bg-transparent px-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none" />
            <Button type="submit" aria-label={t("Ask Healix AI")} className="w-12 px-0"><Send className="size-5" /></Button>
          </form>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">{t("Everything you need in one place")}</h2>
        <div className="grid grid-cols-2 gap-3">
          {QUICK_LINKS.map((q) => (
            <Link key={q.title} href={q.href} className="rounded-2xl border bg-card p-4 shadow-lg shadow-primary/5 transition active:scale-[0.98]">
              <span className={`mb-3 flex size-11 items-center justify-center rounded-xl ${q.bg}`}><q.icon className={`size-[22px] ${q.color}`} /></span>
              <span className="block font-display text-base font-bold leading-tight">{t(q.title)}</span>
              <span className="mt-1 block text-[13px] leading-snug text-muted-foreground">{t(q.desc)}</span>
            </Link>
          ))}
        </div>
      </section>

      <Link href="/appointments" className="flex items-center gap-4 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/8 to-accent/8 p-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10"><UserCheck className="size-6 text-primary" /></span>
        <span className="flex-1">
          <span className="block font-display text-base font-bold">{t("Need a human interpreter?")}</span>
          <span className="block text-sm leading-snug text-muted-foreground">{t("Call a public interpreter line, or plan your visit.")}</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-primary" />
      </Link>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold">{t("Your health overview")}</h2>
          <Link href="/health-record" className="flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">{t("Open")} <ArrowRight className="size-4" /></Link>
        </div>
        <Card className="divide-y overflow-hidden">
          <Link href="/health-record" className="flex items-center gap-3 p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><UserRound className="size-5" /></span>
            <span className="flex-1">
              <span className="block font-semibold">{profile.fullName || t("Make your health card")}</span>
              <span className="block text-sm text-muted-foreground">
                {profile.fullName ? [profile.bloodType && t("Type {x}", { x: profile.bloodType }), profile.allergies.length ? t(profile.allergies.length === 1 ? t("1 allergy") : t("{n} allergies"), { n: profile.allergies.length }) : t("No allergies added")].filter(Boolean).join(", ") : t("Show a doctor your allergies and medicine in Korean.")}
              </span>
            </span>
            <ChevronRight className="size-5 text-muted-foreground" />
          </Link>
          {next && (
            <Link href="/appointments" className="flex items-center gap-3 p-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600"><CalendarDays className="size-5" /></span>
              <span className="flex-1"><span className="block font-semibold">{next.clinic}</span><span className="block text-sm text-muted-foreground">{day(next.date)} {next.time}</span></span>
              <ChevronRight className="size-5 text-muted-foreground" />
            </Link>
          )}
        </Card>
      </section>

      <Link href="/community" className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-primary to-accent p-5 text-white shadow-lg shadow-primary/20">
        <Users className="size-7 shrink-0" />
        <span className="flex-1"><span className="block font-display text-lg font-bold">{t("Expat Health Community")}</span><span className="block text-sm text-white/90">{t("Ask questions and share experiences.")}</span></span>
        <ChevronRight className="size-5 shrink-0" />
      </Link>
    </div>
  );
}
