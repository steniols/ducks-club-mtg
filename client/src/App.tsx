import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import HomeRpg from "./pages/HomeRpg";

// Tema clássico só é baixado quando alguém abre /classico
const Home = lazy(() => import("./pages/Home"));
// Retrospectiva do ano: página à parte, baixada só quando aberta
const Recap = lazy(() => import("./pages/Recap"));


function Router() {
  return (
    <Switch>
      <Route path={"/"} component={HomeRpg} />
      {/* Tema original: oculto, sem links no site, acessível apenas pela URL */}
      <Route path={"/classico"}>
        <Suspense fallback={null}>
          <Home />
        </Suspense>
      </Route>
      <Route path={"/retrospectiva"}>
        <Suspense fallback={null}>
          <Recap />
        </Suspense>
      </Route>
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
