import { useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CaseStudyBar } from "@/components/desk/PresenterNav";
import { CaseLink } from "@/components/desk/CaseLink";
import { BrandIcon, type IconKey } from "@/components/desk/BrandIcon";
import { useInPanel } from "@/components/desk/casePanelState";
import { PlainHeading } from "@/components/PlainHeading";
import { BOOKING_URL, useStill } from "@/lib/desk";

/**
 * Case study: the cold-email project from start to finish, the safety checks
 * and the lead list behind them. Every fact here comes from
 * src/components/desk/OutreachChapter.tsx (GATES, ROWS, the unsubscribe
 * finding, LEAD_ROWS), public/llms.txt, or the project's own notes, re-checked
 * on 1 Dec 2026 (the STAGES below).
 * Rule from the source: show what the system checks, never how the campaigns
 * did. The unsubscribe finding is the only result the client agreed to show.
 * All text is plain markup (no fade-in), so every word is in the pre-rendered
 * HTML for readers and crawlers that never scroll.
 */

/**
 * The project in order, as a flow: one station per stage on a drawn line, with the tools used at that stage. Two offers for one
 * client, sent as 4 campaigns: backflow testing offered to property managers (2 campaigns) and referrals from
 * pest controllers and strata managers (2). Stages 1 to 3 describe the pest controller list only; how the
 * strata list was built is not in the notes. Tools: only the six confirmed for this project. Instantly has no
 * mark in the open icon set and no brand page, so it shows as its name alone.
 */
type Tool = { name: string; icon?: IconKey };
type Stage = { title: string; body: string; out?: string; tools: Tool[]; pest?: boolean };

const MAPS: Tool = { name: "Google Maps", icon: "googlemaps" };
const APIFY: Tool = { name: "Apify", icon: "apify" };
const BRAVE: Tool = { name: "Brave", icon: "brave" };
const NODE: Tool = { name: "Node.js", icon: "nodedotjs" };
const INSTANTLY: Tool = { name: "Instantly" };

const STAGES: Stage[] = [
  {
    title: "Find",
    body: "A Google Maps search, run through Apify.",
    out: "A list of businesses",
    tools: [MAPS, APIFY],
    pest: true,
  },
  {
    title: "Clean",
    body: "Closed, out-of-area and non-pest businesses come off, and so does any with no website of its own.",
    out: "A shorter list",
    tools: [],
    pest: true,
  },
  {
    title: "Read each site",
    body: "A real Brave browser reads each site and obeys its robots rules. Scripted checks then run on every row before upload.",
    out: "Contact details read off the page",
    tools: [BRAVE, NODE],
    pest: true,
  },
  {
    title: "Check before sending",
    body: "The rules written down in a Spam Act note, cited by section, and a preflight of 50+ checks before a campaign launches.",
    tools: [],
  },
  {
    title: "Send",
    body: "Weekday mornings only, and it stops on a reply. 3 emails per person in the referral campaigns, 2 in the backflow ones.",
    tools: [INSTANTLY],
  },
  {
    title: "Watch",
    body: "A daily check stops the send if a rule breaks. A person reads every reply.",
    tools: [NODE, INSTANTLY],
  },
  {
    title: "Keep the opt-outs",
    body: "Every address that said stop is copied to a file outside Instantly. A hand edit to that file stops the next run.",
    tools: [],
  },
  {
    title: "Wind down",
    body: "Sending finished in November 2026. Still to come: keep the unsubscribe working for at least 30 days after the last email, copy the records out, then close Instantly.",
    tools: [],
  },
];

/**
 * A tool's mark and name. The name is always written out, so the one tool without a mark (Instantly) still
 * reads the same. Until its station lights, the mark sits in the page ink; then it crossfades to the brand's
 * own colour.
 */
