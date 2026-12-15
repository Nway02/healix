import { t } from "@/lib/i18n";
import { lazy, Suspense } from "react";
import { Link, Route, Switch } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import ErrorBoundary from "@/components/error-boundary";
import { useLang } from "@/lib/i18n";
import Layout from "@/components/layout";
import { PageTitle, buttonClass } from "@/components/ui";
import Home from "@/pages/home";
import Assistant from "@/pages/assistant";
import Insurance from "@/pages/insurance";
import Community from "@/pages/community";
import HealthRecord from "@/pages/health-record";
import Appointments from "@/pages/appointments";

const Clinics = lazy(() => import("@/pages/clinics")); // the map code is only needed here
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });

const NotFound = () => (
  <div className="space-y-5 p-5">
    <PageTitle title={t("Page not found")} text={t("This page doesn't exist or has moved.")} />
    <Link href="/" className={buttonClass()}>{t("Go to Home")}</Link>
  </div>
);

export default function App() {
  useLang(); // changing the language re-renders every page without losing what the user is doing
  return (
    <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <Layout>
          <Suspense fallback={<p className="p-5 text-muted-foreground">{t("Loading the map…")}</p>}>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/chatbot" component={Assistant} />
              <Route path="/clinics" component={Clinics} />
              <Route path="/insurance" component={Insurance} />
              <Route path="/community" component={Community} />
              <Route path="/appointments" component={Appointments} />
              <Route path="/health-record" component={HealthRecord} />
              <Route component={NotFound} />
            </Switch>
          </Suspense>
        </Layout>
      </MotionConfig>
    </QueryClientProvider>
    </ErrorBoundary>
  );
}
