import { t } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { CalendarDays, CalendarPlus, Phone, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { Button, buttonClass, Card, Field, Input, PageTitle, PhoneList, Sheet, Textarea } from "@/components/ui";
import { INTERPRETER_LINES } from "@/data/numbers";
import { useVisits, type Visit } from "@/lib/store";
import { day, tel, today } from "@/lib/utils";

const blank = () => ({ clinic: "", tel: "", date: today(), time: "", reason: "" });

/** Calendar file, so the phone's own calendar can send the reminder. */
function addToCalendar(v: Visit) {
  const esc = (s: string) => s.replace(/([\;,])/g, "\\$1").replace(/\n/g, "\\n");
  const d = v.date.replace(/-/g, "");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Healix//EN", "BEGIN:VEVENT", `UID:${v.id}@healix`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    v.time ? `DTSTART;TZID=Asia/Seoul:${d}T${v.time.replace(":", "")}00` : `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${esc(t("Doctor: {x}", { x: v.clinic }))}`, `DESCRIPTION:${esc([v.reason, v.tel].filter(Boolean).join("\n"))}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "healix-visit.ics" });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Appointments() {
  const [visits, save] = useVisits();
  const [form, setForm] = useState<ReturnType<typeof blank> | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const plan = sessionStorage.getItem("healix.plan");
    if (!plan) return;
    sessionStorage.removeItem("healix.plan");
    setForm({ ...blank(), ...JSON.parse(plan) });
  }, []);
  const set = (k: keyof ReturnType<typeof blank>) => (e: { target: { value: string } }) => setForm((f) => f && { ...f, [k]: e.target.value });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (save([...visits, { ...form, id: Date.now() }])) { setForm(null); setError(""); } else setError(t("This browser won't save it. Turn off private browsing and try again."));
  };
  const sorted = [...visits].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const upcoming = sorted.filter((v) => v.date >= today());
  const past = sorted.filter((v) => v.date < today()).reverse();

  const Item = ({ v }: { v: Visit }) => (
    <Card className="p-4">
      <p className="font-display text-[17px] font-bold">{v.clinic}</p>
      <p className="text-[15px] text-primary">{day(v.date)} {v.time}</p>
      {v.reason && <p className="mt-1 text-sm text-muted-foreground">{v.reason}</p>}
      <div className="mt-3 flex gap-2">
        {v.tel && <a href={tel(v.tel)} className={buttonClass("soft", "min-h-11 flex-1 px-3 text-sm")}><Phone className="size-4" />{t("Call")}</a>}
        {v.date >= today() && <Button variant="outline" className="min-h-11 flex-1 px-3 text-sm" onClick={() => addToCalendar(v)}><CalendarPlus className="size-4" />{t("Calendar")}</Button>}
        <Button variant="outline" aria-label={t("Delete visit to {x}", { x: v.clinic })} className="min-h-11 w-11 px-0 text-destructive" onClick={() => confirm(t("Delete your visit to {x}?", { x: v.clinic })) && save(visits.filter((x) => x.id !== v.id))}><Trash2 className="size-4" /></Button>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6 p-5">
      <PageTitle back title={t("Visits and interpreters")} text={t("Plan a hospital visit and get language help for the day.")} />

      <section>
        <h2 className="mb-1 text-xl font-bold">{t("Talk to an interpreter")}</h2>
        <p className="mb-3 text-[15px] leading-relaxed text-muted-foreground">{t("These public lines can interpret by phone while you are at the hospital. Pass your phone to the staff or use speaker.")}</p>
        <PhoneList lines={INTERPRETER_LINES} />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">{t("My visits")}</h2>
        {upcoming.length ? <div className="space-y-3">{upcoming.map((v) => <Item key={v.id} v={v} />)}</div> : (
          <Card className="p-6 text-center"><CalendarDays className="mx-auto mb-3 size-9 text-primary/50" /><p className="font-semibold">{t("No upcoming visits")}</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t("Call the hospital to book, then save the date here.")}</p><Link href="/clinics" className={buttonClass("soft", "mt-4")}>{t("Find a clinic")}</Link></Card>
        )}
        <Button className="mt-3 w-full" onClick={() => setForm(blank())}>{t("Add a visit")}</Button>
      </section>
      {past.length > 0 && <section><h2 className="mb-3 text-xl font-bold">{t("Past visits")}</h2><div className="space-y-3">{past.map((v) => <Item key={v.id} v={v} />)}</div></section>}
      <p className="text-xs text-muted-foreground">{t("Visits are saved only on this device.")}</p>

      <Sheet open={!!form} onClose={() => setForm(null)} title={t("Add a visit")}>
        {form && (
          <form onSubmit={submit} className="space-y-4">
            <p className="rounded-xl bg-primary/5 p-3.5 text-sm leading-relaxed">{t("This is your own reminder. It doesn't book with the hospital, so call them first.")}</p>
            {form.tel && <a href={tel(form.tel)} className={buttonClass("soft", "w-full")}><Phone className="size-4" />{t("Call {x} to book", { x: form.tel })}</a>}
            <Field label={t("Hospital or clinic")}><Input required value={form.clinic} onChange={set("clinic")} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t("Date")}><Input type="date" required value={form.date} onChange={set("date")} className="px-3" /></Field>
              <Field label={t("Time")}><Input type="time" value={form.time} onChange={set("time")} className="px-3" /></Field>
            </div>
            <Field label={t("Reason (optional)")}><Textarea value={form.reason} onChange={set("reason")} /></Field>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full">{t("Save visit")}</Button>
          </form>
        )}
      </Sheet>
    </div>
  );
}
