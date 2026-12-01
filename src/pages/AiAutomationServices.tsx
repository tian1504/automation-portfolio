import { Fragment } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CaseStudyBar } from "@/components/desk/PresenterNav";
import { CaseLink } from "@/components/desk/CaseLink";
import { PlainHeading } from "@/components/PlainHeading";
import { BOOKING_URL } from "@/lib/desk";
import { MORE_REVIEWS } from "@/components/desk/ClientWords.data";

/**
 * Service page: AI automation services, the words people use when they want
 * to hire someone. Every fact here is copied from the homepage sources
 * (Terms.tsx, ClientWords.data.ts, the chapters), the other pages or
 * public/llms.txt; nothing new is claimed. It is also the one page that links
 * to every case study. Text is never faded in, so crawlers that do not scroll
 * read every word.
 */

const LINK =
  "group inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-foreground underline decoration-border underline-offset-4 transition-[text-decoration-color,opacity] duration-150 ease-out-strong active:opacity-70 [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-foreground";

/** A plain text link to a homepage anchor: quieter than CaseLink's button, because it only leads back. */
const HomeLink = ({ href, children }: { href: string; children: string }) => (
  <a href={href} className={LINK}>
    {children}
    <ArrowRight
      aria-hidden
      className="h-4 w-4 transition-transform duration-150 ease-out-strong [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5"
    />
  </a>
);

type Service = {
  id: string;
  title: string;
  body: string;
  built: string;
  links: { to: string; text: string }[];
};

const SERVICES: Service[] = [
  {
    id: "agents",
    title: "AI agents and chat agents",
    body: "Agents that read a support question or an Instagram DM, look for the answer in a knowledge base, and pass the work on to a specialist agent or a person on your team.",
    built: "A multi-agent IT troubleshooting engine for one client, and an Instagram agent built to book consults in the DMs.",
    links: [
      { to: "/ai-agents", text: "AI agent development services" },
      { to: "/case-study/instagram-dm-agent", text: "Case study: Instagram DM booking agent" },
    ],
  },
  {
    id: "workflows",
    title: "Workflow automation in n8n, Make and Zapier",
    body: "Workflows that move orders, inventory, leads and reports between your tools, so nobody on your team has to copy them by hand.",
    built: "About forty-five n8n workflows that keep one Amazon seller’s back office fed from Amazon SP-API, and a client workflow across Asana, Zapier and HubSpot.",
    links: [{ to: "/case-study/amazon-sp-api", text: "Case study: the SP-API Sync Engine" }],
  },
  {
    id: "claude-code",
    title: "Software built with Claude Code",
    body: "When a workflow tool is not enough: dashboards, scrapers, browser extensions and apps, built with Claude Code and held to written checks before they ship.",
    built: "AI tool reviews where a script re-found every quoted fact, and ThisIsNoted, my own meeting-notes app (not released yet).",
    links: [
      { to: "/claude-code", text: "How I build with Claude Code" },
      { to: "/case-study/fact-checked-ai-reviews", text: "Case study: fact-checked AI tool reviews" },
    ],
  },
  {
    id: "outreach-ecommerce",
    title: "Outreach and e-commerce back office",
    body: "Cold email that stops the send if any safety check fails, and Amazon seller systems: SP-API syncs, a dashboard with re-order alerts, and a sourcing engine that writes a daily buy list.",
    built: "Cold-email safety checks for an Australian plumbing business, and three Amazon builds for sellers.",
    links: [
      { to: "/case-study/cold-email-safety-checks", text: "Case study: cold-email safety checks" },
      { to: "/case-study/seller-dashboard", text: "Case study: the Seller Dashboard" },
      { to: "/case-study/book-sourcing-engine", text: "Case study: the Book Sourcing Engine" },
    ],
  },
];

