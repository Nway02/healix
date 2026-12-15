import { t } from "@/lib/i18n";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { CalendarPlus, Clock, ExternalLink, Globe, LocateFixed, MapPin, Navigation, Phone, Search, Stethoscope } from "lucide-react";
import ClinicMap, { type Bounds, type View } from "@/components/map";
import { Badge, Button, buttonClass, CallButton, Card, Chip, Input, Segmented, Sheet } from "@/components/ui";
import { DEPTS, type Dept } from "@/data/departments";
import { HOSPITALS, SOURCES, type Hospital } from "@/data/hospitals";
import { useLang, type Lang } from "@/lib/i18n";
import { distance, km, tel } from "@/lib/utils";

type Row = [ko: string, en: string, lat: number, lon: number, kind: string, depts: Dept[], phone: string];
type Place = { key: string; name: string; ko: string; lat: number; lon: number; kind: string; depts: Dept[]; phone: string; hospital?: Hospital };

const KIND: Record<string, string> = { clinic: "Clinic", hospital: "Hospital", dental: "Dental clinic", oriental: "Korean medicine clinic", public: "Public health center" };
const HOSPITAL_LANGUAGE: Partial<Record<Lang, string>> = { zh: "Chinese", ja: "Japanese", vi: "Vietnamese" };
const VERIFIED: Place[] = HOSPITALS.map((h) => ({ key: h.id, name: h.name, ko: h.ko, lat: h.lat, lon: h.lon, kind: h.depts[0] === "dental" ? "dental" : h.depts[0] === "all" ? "hospital" : "clinic", depts: h.depts, phone: h.desks[0].tel, hospital: h }));
const SEOUL: View = { lat: 37.545, lon: 127.0, zoom: 11 };
const CITY_HALL: View = { lat: 37.5665, lon: 126.978, zoom: 14 };
const MAX_PINS = 350;

