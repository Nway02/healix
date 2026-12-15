import { t } from "@/lib/i18n";
import { Component, type ReactNode } from "react";
import { Button, CallButton } from "@/components/ui";

/** If a page fails, show a way back instead of a blank screen. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col justify-center gap-3 bg-background p-6">
        <h1 className="text-2xl font-bold">{t("Something went wrong")}</h1>
        <p className="mb-2 text-muted-foreground">{t("This page stopped working. Your saved details are still on this device.")}</p>
        <Button onClick={() => location.assign("/")}>{t("Go to Home")}</Button>
        <CallButton number="119" variant="danger">{t("Emergency: call 119")}</CallButton>
      </div>
    );
  }
}