// The same plans and prices as the homepage's Terms section, in the same order.
const PRICES = [
  { name: "AI Agent and Workflow Build", price: "$600 to $1,800", unit: "per build" },
  { name: "Amazon System Build", price: "$900 to $2,400", unit: "per build" },
  { name: "Maintenance and Growth", price: "$200", unit: "a month" },
  { name: "Smaller jobs: hourly consults and fixes", price: "from $15", unit: "an hour" },
];

const STEPS = [
  { when: "Day 1", title: "Call and audit", body: "A 30-minute call. I look at your current setup, ask where the hours go, and point out what is worth automating first." },
  { when: "Days 2 to 3", title: "Written scope", body: "Deliverables, timeline and a fixed price per milestone, in writing. You sign off before I start." },
  { when: "1 to 3 weeks", title: "Build", body: "I work in your tools, so the handoff is clean. You see working pieces every few days, with a weekly check-in." },
  { when: "Final week", title: "Handoff", body: "It runs on your accounts, with full documentation and a recorded walkthrough. Yours to keep." },
];

// "He has deep knowledge in workflow automation...", word for word from Upwork.
const WORKFLOW_REVIEW = MORE_REVIEWS.find((r) => r.project === "n8n Multi-Agent Framework Design")!;

const ServiceRow = ({ s, i }: { s: Service; i: number }) => (
  <li className="grid grid-cols-[minmax(0,1fr)] gap-y-3 border-b border-border py-8 md:grid-cols-12 md:gap-x-8">
    {/* The number sits beside the heading, not in it, so the heading's text is only its words. */}
    <div className="flex items-baseline gap-3 md:col-span-4">
      <span aria-hidden className="font-mono text-xs text-muted-foreground">
        0{i + 1}
      </span>
      <h3 id={`svc-${s.id}`} className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
        {/* Hyphenated words ("e-commerce") never break at the hyphen. */}
        {s.title.split(" ").map((word, k) => (
          <Fragment key={k}>
            {k > 0 && " "}
            {word.includes("-") ? <span className="whitespace-nowrap">{word}</span> : word}
          </Fragment>
        ))}
      </h3>
    </div>
    <div className="md:col-span-8">
      <p className="max-w-[58ch] text-[15px] leading-relaxed text-muted-foreground md:text-base">{s.body}</p>
      <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-muted-foreground md:text-base">
        <span className="font-medium text-foreground">Built: </span>
        {s.built}
      </p>
      <ul className="mt-4 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap">
        {s.links.map((l) => (
          <li key={l.to}>
            <CaseLink to={l.to}>{l.text}</CaseLink>
          </li>
        ))}
      </ul>
    </div>
  </li>
);

