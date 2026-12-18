
import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import Index from "./pages/Index";
import HomeV2 from "./pages/HomeV2";
import AboutV2 from "./pages/AboutV2";
import CaseStudyV2 from "./pages/CaseStudyV2";
import PlaygroundV2 from "./pages/PlaygroundV2";
import About from "./pages/About";
import ProjectDetail from "./pages/ProjectDetail";
import NotFound from "./pages/NotFound";
import { CursorAndProgress } from "./components/CursorAndProgress";
import { SnakeGame } from "./components/SnakeGame";
import { ThemeProvider } from "next-themes";

const queryClient = new QueryClient();

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

/* The "Trip" type system styles every route except the v2 preview,
   which brings its own type (Hanken Grotesk) and must not inherit Trip's
   heading font, weights and size remaps. */
const TypeShell = ({ children }: { children: React.ReactNode }) => {
  const { pathname } = useLocation();
  const isV2 = pathname === "/v2" || pathname.startsWith("/v2/");
  return <div data-ts={isV2 ? undefined : "trip"}>{children}</div>;
};

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="dark" storageKey="portfolio-theme">
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CursorAndProgress />
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <TypeShell>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/v2" element={<HomeV2 />} />
              <Route path="/v2/playground" element={<PlaygroundV2 />} />
              <Route path="/v2/about" element={<AboutV2 />} />
              <Route path="/v2/projects/:slug" element={<CaseStudyV2 />} />
              <Route path="/v2/*" element={<Navigate to="/v2" replace />} />
              <Route path="/about" element={<About />} />
              <Route path="/projects/:projectId" element={<ProjectDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <SnakeGame />
          </TypeShell>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
