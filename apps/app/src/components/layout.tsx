import { t } from "@/lib/i18n";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { House, MapPinned, MessageSquare, Phone, ShieldCheck, UserRound } from "lucide-react";
import { Button, PhoneList, Sheet } from "@/components/ui";
import { EMERGENCY_LINES } from "@/data/numbers";
import LanguageMenu from "@/components/language-menu";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/clinics", label: "Clinics", icon: MapPinned },
  { href: "/chatbot", label: "Healix AI", icon: MessageSquare },
  { href: "/insurance", label: "NHIS", icon: ShieldCheck },
  { href: "/health-record", label: "My Health", icon: UserRound },
];

export default function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [help, setHelp] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [location]); // braces matter: newer Chrome returns a Promise here
  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-background shadow-2xl shadow-primary/10">
      <header className="sticky top-0 z-30 border-b bg-card pt-[env(safe-area-inset-top)]">
        <div className="flex h-14 items-center justify-between px-5 max-[359px]:px-3">
          <Link href="/" className="flex min-h-11 items-center gap-2.5 max-[359px]:gap-1.5">
            <img src="/icons/healix.svg" alt="" className="h-7 w-auto" />
            <span className="font-display text-xl font-bold tracking-tight">Healix</span>
          </Link>
          <div className="flex items-center gap-2 max-[359px]:gap-1.5">
          <LanguageMenu />
          <button type="button" onClick={() => setHelp(true)} className="flex min-h-10 items-center gap-1.5 rounded-full bg-destructive/10 px-4 max-[359px]:px-3 text-sm font-bold text-destructive">
            <Phone className="size-4" /> SOS
          </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col pb-[calc(4.25rem+env(safe-area-inset-bottom))]">{children}</main>

      <nav aria-label="Healix" className="fixed bottom-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t bg-card pb-[env(safe-area-inset-bottom)]">
        <div className="grid h-[4.25rem] grid-cols-5">
          {TABS.map((tab) => {
            const active = tab.href === "/" ? location === "/" : location.startsWith(tab.href);
            return (
              <Link key={tab.href} href={tab.href} aria-current={active ? "page" : undefined}
                className={cn("flex flex-col items-center justify-center gap-1 text-[11px] font-semibold", active ? "text-primary" : "text-muted-foreground")}>
                <span className={cn("flex h-7 w-14 items-center justify-center rounded-full transition", active && "bg-primary/10")}><tab.icon className="size-[22px]" strokeWidth={active ? 2.4 : 2} /></span>
                {t(tab.label)}
              </Link>
            );
          })}
        </div>
      </nav>

      <Sheet open={help} onClose={() => setHelp(false)} title={t("Get help now")}>
        <p className="mb-4 text-[15px] leading-relaxed text-muted-foreground">{t("Tap a number to call. If you can't speak Korean, say your language first, for example \"English please\".")}</p>
        <PhoneList lines={EMERGENCY_LINES} />
        <Link href="/clinics?near=1" onClick={() => setHelp(false)}><Button variant="outline" className="mt-4 w-full">{t("Show hospitals near me")}</Button></Link>
      </Sheet>
    </div>
  );
}