const loadAll = async (): Promise<Place[]> => {
  const res = await fetch("/data/clinics.json");
  if (!res.ok) throw new Error("Could not load clinics");
  return ((await res.json()) as Row[]).map(([ko, en, lat, lon, kind, depts, phone], i) => ({ key: `o${i}`, name: en || ko, ko, lat, lon, kind, depts, phone }));
};
const directions = (p: Place) => `https://map.kakao.com/link/to/${encodeURIComponent(p.ko)},${p.lat},${p.lon}`;
const kakaoSearch = (p: Place) => `https://map.kakao.com/link/search/${encodeURIComponent(p.ko)}`;
const googleMap = (p: Place) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.hospital ? `${p.name} ${p.hospital.city}` : `${p.ko} ${p.lat},${p.lon}`)}`;

export default function Clinics() {
  const params = useMemo(() => new URLSearchParams(location.search), []);
  const asked = params.get("department");
  const start = asked && asked in DEPTS ? (asked as Dept) : "all";
  const [mode, setMode] = useState<"friendly" | "all">(start !== "all" || params.has("near") ? "all" : "friendly");
  const [dept, setDept] = useState<Dept>(start);
  const [search, setSearch] = useState("");
  const query = useDeferredValue(search.trim().toLowerCase());
  const [view, setView] = useState<View>(mode === "all" ? CITY_HALL : SEOUL);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [me, setMe] = useState<{ lat: number; lon: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState<Place | null>(null);
  const mine = HOSPITAL_LANGUAGE[useLang()];
  const everything = useQuery({ queryKey: ["clinics"], queryFn: loadAll, staleTime: Infinity, enabled: mode === "all" });

  /** Your position is used inside this page only. It isn't sent to Healix. */
  const locate = () => {
    if (!navigator.geolocation) return setNote(t("This browser can't share your location. Move the map to your area instead."));
    setLocating(true);
    setNote("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        const here = { lat: coords.latitude, lon: coords.longitude };
        if (here.lat < 32 || here.lat > 39.5 || here.lon < 123 || here.lon > 133) return setNote(t("You seem to be outside Korea. Move the map to the area you need."));
        setMe(here);
        setMode("all");
        setView({ ...here, zoom: 14 });
      },
      (e) => { setLocating(false); setNote(e.code === 1 ? t("Location is turned off for this site. Allow it in your browser settings, or move the map to your area.") : t("Couldn't find your location. Move the map to your area instead.")); },
      { timeout: 10_000, maximumAge: 60_000 },
    );
  };
  useEffect(() => { if (params.has("near")) locate(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const chips = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = chips.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (on) chips.current!.scrollLeft = on.offsetLeft - 20;
  }, [dept]);

  const { found, total } = useMemo(() => {
    // Hospitals that speak the app language come first
    const speaks = (p: Place) => Number(!!mine && !!p.hospital?.languages.includes(mine));
    const list = mode === "friendly" ? VERIFIED : everything.data ?? [];
    const mid = me ?? (bounds ? { lat: (bounds.south + bounds.north) / 2, lon: (bounds.west + bounds.east) / 2 } : view);
    const hits = list.filter((p) =>
      (dept === "all" || p.depts.includes(dept) || p.depts.includes("all")) &&
      (!query || `${p.name} ${p.ko} ${p.hospital?.city ?? ""} ${p.hospital?.address ?? ""}`.toLowerCase().includes(query)) &&
      // "All clinics" shows what is on the map, unless you are searching by name
      (mode === "friendly" || query || !bounds || (p.lat > bounds.south && p.lat < bounds.north && p.lon > bounds.west && p.lon < bounds.east)));
    const sorted = hits.map((p) => ({ ...p, km: km(mid.lat, mid.lon, p.lat, p.lon) })).sort((a, b) => speaks(b) - speaks(a) || a.km - b.km);
    return { found: sorted.slice(0, MAX_PINS), total: sorted.length };
  }, [mode, everything.data, dept, mine, query, bounds, me, view]);

  const pins = useMemo(() => found.map((p) => ({ key: p.key, lat: p.lat, lon: p.lon, name: p.name, star: !!p.hospital })), [found]);
  const open = (key: string) => setSelected(found.find((p) => p.key === key) ?? null);

  return (
    <div>
      <div className="space-y-3 px-5 pb-4 pt-5">
        <h1 className="text-[28px] font-bold leading-tight">{t("Clinic Finder")}</h1>
        <Segmented value={mode} onChange={(m) => { setMode(m); setView(m === "friendly" ? SEOUL : me ? { ...me, zoom: 14 } : CITY_HALL); }} options={[{ value: "friendly", label: t("Foreigner-friendly") }, { value: "all", label: t("All clinics") }]} />
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label={t("Search clinics")} placeholder={mode === "friendly" ? t("Hospital name or city") : t("Clinic name, in any area")} className="pl-11" />
        </div>
      </div>
      <div ref={chips} className="no-scrollbar relative flex gap-2 overflow-x-auto px-5 pb-4">
        <Chip active={dept === "all"} onClick={() => setDept("all")}>{t("All")}</Chip>
        {(Object.keys(DEPTS) as (keyof typeof DEPTS)[]).map((d) => <Chip key={d} active={dept === d} onClick={() => setDept(d)}>{t(DEPTS[d].en)}</Chip>)}
      </div>

      <div className="relative h-[300px] border-y">
        <ClinicMap pins={pins} view={view} me={me} selected={selected?.key ?? null} onMove={setBounds} onSelect={open} />
        <Button variant="white" onClick={locate} disabled={locating} className="absolute bottom-7 left-3 z-10 min-h-11 px-4 text-sm"><LocateFixed className="size-4" />{locating ? t("Locating…") : t("Near me")}</Button>
      </div>

      <div className="space-y-4 p-5">
        {note && <p role="status" className="rounded-xl bg-amber-100 px-4 py-3 text-sm leading-relaxed text-amber-950">{note}</p>}
        <div className="flex min-h-11 items-center justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground" aria-live="polite">
            {mode === "all" && everything.isLoading ? t("Loading clinics…") : <>{t(mode === "all" && !query ? (total === 1 ? t("1 place on this map") : t("{n} places on this map")) : total === 1 ? t("1 place") : t("{n} places"), { n: total.toLocaleString() })}{dept !== "all" && ` · ${t(DEPTS[dept].en)}`}</>}
          </p>
        </div>

        {everything.isError && mode === "all" && <Card className="p-5 text-center"><p className="mb-3">{t("Couldn't load the clinics.")}</p><Button variant="outline" onClick={() => everything.refetch()}>{t("Try again")}</Button></Card>}
        {total === 0 && !(mode === "all" && (everything.isLoading || everything.isError)) && (
          <Card className="p-6 text-center">
            <MapPin className="mx-auto mb-3 size-9 text-muted-foreground/50" />
            <p className="font-semibold">{t("No clinics here")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{query ? t("Try another spelling, or the Korean name.") : t("Move or zoom out the map, or choose another department.")}</p>
            <Button variant="outline" className="mt-4" onClick={() => { setSearch(""); setDept("all"); }}>{t("Clear filters")}</Button>
          </Card>
        )}
        <ul className="space-y-3">{found.slice(0, 40).map((p) => <li key={p.key}><ClinicCard p={p} showKm={!!me} onOpen={() => setSelected(p)} /></li>)}</ul>
        {total > 40 && <p className="text-center text-sm text-muted-foreground">{t("Showing 40 of them. Zoom in to see others.")}</p>}
        <p className="text-xs leading-relaxed text-muted-foreground">
          {mode === "friendly" ? t("Phone numbers come from the Korea Tourism Organization, the UK government and the Swiss Embassy. Call before you visit, because details can change.") : t("Clinics come from OpenStreetMap contributors. Departments are read from the clinic's name, and some entries may be out of date. Call or check before you go.")}
        </p>
      </div>

      <Sheet open={!!selected} onClose={() => setSelected(null)} title={selected?.hospital ? t("Hospital details") : t("Clinic details")}>{selected && <Details p={selected} />}</Sheet>
    </div>
  );
}

const deptNames = (d: Dept[]) => (d.includes("all") ? [t("All departments")] : d.map((x) => t(DEPTS[x as keyof typeof DEPTS].en)));

function ClinicCard({ p, showKm, onOpen }: { p: Place & { km: number }; showKm: boolean; onOpen: () => void }) {
  return (
    <Card className="p-4">
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <span className="flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="block font-display text-[17px] font-bold leading-snug">{p.name}</span>
            {p.ko !== p.name && <span lang="ko" className="block text-sm text-muted-foreground">{p.ko}</span>}
          </span>
          {showKm && <Badge className="shrink-0 bg-primary/10">{distance(p.km)}</Badge>}
        </span>
        <span className="mt-2.5 flex flex-wrap gap-1.5">{(p.depts.length ? deptNames(p.depts) : [t(KIND[p.kind])]).map((d) => <Badge key={d}>{d}</Badge>)}</span>
        {p.hospital && (
          <span className="mt-3 block space-y-1.5 text-sm text-foreground/80">
            <span className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{p.hospital.address}, {p.hospital.city}</span>
            <span className="flex gap-2"><Globe className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{p.hospital.languages.map((l) => t(l)).join(", ") || t("Call to ask about languages")}</span>
          </span>
        )}
      </button>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {p.phone ? <a href={tel(p.phone)} className={buttonClass("default", "min-h-11 px-3 text-sm")}><Phone className="size-4" />{t("Call")}</a>
          : <a href={kakaoSearch(p)} target="_blank" rel="noreferrer" className={buttonClass("outline", "min-h-11 px-3 text-sm")}><Phone className="size-4" />{t("Find number")}</a>}
        <a href={directions(p)} target="_blank" rel="noreferrer" className={buttonClass("soft", "min-h-11 px-3 text-sm")}><Navigation className="size-4" />{t("Directions")}</a>
      </div>
    </Card>
  );
}

function Details({ p }: { p: Place }) {
  const [, go] = useLocation();
  const h = p.hospital;
  const row = "flex gap-3 text-[15px] leading-relaxed";
  return (
    <div className="space-y-5">
      <div><h3 className="text-2xl font-bold leading-tight">{p.name}</h3>{p.ko !== p.name && <p lang="ko" className="mt-1 text-lg text-muted-foreground">{p.ko}</p>}</div>
      <div className="space-y-3">
        {h && <p className={row}><MapPin className="mt-0.5 size-5 shrink-0 text-primary" />{h.address}, {h.city}</p>}
        <p className={row}><Stethoscope className="mt-0.5 size-5 shrink-0 text-primary" />{p.depts.length ? deptNames(p.depts).join(", ") : `${t(KIND[p.kind])}. ${t("Call to ask what they treat.")}`}</p>
        {h?.hours && <p className={row}><Clock className="mt-0.5 size-5 shrink-0 text-primary" /><span>{h.hours.replace("Mon-Fri", t("Mon-Fri"))}<span className="block text-sm text-muted-foreground">{t("International desk. Closed on public holidays.")}</span></span></p>}
      </div>
      <div className="grid gap-2">
        {h ? h.desks.map((d) => <CallButton key={d.tel} number={d.tel} variant={d === h.desks[0] ? "default" : "outline"}>{d.tel}{d.note && <span className="font-normal">{d.note.split(", ").map((x) => t(x)).join(", ")}</span>}</CallButton>)
          : p.phone ? <CallButton number={p.phone} />
          : <a href={kakaoSearch(p)} target="_blank" rel="noreferrer" className={buttonClass()}><Phone className="size-4" />{t("Find phone and hours on Kakao Map")}</a>}
        <a href={directions(p)} target="_blank" rel="noreferrer" className={buttonClass("soft")}><Navigation className="size-4" />{t("Directions in Kakao Map")}</a>
        <div className="grid grid-cols-2 gap-2">
          <a href={googleMap(p)} target="_blank" rel="noreferrer" className={buttonClass("outline", "px-3 text-sm")}><ExternalLink className="size-4" />{t("Google Maps")}</a>
          {h?.site ? <a href={h.site} target="_blank" rel="noreferrer" className={buttonClass("outline", "px-3 text-sm")}><Globe className="size-4" />{t("Website")}</a> : <a href={kakaoSearch(p)} target="_blank" rel="noreferrer" className={buttonClass("outline", "px-3 text-sm")}><ExternalLink className="size-4" />{t("Kakao Map")}</a>}
        </div>
        <Button variant="outline" onClick={() => { sessionStorage.setItem("healix.plan", JSON.stringify({ clinic: p.name, tel: p.phone })); go("/appointments"); }}><CalendarPlus className="size-4" />{t("Plan a visit here")}</Button>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{t("Source: {x}", { x: t(h ? SOURCES[h.source] : SOURCES.osm) })}</p>
    </div>
  );
}
