import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import "./FilmPlate.css";

/**
 * A narrated film behind one click. Until the visitor presses play there is
 * only the poster (no video bytes move), and it never starts on its own: it
 * has sound. The video takes the poster's exact box, so nothing jumps.
 *
 * The whole poster is the button. Its play mark sits in the lower-left corner
 * and is sized as a share of the poster's width, so it stays clear of the
 * poster's headline at every screen size.
 */
export function FilmPlate({
  src,
  captions,
  poster,
  w,
  h,
  alt,
  label,
  playLabel,
  badge,
}: {
  src: string;
  captions: string;
  poster: string;
  w: number;
  h: number;
  alt: string;
  label: string;
  playLabel: string;
  badge: string;
}) {
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  // Runs inside the click (React flushes effects of discrete events), so play() keeps the click's permission.
  // Focus moves to the player because the button it replaces is gone. The player takes the button's exact
  // box, so the page must not scroll to it (the html scroll padding would otherwise slide the page).
  useEffect(() => {
    const v = ref.current;
    if (!started || !v) return;
    v.focus({ preventScroll: true });
    void v.play().catch(() => {});
  }, [started]);

  // overflow-anchor: none: Chrome's scroll anchoring must not anchor on the poster, which is swapped for the player
  // on play; on a phone (above all one held sideways) the page would otherwise jump by the film's height.
  return (
    <div className="film-box relative overflow-hidden rounded-xl border border-border bg-black shadow-[var(--edge),var(--e3)] [overflow-anchor:none]">
      {started ? (
        <video
          ref={ref}
          src={src}
          poster={poster}
          width={w}
          height={h}
          controls
          controlsList="nodownload"
          autoPlay
          playsInline
          preload="auto"
          aria-label={label}
          className="film-video block h-auto w-full rounded-[11px] bg-black focus-visible:outline-offset-[-4px]"
        >
          <track kind="captions" src={captions} srcLang="en" label="Captions" default />
        </video>
      ) : (
        <>
          <img src={poster} width={w} height={h} alt={alt} loading="lazy" decoding="async" className="block h-auto w-full" />
          <button
            type="button"
            onClick={() => setStarted(true)}
            aria-label={playLabel}
            className="film-play group absolute inset-0 flex flex-col justify-end rounded-[11px] p-[3.5%] focus-visible:outline-offset-[-4px]"
          >
            <span aria-hidden className="flex items-center gap-2.5">
              <span className="grid aspect-square w-[9%] min-w-[28px] max-w-[64px] shrink-0 place-items-center rounded-full bg-white text-[#0b0d12] transition-[transform,background-color] duration-150 ease-out-strong group-active:scale-[0.96] [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-white/85">
                <Play className="h-auto w-[40%] translate-x-[8%] fill-current" />
              </span>
              <span className="rounded-md bg-black/60 px-2 py-1 font-mono text-[11px] tracking-wide text-white/90 backdrop-blur-sm">
                {badge}
              </span>
            </span>
          </button>
        </>
      )}
    </div>
  );
}
