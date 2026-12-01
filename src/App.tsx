import { Component, lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { IS_CRAWLER } from "@/lib/desk";
import { ScrollToTop } from "@/components/ScrollToTop";
import { CasePanel } from "@/components/desk/CasePanel";
import type { PanelState } from "@/components/desk/casePanelState";
import Index from "./pages/Index";

// Other pages load on demand, so the homepage ships only what it shows.
const ClaudeCode = lazy(() => import("./pages/ClaudeCode"));
const AiAgents = lazy(() => import("./pages/AiAgents"));
const AiAutomationServices = lazy(() => import("./pages/AiAutomationServices"));
const CaseStudyFactCheckedReviews = lazy(() => import("./pages/CaseStudyFactCheckedReviews"));
const CaseStudyInstagramAgent = lazy(() => import("./pages/CaseStudyInstagramAgent"));
const CaseStudyColdEmail = lazy(() => import("./pages/CaseStudyColdEmail"));
const CaseStudyBookSourcing = lazy(() => import("./pages/CaseStudyBookSourcing"));
const CaseStudySpApi = lazy(() => import("./pages/CaseStudySpApi"));
const CaseStudySellerDashboard = lazy(() => import("./pages/CaseStudySellerDashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));

const Blank = () => <div className="min-h-screen bg-background" />;

/**
 * If a page fails to load or render (most often a case study whose chunk a
 * deploy replaced while this tab was open), show a plain way out instead of
 * an empty page. While main.tsx is already reloading for a fresh build, stay
 * blank so the message doesn't flash.
 */
class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (document.documentElement.hasAttribute("data-reloading")) return <Blank />;
    return (
      <main className="flex min-h-screen items-center">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <h1 className="h-section max-w-[20ch] font-display font-semibold text-foreground">
            This page didn’t load.
          </h1>
          <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-muted-foreground md:text-[17px]">
            The site may have been updated while you had it open. Reloading usually fixes it.
          </p>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base">
            <a
              href={window.location.href}
              onClick={(e) => {
                e.preventDefault();
                window.location.reload();
              }}
              className="inline-flex min-h-11 items-center text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 ease-out-strong [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-foreground"
            >
              Reload the page
            </a>
            <a
              href="/"
              className="inline-flex min-h-11 items-center text-muted-foreground underline decoration-border underline-offset-4 transition-colors duration-150 ease-out-strong [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
            >
              Go to the homepage
            </a>
          </p>
        </div>
      </main>
    );
  }
}

/** Every page but the homepage, by path: shown on its own, or in a panel over the homepage. */
const OTHER_PAGES: [string, JSX.Element][] = [
  ["/claude-code", <ClaudeCode />],
  ["/ai-agents", <AiAgents />],
  ["/ai-automation-services", <AiAutomationServices />],
  ["/case-study/fact-checked-ai-reviews", <CaseStudyFactCheckedReviews />],
  ["/case-study/instagram-dm-agent", <CaseStudyInstagramAgent />],
  ["/case-study/cold-email-safety-checks", <CaseStudyColdEmail />],
  ["/case-study/book-sourcing-engine", <CaseStudyBookSourcing />],
  ["/case-study/amazon-sp-api", <CaseStudySpApi />],
  ["/case-study/seller-dashboard", <CaseStudySellerDashboard />],
];

const Pages = () => {
  const location = useLocation();
  // Opened from the homepage: the homepage stays mounted underneath, and the page shows in a panel.
  const background = (location.state as PanelState | null)?.background;
  const base = background ?? location;
  // A new route gets a fresh boundary, so Back recovers from a failed page.
  return (
    <>
      <PageBoundary key={base.pathname}>
        <Suspense fallback={<Blank />}>
          <Routes location={base}>
            <Route path="/" element={<Index />} />
            {OTHER_PAGES.map(([path, el]) => (
              <Route key={path} path={path} element={el} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </PageBoundary>
      {background && (
        // One panel for the whole visit (it stays open while the visitor follows links inside it); the page in
        // it gets its own boundary, so a page that fails to load says so inside the open panel.
        <CasePanel key={background.key}>
          <PageBoundary key={location.pathname}>
            <Routes>
              {OTHER_PAGES.map(([path, el]) => (
                <Route key={path} path={path} element={el} />
              ))}
            </Routes>
          </PageBoundary>
        </CasePanel>
      )}
    </>
  );
};

const App = () => (
  // reducedMotion="user": entrance transforms drop for visitors who ask for
  // less motion; opacity (which carries comprehension) stays.
  <MotionConfig reducedMotion={IS_CRAWLER ? "always" : "user"}>
    <div className="relative z-[1]">
      <BrowserRouter>
        <ScrollToTop />
        <Pages />
      </BrowserRouter>
    </div>
  </MotionConfig>
);

export default App;
