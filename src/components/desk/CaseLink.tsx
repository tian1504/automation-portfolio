import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useStill } from "@/lib/desk";
import { setPanelOpener, usePanelLinkState } from "./casePanelState";

/**
 * The link from a build to its own page ("Read the case study", "How I build AI agents"). It used to be an
 * underlined line of text, and visitors could miss it, so it is a button now: an outline, the label, and a
 * solid square with the arrow, the same 5px square as the numbered steps on the page. On paper grounds the
 * square and arrow re-ink with the page (--door-ink). `label` names the destination for screen readers when the
 * visible text alone would be vague; it should start with the visible text.
 */
const CASE_LINK_CLASS =
  "group relative inline-flex min-h-11 [overflow:clip] [overflow-clip-margin:2px] items-center gap-3 rounded-md border border-foreground/25 bg-foreground/[0.03] py-1.5 pl-4 pr-1.5 text-left text-[15px] font-medium leading-snug text-foreground transition-[border-color,background-color,transform] duration-150 ease-out-strong active:scale-[0.98] [@media(hover:hover)_and_(pointer:fine)]:hover:border-foreground/60 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.07]";

/** The light that circles the button (styles: .case-beam in index.css). It rests while off screen. */
const Beam = () => {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-paused", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <span ref={ref} aria-hidden className="case-beam" />;
};

/** The arrow block on the right of the button. */
const CaseLinkArrow = () => (
  <span
    aria-hidden
    className="grid h-8 w-8 shrink-0 place-items-center rounded-[5px] bg-foreground text-[hsl(var(--door-ink))]"
  >
    <ArrowRight className="h-4 w-4 transition-transform duration-150 ease-out-strong [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5" />
  </span>
);

export const CaseLink = ({
  to,
  children = "Read the case study",
  label,
  className = "",
}: {
  to: string;
  children?: string;
  label?: string;
  className?: string;
}) => {
  // From the homepage (or inside a panel) the page opens in a panel over it; anywhere else, as a page.
  const state = usePanelLinkState();
  // No beam for crawlers or reduced motion (the CSS also drops it for a live reduced-motion setting).
  const still = useStill();
  return (
    <Link
      to={to}
      state={state}
      onClick={(e) => {
        if (state?.depth === 1) setPanelOpener(e.currentTarget);
      }}
      aria-label={label} className={`${CASE_LINK_CLASS} ${className}`}>
      {!still && <Beam />}
      <span>{children}</span>
      <CaseLinkArrow />
    </Link>
  );
};

/**
 * A link back to a section of the homepage ("See it on the homepage"), in the same button with the same light.
 * A plain <a>, so a page opened on its own reloads the homepage and the browser jumps to the section. Inside a
 * panel over the homepage, CasePanel catches the click instead: the panel closes and the homepage glides to it.
 */
export const HomeAnchorLink = ({
  href,
  children,
  label,
  className = "",
}: {
  href: string;
  children: string;
  label?: string;
  className?: string;
}) => {
  const still = useStill();
  return (
    <a href={href} aria-label={label} className={`${CASE_LINK_CLASS} ${className}`}>
      {!still && <Beam />}
      <span>{children}</span>
      <CaseLinkArrow />
    </a>
  );
};
