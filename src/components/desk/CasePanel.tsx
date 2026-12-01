import { Suspense, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useLocation, useNavigate } from "react-router-dom";
import { jumpTo } from "@/lib/desk";
import { InPanelContext, takePanelOpener, type PanelState } from "./casePanelState";

/**
 * Case studies and service pages opened from the homepage slide in as a panel over it, so the visitor never
 * leaves the page they were reading: on phones a sheet from the bottom, on wide screens a panel from the
 * right. The address bar still changes to the page's own URL (so it can be shared, and Back closes it), and
 * every page still exists on its own for search engines and direct visits; only the way it opens from the
 * homepage changes. CaseLink starts it by passing the homepage's location as `background` in the link state.
 * The panel stays open while the visitor follows links inside it; only its content changes.
 */

/** What a screen reader hears when the panel opens: the name of the page inside it. */
const PANEL_TITLES: Record<string, string> = {
  "/claude-code": "How I build with Claude Code",
  "/ai-agents": "AI agent development services",
  "/ai-automation-services": "AI automation services",
  "/case-study/fact-checked-ai-reviews": "Case study: fact-checked AI tool reviews",
  "/case-study/instagram-dm-agent": "Case study: Instagram DM booking agent",
  "/case-study/cold-email-safety-checks": "Case study: cold email, start to finish",
  "/case-study/seller-dashboard": "Case study: the Seller Dashboard",
  "/case-study/amazon-sp-api": "Case study: the SP-API Sync Engine",
  "/case-study/book-sourcing-engine": "Case study: the Book Sourcing Engine",
};

export function CasePanel({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const depth = (location.state as PanelState | null)?.depth ?? 1;
  const [open, setOpen] = useState(true);
  const scroller = useRef<HTMLDivElement>(null);
  // The homepage link that opened the panel, so focus can go back to it when the panel closes.
  const opener = useRef<HTMLElement | null>(null);
  if (opener.current === null) opener.current = takePanelOpener();
  const closing = useRef(false);
  const timer = useRef<number>();

  // Let the panel slide out, then step back through every page opened in it, to the homepage. Only once: a
  // second Close, or Back during the slide-out, must not step back further (off the site).
  // `after` runs once the homepage is back (used to glide to a section).
  const close = (after?: () => void) => {
    if (closing.current) return;
    closing.current = true;
    setOpen(false);
    const key = location.key;
    timer.current = window.setTimeout(() => {
      if (window.history.state?.key !== key) return;
      navigate(-depth);
      if (after) window.setTimeout(after, 80);
    }, 220);
  };

  // The homepage is already under the panel, so a link to it ("See it on the homepage", "See more builds")
  // closes the panel and glides to the section instead of reloading the site.
  const onLinkClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement | null;
    if (!a || a.target === "_blank") return;
    const url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin || url.pathname !== "/") return;
    e.preventDefault();
    const id = decodeURIComponent(url.hash.slice(1));
    close(id ? () => jumpTo(id, `${id}-title`) : undefined);
  };
  // Back (or "Open as a page") removes the panel before the timer fires: cancel it.
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Back during the slide-out, two or more pages deep, lands on an earlier page that is still in the panel:
  // cancel the close and show that page, instead of leaving a closed panel behind the address bar.
  useEffect(() => {
    if (!closing.current) return;
    window.clearTimeout(timer.current);
    closing.current = false;
    setOpen(true);
  }, [location.key]);
  // A new page inside the panel starts at its top.
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && close()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/65 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            opener.current?.focus({ preventScroll: true });
          }}
          className="fixed inset-x-0 bottom-0 z-[61] flex h-[94svh] flex-col overflow-hidden rounded-t-xl border-t border-border bg-background shadow-[var(--e3)] duration-300 ease-out-strong data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom motion-reduce:animate-none lg:inset-y-0 lg:left-auto lg:right-0 lg:h-full lg:w-[min(1040px,94vw)] lg:rounded-none lg:border-l lg:border-t-0 lg:data-[state=closed]:slide-out-to-right lg:data-[state=open]:slide-in-from-right"
        >
          <DialogPrimitive.Title className="sr-only">{PANEL_TITLES[location.pathname] ?? "Page"}</DialogPrimitive.Title>
          <div
            ref={scroller}
            onClick={onLinkClick}
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain"
          >
            <InPanelContext.Provider value={{ close: () => close(), path: location.pathname, scroller }}>
              <Suspense fallback={<div className="h-full" />}>{children}</Suspense>
            </InPanelContext.Provider>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
