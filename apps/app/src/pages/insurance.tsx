import { t } from "@/lib/i18n";
import { useState } from "react";
import { Calculator, CheckCircle2, ChevronDown, ExternalLink, Shield } from "lucide-react";
import { Card, Field, Input, PhoneList, Segmented, Select, PageTitle } from "@/components/ui";
import { GUIDE_SECTIONS } from "@/data/nhis-guide";
import { INSURANCE_LINES } from "@/data/numbers";
import { cn, won } from "@/lib/utils";

/** Outpatient share paid by the patient in cities, from the NHIS benefits table (nhis.or.kr). */
const PLACES = {
  clinic: { label: "Local clinic (의원)", rate: 30 },
  hospital: { label: "Hospital (병원)", rate: 40 },
  general: { label: "General hospital (종합병원)", rate: 50 },
  tertiary: { label: "University hospital (상급종합병원)", rate: 60 },
  pharmacy: { label: "Pharmacy (약국)", rate: 30 },
};

export default function Insurance() {
  const [tab, setTab] = useState<"calculator" | "guide">("calculator");
  const [insured, setInsured] = useState("yes");
  const [place, setPlace] = useState<keyof typeof PLACES>("clinic");
  const [cost, setCost] = useState("50000");
  const total = Math.min(Number(cost) || 0, 1_000_000_000);
  const rate = insured === "yes" ? PLACES[place].rate : 100;
  const pay = (total * rate) / 100;

  return (
    <div className="space-y-5 p-5">
      <PageTitle title={t("NHIS Insurance Guide")} text={t("Korea's national health insurance, explained for foreigners.")} />
      <Segmented value={tab} onChange={setTab} options={[{ value: "calculator", label: t("Calculator"), icon: <Calculator className="size-4" /> }, { value: "guide", label: t("Guide"), icon: <Shield className="size-4" /> }]} />

      {tab === "calculator" ? (
        <>
          <div className="rounded-3xl bg-gradient-to-br from-primary to-accent p-6 text-white shadow-xl shadow-primary/20" aria-live="polite">
            <p className="font-medium text-white/90">{t("You pay about")}</p>
            <p className="font-display text-[44px] font-bold leading-tight tabular-nums">{won(pay)}</p>
            <div className="mt-4 space-y-2.5 rounded-2xl bg-black/20 p-4 text-[15px] tabular-nums">
              <p className="flex justify-between gap-3"><span>{t("Full cost")}</span><span>{won(total)}</span></p>
              <p className="flex justify-between gap-3 text-emerald-200"><span className="flex items-center gap-2"><CheckCircle2 className="size-4" />{t("NHIS pays ({n}%)", { n: 100 - rate })}</span><span>-{won(total - pay)}</span></p>
            </div>
          </div>
          <Card className="space-y-4 p-5">
            <Field label={t("Do you have national insurance?")}><Select value={insured} onChange={(e) => setInsured(e.target.value)}><option value="yes">{t("Yes, NHIS")}</option><option value="no">{t("No insurance")}</option></Select></Field>
            <Field label={t("Where are you going?")}><Select value={place} onChange={(e) => setPlace(e.target.value as keyof typeof PLACES)}>{Object.entries(PLACES).map(([k, p]) => <option key={k} value={k}>{t(p.label)}</option>)}</Select></Field>
            <Field label={t("Cost before insurance (won)")}><Input inputMode="numeric" value={cost} onChange={(e) => setCost(e.target.value.replace(/\D/g, "").slice(0, 10))} className="text-lg tabular-nums" /></Field>
          </Card>
          <p className="text-sm leading-relaxed text-muted-foreground">{t("This is an estimate for outpatient visits in cities, using NHIS rates. Treatments NHIS doesn't cover cost the full price.")}{' '}{place === "tertiary" && insured === "yes" && t("Bring a referral letter (진료의뢰서) from a clinic to a university hospital, or you may pay the full price.")}</p>
        </>
      ) : (
        <div className="space-y-3">{GUIDE_SECTIONS.map((s) => <Section key={s.id} s={s} />)}</div>
      )}

      <section>
        <h2 className="mb-3 text-xl font-bold">{t("Call for help")}</h2>
        <PhoneList lines={INSURANCE_LINES} />
        <p className="mt-2 text-sm text-muted-foreground">{t("From outside Korea:")}{" "}<a className="font-semibold text-primary" href="tel:+82338112001">+82-33-811-2001</a></p>
      </section>
      <a href="https://www.nhis.or.kr/english/index.do" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-lg shadow-primary/5">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/8 text-primary"><Shield className="size-5" /></span>
        <span className="flex-1"><span className="block font-semibold">{t("Check my NHIS premium")}</span><span className="block text-sm text-muted-foreground">{t("Official NHIS website, in English")}</span></span>
        <ExternalLink className="size-4 text-muted-foreground" />
      </a>
    </div>
  );
}

function Section({ s }: { s: (typeof GUIDE_SECTIONS)[number] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-card shadow-lg shadow-primary/5", s.border)}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={cn("flex w-full items-center gap-3 p-4 text-left", open && s.bg)}>
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl border", s.bg, s.border)}><s.icon className={cn("size-5", s.color)} /></span>
        <span className="flex-1"><span className="block font-display text-base font-bold">{t(s.title)}</span><span className="block text-sm text-muted-foreground">{t(s.desc)}</span></span>
        <ChevronDown className={cn("size-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className={cn("space-y-3 px-4 pb-4", s.bg)}>
          {s.items.map((item) => (
            <div key={item.q} className="rounded-xl bg-white p-4">
              <h3 className={cn("mb-1.5 text-[15px] font-bold", s.color)}>{t(item.q)}</h3>
              {item.intro && <p className="text-[15px] leading-relaxed text-foreground/85">{t(item.intro)}</p>}
              {item.bullets && <ul className="list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-foreground/85">{item.bullets.map((b) => <li key={b}>{t(b)}</li>)}</ul>}
              {item.numbered && <ol className="list-decimal space-y-1 pl-5 text-[15px] leading-relaxed text-foreground/85">{item.numbered.map((b) => <li key={b}>{t(b)}</li>)}</ol>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