const AiAutomationServices = () => (
  <div className="min-h-screen flex flex-col">
    <CaseStudyBar backTo="/" />

    <main className="flex-1">
      {/* Hero */}
      <section className="section-padding pt-16 md:pt-20">
        <div className="container-custom max-w-5xl mx-auto">
          <p className="font-mono text-xs md:text-sm text-muted-foreground">
            AI automation services · AI agents · n8n · Make · Zapier · Claude Code
          </p>
          <h1 className="mt-4 font-display font-bold tracking-tighter-2 leading-[1.02] text-4xl md:text-5xl lg:text-6xl text-foreground">
            AI automation services<span className="text-primary">.</span>
          </h1>
          <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-xl">
            I build automations that take the daily checks off your team. AI agents answer from your knowledge base.
            Workflows in n8n, Make and Zapier move work between your tools. When a workflow tool is not enough, I
            build software with Claude Code. Fixed price per milestone, and it runs on your own accounts.
          </p>
        </div>
      </section>

      {/* 01 What I automate */}
      <section className="section-padding pt-0" aria-labelledby="automate-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading
            id="automate-title"
            title="What I automate"
            description="Four kinds of work, each with real client builds behind it."
          />
          <ul className="border-t border-foreground">
            {SERVICES.map((s, i) => (
              <ServiceRow key={s.id} s={s} i={i} />
            ))}
          </ul>
        </div>
      </section>

      {/* 02 The tools people search for */}
      <section className="section-padding pt-0" aria-labelledby="tools-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading id="tools-title" title="Looking for an n8n developer, or help with Zapier?" />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:gap-x-10">
            <p className="max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground md:text-base lg:col-span-5">
              I have built about forty-five n8n workflows for one Amazon seller and 7 for an Instagram booking agent.
              My Upwork reviews include an n8n fix, an n8n multi-agent design and a workflow across Asana, Zapier and
              HubSpot, each rated 5.0.
            </p>
            <figure className="m-0 border-l-2 border-primary/60 pl-5 lg:col-span-6 lg:col-start-7">
              <blockquote className="font-display text-xl font-[450] leading-[1.3] tracking-[-0.015em] text-foreground md:text-2xl">
                “{WORKFLOW_REVIEW.quote}”
              </blockquote>
              <figcaption className="mt-3 text-sm text-muted-foreground">
                Upwork client · {WORKFLOW_REVIEW.project} · {WORKFLOW_REVIEW.period}
              </figcaption>
              <div className="mt-2">
                <HomeLink href="/#testimonials">Read every review</HomeLink>
              </div>
            </figure>
          </div>
        </div>
      </section>

      {/* 03 What it costs */}
      <section className="section-padding pt-0" aria-labelledby="cost-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading
            id="cost-title"
            title="What it costs"
            description="You get a written scope and a fixed price for each milestone. You sign off before I build anything, so there are no surprise invoices."
          />
          <ul className="max-w-3xl border-t border-foreground">
            {PRICES.map((p) => (
              <li
                key={p.name}
                className="grid grid-cols-1 gap-y-1 border-b border-border py-5 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-x-8"
              >
                <h3 className="text-base font-semibold tracking-tight text-foreground md:text-lg">{p.name}</h3>
                <p className="font-display font-semibold tracking-tight text-foreground sm:text-right">
                  <span className="whitespace-nowrap text-xl leading-none md:text-2xl">{p.price}</span>{" "}
                  <span className="text-[15px] font-normal tracking-normal text-muted-foreground">{p.unit}</span>
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-2">
            <HomeLink href="/#pricing">See what each plan covers</HomeLink>
          </div>
        </div>
      </section>

      {/* 04 How a project goes */}
      <section className="section-padding pt-0" aria-labelledby="process-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading id="process-title" title="How a project goes" />
          <ol className="space-y-6 max-w-2xl">
            {STEPS.map((s, i) => (
              <li key={s.title} className={`border-l-2 pl-5 ${i === 0 ? "border-primary/60" : "border-border"}`}>
                <p className="font-mono text-xs text-muted-foreground mb-1">
                  0{i + 1} · {s.when}
                </p>
                <h3 className="font-bold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 05 One person, not an agency */}
      <section className="section-padding pt-0" aria-labelledby="agency-title">
        <div className="container-custom max-w-5xl mx-auto">
          <PlainHeading id="agency-title" title="Looking for an AI automation agency in the Philippines?" />
          <p className="max-w-[58ch] text-[15px] leading-relaxed text-muted-foreground md:text-base">
            I’m one person, not an agency. You work directly with the engineer who builds it, from the first call to
            the handoff. I work from Calamba, Laguna, in the Philippines, after 14 years in enterprise IT.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding pt-0">
        <div className="container-custom max-w-5xl mx-auto">
          <div className="border border-border bg-card/40 p-8 md:p-12">
            <h2 className="font-display font-bold tracking-tight text-2xl md:text-3xl text-foreground">
              Tell me what your team still does by hand.
            </h2>
            <p className="mt-3 text-muted-foreground leading-relaxed max-w-xl">
              On a 30-minute call I’ll look at your current setup, ask where the hours go, and point out what is worth
              automating first.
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
                <a href="/">See all my work</a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
);

export default AiAutomationServices;
