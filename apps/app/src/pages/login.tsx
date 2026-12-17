import { t } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, Lock } from "lucide-react";
import { Button, Field, Input, Segmented } from "@/components/ui";
import LanguageMenu from "@/components/language-menu";
import { setWelcomed, useAuth } from "@/lib/auth";

const message = (code: string) => {
  switch (code) {
    case "wrong": return t("The email or password is wrong.");
    case "email_used": return t("This email already has an account. Sign in instead.");
    case "too_many": return t("Too many tries. Wait 15 minutes, then try again.");
    case "invalid": return t("Check your email. Your password needs at least 8 characters.");
    default: return t("Couldn't connect. Check your internet and try again.");
  }
};

export default function Login() {
  const [, go] = useLocation();
  const { user, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => { setError(""); setF((p) => ({ ...p, [k]: e.target.value })); };
  const enter = () => { setWelcomed(); go("/", { replace: true }); };
  useEffect(() => { if (user) enter(); }, [user]); // signed in here, or already signed in before

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await (mode === "in" ? signIn(f.email, f.password) : signUp(f.name, f.email, f.password));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-card px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)] shadow-2xl shadow-primary/10">
      <div className="flex h-14 items-center justify-between">
        <a href="tel:119" className="flex min-h-11 items-center text-sm font-bold text-destructive">{t("Emergency: call 119")}</a>
        <LanguageMenu />
      </div>
      <main className="flex flex-1 flex-col justify-center py-4">
        <div className="mb-7 text-center">
          <img src="/icons/healix.svg" alt="" className="mx-auto h-24 w-auto" />
          <h1 className="mt-4 text-[32px] font-bold leading-tight">Healix</h1>
          <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{t("Korean healthcare in your language.")}</p>
        </div>

        <Segmented value={mode} onChange={(m) => { setMode(m); setError(""); }} options={[{ value: "in", label: t("Sign in") }, { value: "up", label: t("Create account") }]} />
        <form onSubmit={submit} className="mt-5 space-y-4">
          {mode === "up" && <Field label={t("Display name")}><Input required maxLength={40} autoComplete="nickname" value={f.name} onChange={set("name")} /></Field>}
          <Field label={t("Email")}><Input required type="email" inputMode="email" autoCapitalize="none" autoComplete="email" maxLength={254} value={f.email} onChange={set("email")} /></Field>
          <Field label={t("Password")} hint={mode === "up" ? t("At least 8 characters") : undefined}>
            <span className="relative block">
              <Input required type={show ? "text" : "password"} minLength={mode === "up" ? 8 : undefined} maxLength={200} autoCapitalize="none" autoComplete={mode === "in" ? "current-password" : "new-password"} value={f.password} onChange={set("password")} className="pr-12" />
              <button type="button" aria-label={t("Show password")} aria-pressed={show} onClick={() => setShow(!show)} className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center text-muted-foreground">{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
            </span>
          </Field>
          {error && <p role="alert" className="text-sm font-medium text-destructive">{message(error)}</p>}
          <Button type="submit" disabled={busy} className="w-full">{busy ? t("One moment…") : mode === "in" ? t("Sign in") : t("Create account")}</Button>
        </form>
        <Button variant="outline" onClick={enter} className="mt-3 w-full">{t("Continue as guest")}</Button>
        <p className="mt-5 flex gap-2 text-sm leading-relaxed text-muted-foreground"><Lock className="mt-0.5 size-4 shrink-0" />{t("You can use everything without an account. Your health details stay on this phone and are never added to your account.")}</p>
      </main>
    </div>
  );
}
