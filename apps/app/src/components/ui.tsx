import { t } from "@/lib/i18n";
import { forwardRef, useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Phone, Volume2, X } from "lucide-react";
import { useLocation } from "wouter";
import { cn, speak, tel } from "@/lib/utils";

export const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("rounded-2xl border bg-card shadow-lg shadow-primary/5", className)} {...props} />
);

const BUTTON = {
  default: "bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90",
  white: "bg-white text-primary shadow-lg shadow-black/15 hover:bg-white/90",
  outline: "border-2 bg-card text-foreground hover:bg-muted",
  soft: "bg-primary/8 text-primary hover:bg-primary/12",
  danger: "bg-destructive text-white shadow-md shadow-destructive/20 hover:bg-destructive/90",
};
export const buttonClass = (variant: keyof typeof BUTTON = "default", className?: string) =>
  cn("inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45", BUTTON[variant], className);
export const Button = ({ variant, className, type = "button", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BUTTON }) => (
  <button type={type} className={buttonClass(variant, className)} {...props} />
);
export const CallButton = ({ number, children, variant = "default", className }: { number: string; children?: ReactNode; variant?: keyof typeof BUTTON; className?: string }) => (
  <a href={tel(number)} className={buttonClass(variant, className)}><Phone className="size-4 shrink-0" />{children ?? number}</a>
);

const FIELD = "w-full rounded-xl border-2 bg-card px-4 text-base placeholder:text-muted-foreground/80 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition";
export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(FIELD, "h-12 min-w-0", className)} {...props} />
));
Input.displayName = "Input";
export const Textarea = ({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea className={cn(FIELD, "min-h-28 py-3", className)} {...props} />;
export const Select = ({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) => <select className={cn(FIELD, "select-arrow h-12 pr-10", className)} {...props} />;
export const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold">{label}</span>
    {children}
    {hint && <span className="mt-1.5 block text-sm text-muted-foreground">{hint}</span>}
  </label>
);

export const Badge = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span className={cn("inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary", className)} {...props} />
);
export const Chip = ({ active, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) => (
  <button type="button" aria-pressed={active} className={cn("min-h-11 shrink-0 rounded-full border-2 px-4 text-sm font-semibold transition", active ? "border-primary bg-primary text-white" : "bg-card text-foreground", className)} {...props} />
);
export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: ReactNode }[] }) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-2xl border bg-muted p-1">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={cn("flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition", value === o.value ? "bg-primary text-white shadow-sm" : "text-muted-foreground")}>
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  );
}

export function PageTitle({ title, text, back }: { title: string; text?: string; back?: boolean }) {
  const [, go] = useLocation();
  return (
    <div>
      {back && (
        <button type="button" onClick={() => (history.length > 1 ? history.back() : go("/"))} className="-ml-2 mb-1 flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold text-primary">
          <ArrowLeft className="size-4" /> {t("Back")}
        </button>
      )}
      <h1 className="text-[28px] font-bold leading-tight">{title}</h1>
      {text && <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{text}</p>}
    </div>
  );
}

export const Listen = ({ text, label, className }: { text: string; label: string; className?: string }) => (
  <button type="button" aria-label={`${t("Play in Korean")}: ${label}`} onClick={(e) => { e.stopPropagation(); speak(text); }}
    className={cn("flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/8 text-primary active:scale-95", className)}>
    <Volume2 className="size-5" />
  </button>
);

/** The website's pop-up window, opening from the bottom of the phone screen. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const key = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
      before?.focus?.();
    };
  }, [open]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/45" />
          <motion.div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "tween", duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative flex max-h-[90dvh] w-full max-w-[480px] flex-col rounded-t-3xl bg-card shadow-2xl outline-none">
            <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
              <h2 className="text-lg font-bold">{title}</h2>
              <button type="button" onClick={onClose} aria-label={t("Close")} className="-mr-2 flex size-11 items-center justify-center rounded-full text-muted-foreground"><X className="size-5" /></button>
            </div>
            <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function PhoneList({ lines }: { lines: { tel: string; name: string; about: string }[] }) {
  return (
    <Card className="divide-y overflow-hidden">
      {lines.map((l) => (
        <a key={l.tel} href={tel(l.tel)} className="flex min-h-16 items-center gap-3 px-4 py-3 active:bg-muted">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary"><Phone className="size-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold">{t(l.name)}</span>
            <span className="block text-sm leading-snug text-muted-foreground">{t(l.about)}</span>
          </span>
          <span className="shrink-0 whitespace-nowrap font-display text-[15px] font-bold text-primary">{l.tel}</span>
        </a>
      ))}
    </Card>
  );
}
