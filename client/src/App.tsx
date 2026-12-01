import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import EvCharging from "./pages/EvCharging";

function AppRouter() {
  const [location] = useLocation();
  useEffect(() => {
    document.title = "Neural Operators for EV Charging — Charge / Operators";
    if (window.location.hash) {
      requestAnimationFrame(() =>
        document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
      );
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location]);
  return (
    <Switch>
      <Route path="/" component={EvCharging} />
      <Route path="/ev-charging" component={EvCharging} />
      <Route component={EvCharging} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster theme="light" />
          <AppRouter />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
