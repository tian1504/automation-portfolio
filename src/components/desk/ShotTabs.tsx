import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { EASE_OUT } from "@/lib/desk";
import "./ShotTabs.css";

/**
 * Real app screenshots in the app's own dark Windows window, with a tab per
 * screen: the visitor clicks through the app instead of reading about it.
 * Every screenshot is in the page (stacked in one grid cell) and only the
 * chosen one is shown, so switching is instant and the frame never jumps.
 * The captions are stacked the same way, so nothing below moves either.
 * Arrow keys move between tabs (the tabs pattern).
 */

export type ShotTab = { id: string; label: string; src: string; w: number; h: number; alt: string; caption: string };

export function ShotTabs({ tabs, label, title, icon }: { tabs: ShotTab[]; label: string; title: string; icon: ReactNode }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (i: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = tabs.length - 1;
    const to =
      e.key === "ArrowRight" ? (i === last ? 0 : i + 1)
      : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (to === null) return;
    e.preventDefault();
    setActive(to);
    btns.current[to]?.focus();
  };

  return (
    <div>
      {/* Phones get tighter tabs so all four fit on one row from 347px wide. */}
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-0.5 sm:gap-1.5">
        {tabs.map((t, i) => {
          const on = i === active;
          return (
            <button
              key={t.id}
              ref={(el) => {
                btns.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${i}`}
              aria-selected={on}
              aria-controls={`${base}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={onKey(i)}
              className={`relative isolate inline-flex h-10 items-center rounded-md px-2 text-[13px] font-medium sm:px-3.5 sm:text-[14px] transition-[color,transform] duration-150 ease-out-strong active:scale-[0.97] ${
                on ? "text-foreground" : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
              }`}
            >
              {on && (
                <motion.span
                  layoutId={`${base}-pill`}
                  aria-hidden
                  className="absolute inset-0 -z-10 rounded-md bg-[hsl(var(--surface-2))] shadow-[var(--edge)]"
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                />
              )}
              {t.label}
            </button>
          );
        })}
      </div>

      {/* tabIndex 0: the panel holds nothing focusable, so Tab must be able to reach it (the tabs pattern). */}
      <figure
        id={`${base}-panel`}
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`${base}-tab-${active}`}
        className="m-0 mt-4 rounded-[11px]"
      >
        {/* rounded-lg is 8px, the corner Windows 11 gives its windows. */}
        <div className="tin-win overflow-hidden rounded-lg border border-border shadow-[var(--edge),var(--e3)]">
          <div aria-hidden className="tin-bar">
            <span className="tin-bar-icon">{icon}</span>
            <span className="tin-bar-title">{title}</span>
            <span className="tin-bar-ctrls">
              <span className="tin-bar-ctrl">
                <svg viewBox="0 0 10 10">
                  <path d="M0 5.5h10" />
                </svg>
              </span>
              <span className="tin-bar-ctrl">
                <svg viewBox="0 0 10 10">
                  <rect x=".5" y=".5" width="9" height="9" rx="1" />
                </svg>
              </span>
              <span className="tin-bar-ctrl">
                <svg viewBox="0 0 10 10">
                  <path d="M.5.5l9 9M9.5.5l-9 9" />
                </svg>
              </span>
            </span>
          </div>
          <div className="grid">
            {tabs.map((t, i) => (
              <img
                key={t.id}
                src={t.src}
                width={t.w}
                height={t.h}
                alt={i === active ? t.alt : ""}
                aria-hidden={i !== active}
                loading="lazy"
                decoding="async"
                draggable={false}
                // A class, not an inline style: the no-JavaScript fallback in index.html unhides inline
                // opacity:0, which would stack all four screens and show the last one under the first tab.
                className={`block h-auto w-full transition-opacity duration-200 ease-out-strong [grid-area:1/1] ${
                  i === active ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>
        </div>
        {/* All captions sit in one grid cell, like the screens, so the caption area always has the tallest one's
            height and the page below never moves when a tab changes. Hidden ones are invisible, so they are
            also left out for screen readers and, with JavaScript off, only the first caption shows. */}
        <figcaption className="mt-3 grid text-sm text-muted-foreground">
          {tabs.map((t, i) => (
            <div key={t.id} aria-hidden={i !== active ? true : undefined} className={`[grid-area:1/1] ${i === active ? "" : "invisible"}`}>
              {t.caption}
            </div>
          ))}
        </figcaption>
      </figure>
    </div>
  );
}
