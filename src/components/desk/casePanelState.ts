import { createContext, useContext, type RefObject } from "react";
import { useLocation, type Location } from "react-router-dom";

/** Link state for a page opened in a panel over the homepage (see CasePanel.tsx). */
export type PanelState = { background?: Location; depth?: number };

/**
 * Inside a panel: the page's own top bar becomes the panel's bar (CaseStudyBar reads this), and scroll-driven
 * parts of the page follow the panel's scroller instead of the window.
 */
export const InPanelContext = createContext<{
  close: () => void;
  path: string;
  scroller: RefObject<HTMLDivElement>;
} | null>(null);
export const useInPanel = () => useContext(InPanelContext);

/** The link state that opens a page in a panel when the link is on the homepage or already in a panel. */
export function usePanelLinkState(): PanelState | undefined {
  const location = useLocation();
  const state = location.state as PanelState | null;
  if (state?.background) return { background: state.background, depth: (state.depth ?? 1) + 1 };
  if (location.pathname === "/") return { background: location, depth: 1 };
  return undefined;
}

/** The homepage link that last opened a panel, so focus can return to it on close (Safari does not focus links on click). */
let opener: HTMLElement | null = null;
export const setPanelOpener = (el: HTMLElement) => {
  opener = el;
};
export const takePanelOpener = () => {
  const el = opener;
  opener = null;
  return el;
};