const ToolChip = ({ tool, lit }: { tool: Tool; lit: boolean }) => (
  <li
    className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[12px] font-medium transition-colors duration-300 ease-out-strong ${
      lit ? "border-foreground/25 text-foreground" : "border-border text-foreground/70"
    }`}
  >
    {tool.icon && (
      <span className="relative h-3.5 w-3.5 shrink-0">
        <BrandIcon icon={tool.icon} className="absolute inset-0 h-3.5 w-3.5 text-muted-foreground" />
        <BrandIcon
          icon={tool.icon}
          tone="brand"
          className={`absolute inset-0 h-3.5 w-3.5 transition-opacity duration-300 ease-out-strong ${lit ? "opacity-100" : "opacity-0"}`}
        />
      </span>
    )}
    {tool.name}
  </li>
);

/**
 * The line from one station to the next: a faint track, and the part the reader has drawn by scrolling.
 * Vertical on phones and tablets, horizontal on wide screens (rows of four, so no line leaves the end of a row).
 */
function Segment({ i, drawn }: { i: number; drawn: MotionValue<number> }) {
  const fill = useTransform(drawn, (d) => Math.min(1, Math.max(0, d * (STAGES.length - 1) - i)));
  const wide = i % 4 !== 3;
  return (
    <>
      <span aria-hidden className="absolute bottom-0 left-[11.5px] top-[28px] w-px bg-foreground/15 lg:hidden">
        <motion.span className="absolute inset-0 origin-top bg-primary" style={{ scaleY: fill }} />
      </span>
      {wide && (
        <span
          aria-hidden
          className="absolute left-[30px] top-[11.5px] hidden h-px w-[calc(100%+2rem-34px)] bg-foreground/15 lg:block"
        >
          <motion.span className="absolute inset-0 origin-left bg-primary" style={{ scaleX: fill }} />
        </span>
      )}
    </>
  );
}

/**
 * The lead-generation flow as one drawn line (the homepage's cold-email rail, carried onto this page). As the
 * reader scrolls, the line draws through the stations and each one lights when the line reaches it: its
 * number fills with the accent and its tools take their own colours. It draws once and stays drawn.
 * Only the line and the accents move: every word is always visible, so this page keeps its rule of no
 * fade-in, and crawlers and reduced-motion readers get the whole flow lit from the start.
 */
const LeadFlow = () => {
  const ref = useRef<HTMLOListElement>(null);
  const still = useStill();
  const n = STAGES.length;
  const drawn = useMotionValue(still ? 1 : 0);
  const [lit, setLit] = useState(still ? n : 0);
  // In a panel over the homepage, only the panel scrolls: follow it, not the window.
  const panel = useInPanel();
  const { scrollYProgress } = useScroll({ container: panel?.scroller, target: ref, offset: ["start 85%", "end 60%"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (p <= drawn.get()) return;
    drawn.set(p);
    setLit(Math.min(n, Math.floor(p * (n - 1) + 0.0001) + 1));
  });
  const shown = still ? n : lit;
  return (
    <ol
      ref={ref}
      className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14"
      aria-label="The project, start to finish"
    >
      {STAGES.map((s, i) => {
        const on = i < shown;
        return (
          <li
            key={s.title}
            className="relative grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4 pb-10 last:pb-0 lg:flex lg:flex-col lg:gap-x-0 lg:pb-0"
          >
            {i < n - 1 && <Segment i={i} drawn={drawn} />}
            <span
              className={`tabular relative grid h-6 w-6 place-items-center rounded-[5px] border font-mono text-[11px] transition-colors duration-300 ease-out-strong ${
                on ? "border-primary bg-primary text-primary-foreground" : "border-foreground/45 bg-background text-foreground"
              }`}
            >
              {i + 1}
            </span>
            <div className="min-w-0 lg:mt-4">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="font-display text-[17px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
                  {s.title}
                </h3>
                {s.pest && <span className="label-mono text-muted-foreground">Pest list</span>}
              </div>
              <p className="mt-1.5 max-w-[46ch] text-[14px] leading-relaxed text-muted-foreground">{s.body}</p>
              {s.out && (
                <p className="mt-2.5 text-[13px] leading-snug text-foreground/85">
                  <span className="label-mono mr-1.5 text-muted-foreground">Out</span> {s.out}
                </p>
              )}
              {s.tools.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Tools used">
                  {s.tools.map((t) => (
                    <ToolChip key={t.name} tool={t} lit={on} />
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

const CHECKS = [
  {
    n: "01",
    rule: "The campaign can be read.",
    why: "Without this, a count of 0 could mean nothing happened, or that the check could not look.",
  },
  {
    n: "02",
    rule: "Every sending mailbox is active, warmed up and healthy.",
    why: "A mailbox that is missing, inactive, has warm-up off or scores under 90 (Instantly’s own bar) stops the send.",
  },
  {
    n: "03",
    rule: "Bounces stay at 3% or under, per person emailed.",
    why: "The rate is only judged once 50 or more people have been emailed, because 1 bounce in 20 says nothing. Above 2% is a warning.",
  },
  {
    n: "04",
    rule: "The list of sent emails can be read.",
    why: "Otherwise the bounce rate was never really checked.",
  },
  {
    n: "05",
    rule: "No AI reply agent is switched on.",
    why: "It could answer a prospect in the client’s name before a person has read the reply.",
  },
];

const LEAD_ROWS: { label: string; value: ReactNode }[] = [
  {
    label: "For",
    value: "The same plumbing business: commercial property and strata agencies to email.",
  },
  {
    label: "Sources",
    value:
      "Collected from public agency websites and a property-listing site. Every address that gets emailed keeps the page it was read from.",
  },
  {
    label: "Read off a page",
    value: "97% of the list. The rest were guessed from a name pattern, and those are never emailed.",
  },
  {
    label: "Opt-out re-check",
    value:
      "Before an address could be emailed, a real browser re-read its source page for opt-out notices: 1,044 pages in 2 hours 32 minutes.",
  },
  {
    label: "Customers",
    value:
      "Checked against the client’s own job records, so his customers came off, except 2 firms he asked to keep in.",
  },
  {
    label: "Status",
    value: <span className="text-foreground">Delivered in September 2026. Sending finished in November 2026.</span>,
  },
];

const BUILT_WITH: { label: string; value: string }[] = [
  {
    label: "Safety checks",
    value: "Node.js and the Instantly API.",
  },
  {
    label: "Lead list",
    value: "Claude Code and Node.js.",
  },
];

/** A label and value list in the site's row style, with nothing hidden on load. */
const PlainRows = ({ rows }: { rows: { label: string; value: ReactNode }[] }) => (
  <dl className="border-t border-border max-w-2xl">
    {rows.map((r) => (
      <div
        key={r.label}
        className="border-b border-border py-2.5 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-5 sm:py-3"
      >
        {/* The {" "} is a real space, so copied text and screen readers never join label and value. */}
        <dt className="label-mono mr-1.5 inline text-muted-foreground sm:mr-0 sm:block sm:pt-[5px]">{r.label}</dt>{" "}
        <dd className="inline text-[15px] leading-normal text-foreground/80 sm:block sm:leading-relaxed md:text-base">
          {r.value}
        </dd>
      </div>
    ))}
  </dl>
);

/** A plain text link to a homepage anchor (a plain <a>, so the browser scrolls to it): quieter than CaseLink's button, because it only leads back. */
const AnchorLink = ({ href, children }: { href: string; children: string }) => (
  <a
    href={href}
    className="group inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-foreground underline decoration-border underline-offset-4 transition-[text-decoration-color,opacity] duration-150 ease-out-strong active:opacity-70 [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-foreground"
  >
    {children}
    <ArrowRight
      aria-hidden
      className="h-4 w-4 transition-transform duration-150 ease-out-strong [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5"
    />
  </a>
);

const CaseStudyColdEmail = () => (
  <div className="min-h-screen flex flex-col">
    <CaseStudyBar backTo="/#b-cold-email" />

    <main className="flex-1">
      {/* Hero */}
      <section className="section-padding pt-16 md:pt-20">
        <div className="container-custom max-w-5xl mx-auto">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground border border-border rounded-sm px-2 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/70" aria-hidden />
            Client build
          </span>
          <p className="mt-5 font-mono text-xs md:text-sm text-muted-foreground">
            For an Australian plumbing business · Node.js · Instantly API
          </p>
          <h1 className="mt-4 font-display font-bold tracking-tighter-2 leading-[1.02] text-4xl md:text-5xl lg:text-6xl text-foreground">
            Cold email safety checks that stop the send<span className="text-primary">.</span>
          </h1>
          <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-xl">
            I built five checks for an Australian plumbing business’s cold email campaigns. They run at every
            check-in. If any one fails, the send stops. Below is the whole project, from the brief to the wind-down.
          </p>
        </div>
      </section>

      {/* Why it matters */}
      <section className="section-padding pt-0" aria-labelledby="why-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading
            id="why-title"
            title="Why cold email needs checks"
            description="Cold email can hurt a business fast: emails that bounce, a mailbox in poor health, a reply nobody reads. So the client’s 4 campaigns (about 890 contacts) ran behind five checks."
          />
          <div className="max-w-2xl space-y-4 text-base md:text-lg text-muted-foreground leading-relaxed">
            <p>
              The daily check runs on Node.js and the Instantly API. It only reads. It never sends anything itself.
            </p>
            <p>
              This page covers what the system checks. I don’t share how the campaigns did. The client agreed I could
              show one finding, and it’s further down.
            </p>
          </div>
        </div>
      </section>

      {/* The project in order */}
      <section className="section-padding pt-0" aria-labelledby="steps-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading
            id="steps-title"
            title="Start to finish"
            description="One plumbing business, two offers: backflow testing for property managers, and a commission for referrals from people who meet drain trouble first, such as pest controllers. Steps 1 to 3 built the pest controller list. Steps 4 to 8 cover all 4 campaigns."
          />
          <LeadFlow />
          <p className="mt-10 inline-flex items-center gap-2 rounded-md border border-border px-2.5 py-1.5 text-[13px] text-muted-foreground">
            <BrandIcon icon="claudecode" tone="brand" className="h-4 w-4 shrink-0" />
            Built with <span className="text-foreground">Claude Code</span>
          </p>
        </div>
      </section>

      {/* The five checks */}
      <section className="section-padding pt-0" aria-labelledby="checks-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading id="checks-title" title="The five checks" />
          <ol className="space-y-6 max-w-2xl" aria-label="The five checks">
            {CHECKS.map((c, i) => (
              <li key={c.n} className={`border-l-2 pl-5 ${i === 0 ? "border-primary/60" : "border-border"}`}>
                <div className="font-mono text-xs text-muted-foreground mb-1" aria-hidden>
                  {c.n}
                </div>
                <h3 className="font-bold text-foreground">{c.rule}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1">{c.why}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-2xl text-base md:text-lg leading-relaxed text-foreground">
            <span className="font-semibold">If any one fails, the send stops.</span>{" "}
            <span className="text-muted-foreground">The check runs at every check-in.</span>
          </p>
        </div>
      </section>

      {/* Bounces per person emailed */}
      <section className="section-padding pt-0" aria-labelledby="bounces-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading id="bounces-title" title="Why bounces are counted per person emailed" />
          <div className="max-w-2xl space-y-4 text-base md:text-lg text-muted-foreground leading-relaxed">
            <p>
              Instantly has its own “contacted” figure, but it matched neither the people nor the emails. So the check
              counts bounces per person emailed.
            </p>
          </div>
        </div>
      </section>

      {/* Warnings */}
      <section className="section-padding pt-0" aria-labelledby="warns-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading id="warns-title" title="What it warns about" />
          <div className="max-w-2xl space-y-4 text-base md:text-lg text-muted-foreground leading-relaxed">
            <p>
              The check warns when anyone replies (a person reads every reply) or unsubscribes, and when a send
              setting differs from the plan.
            </p>
            <p>
              It also prints what it cannot see: complaints inside replies, and replies that go to another inbox.
            </p>
          </div>
        </div>
      </section>

      {/* The one finding that may be shown */}
      <section className="section-padding pt-0" aria-labelledby="caught-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading
            id="caught-title"
            title="The unsubscribe finding"
            description="This is the one finding the client agreed I could show."
          />
          <figure className="mx-0 border-t border-border pt-10 md:pt-14">
            <blockquote className="max-w-[26ch] font-display text-[clamp(1.75rem,3.6vw,3.1rem)] font-medium leading-[1.1] tracking-[-0.03em] text-foreground">
              Instantly’s analytics said 0 unsubscribes. 3 people had used the unsubscribe link.
            </blockquote>
            <figcaption className="mt-6 max-w-[58ch] text-[15px] leading-relaxed text-muted-foreground md:text-base">
              Found on 31 October 2026, from the lead records. An earlier weekly report had repeated the 0. The check
              now counts unsubscribes from the lead records and labels that analytics line as missing them.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* The lead list */}
      <section className="section-padding pt-0" aria-labelledby="leads-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading
            id="leads-title"
            title="The lead list"
            description="The list behind the property-manager campaigns. Every address was found on a real page, and that page was checked for a no-marketing notice before the address was loaded."
          />
          <PlainRows rows={LEAD_ROWS} />
          <div className="mt-6">
            <AnchorLink href="/#b-lead-list">See the lead list on the homepage</AnchorLink>
          </div>
        </div>
      </section>

      {/* Built with */}
      <section className="section-padding pt-0" aria-labelledby="built-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading id="built-title" title="Built with" />
          <PlainRows rows={BUILT_WITH} />
          <div className="mt-8">
            <CaseLink to="/claude-code">How I build with Claude Code</CaseLink>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding pt-0">
        <div className="container-custom max-w-5xl mx-auto">
          <div className="border border-border bg-card/40 p-8 md:p-12">
            <h2 className="font-display font-bold tracking-tight text-2xl md:text-3xl text-foreground">
              Do your campaigns have a stop switch?
            </h2>
            <p className="mt-3 text-muted-foreground leading-relaxed max-w-xl">
              Tell me what you send with and what worries you about it. I’ll tell you which checks I’d put in front
              of your send.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild className="group">
                <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                  Book a call
                  <span className="sr-only"> (opens in a new tab)</span>
                  <ArrowUpRight
                    aria-hidden
                    className="ml-2 h-4 w-4 transition-transform duration-150 ease-out-strong [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5"
                  />
                </a>
              </Button>
              <Button asChild variant="ghost">
                <a href="/#outreach">See more outreach work</a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
);

export default CaseStudyColdEmail;
