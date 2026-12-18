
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
import { isV1Path } from "@/lib/routes";

const queryClient = new QueryClient();

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

/* The "Trip" type system styles the original portfolio (/v1) only; v2 brings
   its own type (Hanken Grotesk) and must not inherit Trip's heading font,
   weights and size remaps. */
const useIsV2 = () => {
  const { pathname } = useLocation();
  return !isV1Path(pathname);
};

/* /v2/about#x → /about#x, and so on. */
const FromV2 = () => {
  const { pathname, search, hash } = useLocation();
  return <Navigate to={`${pathname.replace(/^\/v2/, "") || "/"}${search}${hash}`} replace />;
};

const TypeShell = ({ children }: { children: React.ReactNode }) => {
  const isV2 = useIsV2();
  return <div data-ts={isV2 ? undefined : "trip"}>{children}</div>;
};

/* v2 keeps the native pointer and leaves out the custom cursor and the
   Snake game; the original portfolio keeps both. */
const ClassicExtras = () => {
  const isV2 = useIsV2();
  useEffect(() => {
    document.documentElement.classList.toggle("is-v2", isV2);
  }, [isV2]);
  if (isV2) return null;
  return (
    <>
      <CursorAndProgress />
      <SnakeGame />
    </>
  );
};

/* v2 is light only. Forcing the theme there leaves the visitor's saved choice
   for the original portfolio untouched. */
const Themed = ({ children }: { children: React.ReactNode }) => {
  const isV2 = useIsV2();
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" storageKey="portfolio-theme" forcedTheme={isV2 ? "light" : undefined}>
      {children}
    </ThemeProvider>
  );
};

const App = () => (
  <BrowserRouter>
    <Themed>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
          <ScrollToTop />
          <ClassicExtras />
          <TypeShell>
            <Routes>
              <Route path="/" element={<HomeV2 />} />
              <Route path="/playground" element={<PlaygroundV2 />} />
              <Route path="/about" element={<AboutV2 />} />
              <Route path="/projects/:slug" element={<CaseStudyV2 />} />
              {/* The original portfolio, kept as it was. */}
              <Route path="/v1" element={<Index />} />
              <Route path="/v1/about" element={<About />} />
              <Route path="/v1/projects/:projectId" element={<ProjectDetail />} />
              {/* Links shared while v2 lived at /v2 keep working. */}
              <Route path="/v2/*" element={<FromV2 />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </TypeShell>
      </TooltipProvider>
    </QueryClientProvider>
    </Themed>
  </BrowserRouter>
);

export default App;
