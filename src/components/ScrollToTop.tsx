import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import type { PanelState } from "@/components/desk/casePanelState";

// React Router keeps the previous scroll position across route changes, so
// arriving on a shorter page from deep in the home page lands mid- or
// end-of-page. Reset to the top whenever the pathname changes; in-page hash
// scrolling (e.g. /#builds) is handled by the Index page itself afterwards.
// A page opened in a panel over the homepage (and closing it) leaves the
// homepage exactly where the visitor was.
export const ScrollToTop = () => {
  const location = useLocation();
  const inPanel = !!(location.state as PanelState | null)?.background;
  const wasPanel = useRef(inPanel);
  useEffect(() => {
    if (!inPanel && !wasPanel.current) window.scrollTo(0, 0);
    wasPanel.current = inPanel;
  }, [location.pathname, inPanel]);
  return null;
};
