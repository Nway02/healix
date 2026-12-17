import { t } from "@/lib/i18n";
import { useState } from "react";
import { Link } from "wouter";
import { Activity, AlertCircle, Calendar, CalendarDays, ChevronRight, CircleUserRound, Droplet, Edit3, Globe, HeartPulse, Languages, Pill, X } from "lucide-react";
import { Button, Card, Field, Input, Select, Sheet, Textarea } from "@/components/ui";
import { EMPTY_PROFILE, useProfile, useVisits, type Profile } from "@/lib/store";
import { day, today } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

const SEVERITY: Record<string, string> = { mild: "Mild", moderate: "Moderate", severe: "Severe" };
type Editing = "profile" | "vitals" | "allergy" | null;

export default function HealthRecord() {
  const [p, save] = useProfile();
  const [visits] = useVisits();
  const { user, signOut, deleteAccount } = useAuth();
  const [accountError, setAccountError] = useState(false);
  const account = (action: () => Promise<void>) => { setAccountError(false); action().catch(() => setAccountError(true)); };
  const [editing, setEditing] = useState<Editing>(null);
  const [draft, setDraft] = useState<Profile>(p);
  const [allergen, setAllergen] = useState("");
  const [severity, setSeverity] = useState("mild");
  const [showCard, setShowCard] = useState(false);
  const [error, setError] = useState("");
  const open = (e: Editing) => { setDraft(p); setError(""); setEditing(e); };
  const commit = (next: Profile) => (save(next) ? setEditing(null) : setError(t("This browser won't save it. Turn off private browsing and try again.")));
  const set = (k: keyof Profile) => (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [k]: e.target.value }));
  const setVital = (k: keyof Profile["vitals"]) => (e: { target: { value: string } }) => setDraft((d) => ({ ...d, vitals: { ...d.vitals, [k]: e.target.value } }));
  const h = Number(p.height), w = Number(p.weight);
  const bmi = h > 50 && w > 0 ? (w / (h / 100) ** 2).toFixed(1) : "--";
  const initials = p.fullName.split(/\s+/).filter(Boolean).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
  const next = visits.filter((v) => v.date >= today()).sort((a, b) => a.date.localeCompare(b.date))[0];
  const pill = "flex items-center gap-1.5 rounded-full border border-white/15 bg-black/20 px-3 py-1 text-sm";

  return (
    <div className="space-y-5 p-5">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-blue-800 p-6 text-white shadow-xl shadow-primary/20">
        <HeartPulse aria-hidden className="absolute -right-10 -top-8 size-48 opacity-10" />
        <div className="relative">
          <div className="flex items-center gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-white/30 bg-white/20 font-display text-2xl font-bold">{initials || <HeartPulse className="size-7" />}</span>
            <h1 className="min-w-0 flex-1 break-words text-2xl font-bold leading-tight">{p.fullName || t("My Health")}</h1>
          </div>
          {p.fullName ? (
            <>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.nationality && <span className={pill}><Globe className="size-4" />{p.nationality}</span>}
                {p.dateOfBirth && <span className={pill}><Calendar className="size-4" />{p.dateOfBirth}</span>}
                {p.bloodType && <span className={pill}><Droplet className="size-4 fill-current" />{t("Type {x}", { x: p.bloodType })}</span>}
              </div>
              <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/20 pt-4">
                {[["Height", p.height ? `${p.height} cm` : "--"], ["Weight", p.weight ? `${p.weight} kg` : "--"], ["BMI", bmi]].map(([k, v]) => <div key={k}><dt className="text-sm text-white/80">{t(k)}</dt><dd className="font-display text-lg font-bold">{v}</dd></div>)}
              </dl>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Button variant="white" className="px-3" onClick={() => setShowCard(true)}><Languages className="size-4" />{t("Korean card")}</Button>
                <Button className="border-2 border-white/40 bg-transparent px-3 shadow-none hover:bg-white/10" onClick={() => open("profile")}><Edit3 className="size-4" />{t("Edit")}</Button>
              </div>
            </>
          ) : (
            <>
              <p className="mt-4 text-[15px] leading-relaxed text-white/90">{t("Add your details once. Then show any doctor your allergies, medicine and emergency contact in Korean.")}</p>
              <Button variant="white" className="mt-5 w-full" onClick={() => open("profile")}>{t("Make my health card")}</Button>
            </>
          )}
        </div>
      </section>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-bold"><AlertCircle className="size-5 text-rose-600" />{t("Allergies")}</h2><Button variant="soft" className="min-h-11 shrink-0 bg-rose-500/10 px-4 text-sm text-rose-700" onClick={() => { setAllergen(""); open("allergy"); }}>{t("Add")}</Button></div>
        {p.allergies.length ? (
          <ul className="space-y-2">{p.allergies.map((a) => (
            <li key={a.id} className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-1 pl-4 pr-1"><span className="flex-1 font-semibold text-rose-950">{a.allergen}</span><span className="text-sm text-rose-800">{t(SEVERITY[a.severity] ?? a.severity)}</span>
              <button type="button" aria-label={t("Remove {x}", { x: a.allergen })} onClick={() => save({ ...p, allergies: p.allergies.filter((x) => x.id !== a.id) })} className="flex size-11 items-center justify-center text-rose-700"><X className="size-4" /></button></li>
          ))}</ul>
        ) : <p className="text-[15px] text-muted-foreground">{t("None added. Include medicine, food and latex.")}</p>}
      </Card>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-bold"><Pill className="size-5 text-primary" />{t("Medicine and conditions")}</h2><Button variant="soft" className="min-h-11 shrink-0 px-4 text-sm" onClick={() => open("profile")}>{t("Edit")}</Button></div>
        <dl className="space-y-3 text-[15px]">
          <div><dt className="text-sm text-muted-foreground">{t("Medicine I take")}</dt><dd className="whitespace-pre-wrap font-medium">{p.medicines || t("None added")}</dd></div>
          <div><dt className="text-sm text-muted-foreground">{t("Medical conditions")}</dt><dd className="whitespace-pre-wrap font-medium">{p.conditions || t("None added")}</dd></div>
        </dl>
      </Card>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-bold"><Activity className="size-5 text-primary" />{t("Vitals")}</h2><Button variant="soft" className="min-h-11 shrink-0 px-4 text-sm" onClick={() => open("vitals")}>{t("Edit")}</Button></div>
        <dl className="grid grid-cols-2 gap-2">
          {[["Blood pressure", p.vitals.bloodPressure, ""], ["Heart rate", p.vitals.heartRate, " bpm"], ["Temperature", p.vitals.temperature, "°C"], ["Oxygen", p.vitals.oxygen, "%"]].map(([k, v, u]) => (
            <div key={k} className="rounded-xl bg-muted p-3.5"><dt className="text-sm text-muted-foreground">{t(k)}</dt><dd className="font-display text-lg font-bold">{v ? v + u : "--"}</dd></div>
          ))}
        </dl>
      </Card>

      <Link href="/appointments" className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-lg shadow-primary/5">
        <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600"><CalendarDays className="size-5" /></span>
        <span className="flex-1"><span className="block font-semibold">{t("My visits")}</span><span className="block text-sm text-muted-foreground">{next ? t("Next: {x}", { x: `${next.clinic}, ${day(next.date)}` }) : t("Plan a visit or find an interpreter")}</span></span>
        <ChevronRight className="size-5 text-muted-foreground" />
      </Link>
      <p className="text-sm leading-relaxed text-muted-foreground">{t("Saved only on this device and never sent to Healix. Anyone using this device can see it, and clearing browser data erases it.")}</p>
      {p.fullName && <button type="button" onClick={() => confirm(t("Erase your health card from this device? This can't be undone.")) && save(EMPTY_PROFILE)} className="min-h-11 text-sm font-semibold text-destructive">{t("Erase my health card")}</button>}
      {user ? (
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <CircleUserRound className="size-10 shrink-0 text-primary" strokeWidth={1.6} />
            <div className="min-w-0"><h2 className="break-words text-lg font-bold leading-tight">{user.firstName || t("My account")}</h2><p className="truncate text-sm text-muted-foreground">{user.email}</p></div>
          </div>
          <Button variant="outline" className="mt-4 w-full" onClick={() => account(signOut)}>{t("Sign out")}</Button>
          <button type="button" onClick={() => confirm(t("Delete your account? This can't be undone. Posts you already shared stay in the community.")) && account(deleteAccount)} className="mt-1 min-h-11 w-full text-sm font-semibold text-destructive">{t("Delete account")}</button>
          {accountError && <p role="alert" className="text-sm text-destructive">{t("Couldn't connect. Check your internet and try again.")}</p>}
        </Card>
      ) : (
        <Link href="/login" className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-lg shadow-primary/5">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/8 text-primary"><CircleUserRound className="size-5" /></span>
          <span className="flex-1"><span className="block font-semibold">{t("Sign in")}</span><span className="block text-sm text-muted-foreground">{t("Use your name when you post in the community")}</span></span>
          <ChevronRight className="size-5 text-muted-foreground" />
        </Link>
      )}

      <Sheet open={editing === "profile"} onClose={() => setEditing(null)} title={t("My details")}>
        <form onSubmit={(e) => { e.preventDefault(); commit(draft); }} className="space-y-4">
          <Field label={t("Full name, as on your ID")}><Input required autoComplete="name" value={draft.fullName} onChange={set("fullName")} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("Nationality")}><Input value={draft.nationality} onChange={set("nationality")} /></Field>
            <Field label={t("Date of birth")}><Input type="date" max={today()} value={draft.dateOfBirth} onChange={set("dateOfBirth")} className="px-3" /></Field>
            <Field label={t("Blood type")}><Select value={draft.bloodType} onChange={set("bloodType")}><option value="">{t("Not sure")}</option>{["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => <option key={b}>{b}</option>)}</Select></Field>
            <Field label={t("NHIS number")}><Input value={draft.nhisNumber} onChange={set("nhisNumber")} /></Field>
            <Field label={t("Height (cm)")}><Input inputMode="decimal" value={draft.height} onChange={set("height")} /></Field>
            <Field label={t("Weight (kg)")}><Input inputMode="decimal" value={draft.weight} onChange={set("weight")} /></Field>
          </div>
          <Field label={t("Medicine I take")} hint={t("Copy the name and dose from the label.")}><Textarea value={draft.medicines} onChange={set("medicines")} /></Field>
          <Field label={t("Medical conditions")}><Textarea value={draft.conditions} onChange={set("conditions")} placeholder={t("Diabetes, asthma, past surgery")} /></Field>
          <Field label={t("Emergency contact")}><Input value={draft.emergencyContact} onChange={set("emergencyContact")} placeholder={t("Name and phone number")} /></Field>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full">{t("Save")}</Button>
        </form>
      </Sheet>
      <Sheet open={editing === "vitals"} onClose={() => setEditing(null)} title={t("Vitals")}>
        <form onSubmit={(e) => { e.preventDefault(); commit(draft); }} className="space-y-4">
          <Field label={t("Blood pressure")}><Input placeholder="120/80" value={draft.vitals.bloodPressure} onChange={setVital("bloodPressure")} /></Field>
          <Field label={t("Heart rate (bpm)")}><Input inputMode="numeric" value={draft.vitals.heartRate} onChange={setVital("heartRate")} /></Field>
          <Field label={t("Temperature (°C)")}><Input inputMode="decimal" value={draft.vitals.temperature} onChange={setVital("temperature")} /></Field>
          <Field label={t("Oxygen (%)")}><Input inputMode="numeric" value={draft.vitals.oxygen} onChange={setVital("oxygen")} /></Field>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full">{t("Save")}</Button>
        </form>
      </Sheet>
      <Sheet open={editing === "allergy"} onClose={() => setEditing(null)} title={t("Add an allergy")}>
        <form onSubmit={(e) => { e.preventDefault(); if (allergen.trim()) commit({ ...p, allergies: [...p.allergies, { id: Date.now(), allergen: allergen.trim(), severity }] }); }} className="space-y-4">
          <Field label={t("Allergic to")}><Input required value={allergen} onChange={(e) => setAllergen(e.target.value)} placeholder={t("Penicillin, peanuts")} /></Field>
          <Field label={t("How serious?")}><Select value={severity} onChange={(e) => setSeverity(e.target.value)}><option value="mild">{t("Mild")}</option><option value="moderate">{t("Moderate")}</option><option value="severe">{t("Severe")}</option></Select></Field>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full">{t("Add allergy")}</Button>
        </form>
      </Sheet>

      <Sheet open={showCard} onClose={() => setShowCard(false)} title={t("Show this to the doctor")}>
        <dl className="divide-y">
          {([["이름", "Name", p.fullName], ["생년월일", "Date of birth", p.dateOfBirth], ["국적", "Nationality", p.nationality], ["혈액형", "Blood type", p.bloodType],
            ["알레르기", "Allergies", p.allergies.map((a) => `${a.allergen} (${{ mild: "경증", moderate: "중등도", severe: "중증" }[a.severity]})`).join(", ")],
            ["복용 중인 약", "Medicine", p.medicines], ["기저질환", "Conditions", p.conditions], ["건강보험 번호", "NHIS number", p.nhisNumber], ["비상 연락처", "Emergency contact", p.emergencyContact]] as const).map(([ko, en, v]) => (
            <div key={en} className="grid grid-cols-[7.5rem_1fr] gap-3 py-3.5"><dt><span lang="ko" className="block font-bold text-primary">{ko}</span><span className="text-[13px] text-muted-foreground">{t(en)}</span></dt><dd className="whitespace-pre-wrap break-words text-lg font-semibold">{v || <span lang="ko" className="font-normal text-muted-foreground">미입력</span>}</dd></div>
          ))}
        </dl>
      </Sheet>
    </div>
  );
}
