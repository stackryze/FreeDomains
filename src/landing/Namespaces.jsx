import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { NAMESPACES } from "./data";
import { Reveal, SectionHead, useInView } from "./primitives";

const ADVANCE_MS = 4200;
// Width of the longest "sample.tld" plus cursor, in ems of the tightly tracked mono face.
const STAGE_EMS = (Math.max(...NAMESPACES.map((n) => n.sample.length + n.tld.length + 1)) + 1.5) * 0.56;

export default function Namespaces() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [locked, setLocked] = useState(false);
  const [stageRef, inView] = useInView({ once: false, rootMargin: "0px" });
  const [reduce] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  const auto = inView && !paused && !locked && !reduce;
  const current = NAMESPACES[index];

  useEffect(() => {
    if (!auto) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % NAMESPACES.length), ADVANCE_MS);
    return () => clearTimeout(t);
  }, [auto, index]);

  const select = (i) => {
    setIndex(i);
    setLocked(true);
  };

  const onKeyDown = (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : NAMESPACES.length - 1)) % NAMESPACES.length;
    select(next);
    document.getElementById(`ns-tab-${next}`)?.focus();
  };

  return (
    <section id="namespaces" aria-labelledby="namespaces-title" className="scroll-mt-20 border-b border-white/[0.07]">
      <div className="lp-container py-20 lg:py-28">
        <SectionHead
          id="namespaces-title"
          title="Five roots. Pick the one that sounds like you."
          sub="Every namespace is free, renews every year at no cost, and delegates to the nameservers you choose."
        />

        <Reveal
          delay={80}
          className="mt-12 border border-white/[0.08]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div
            ref={stageRef}
            id="ns-panel"
            role="tabpanel"
            aria-labelledby={`ns-tab-${index}`}
            className="lp-matrix relative grid gap-10 overflow-hidden bg-ink-2 px-5 py-12 sm:px-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end lg:py-16"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 size-[28rem] opacity-70"
              style={{ background: "radial-gradient(circle, rgb(167 139 250 / 0.12) 0%, transparent 65%)" }}
            />
            <div className="relative min-w-0 [container-type:inline-size]">
              <p
                className="whitespace-nowrap font-mono font-medium leading-[1.05] tracking-[-0.05em]"
                style={{ fontSize: `min(5.25rem, calc(100cqi / ${STAGE_EMS}))` }}
              >
                <span key={current.tld} className="lp-swap inline-block">
                  <span className="text-paper/35">{current.sample}.</span>
                  <span className="text-paper">{current.tld}</span>
                </span>
                <span aria-hidden="true" className="lp-cursor ml-1" />
              </p>
            </div>

            <div className="relative">
              <p key={`a-${current.tld}`} className="lp-swap text-[13px] font-medium text-iris">
                For {current.audience.toLowerCase()}
              </p>
              <p key={`d-${current.tld}`} className="lp-swap mt-2 text-pretty text-[15px] leading-relaxed text-dim">
                {current.description}
              </p>
              <Link
                to={`/register?root=${encodeURIComponent(current.tld)}`}
                className="lp-try-btn mt-6 text-iris"
              >
                <span>Claim on .{current.tld}</span>
                <ArrowUpRight aria-hidden="true" className="lp-try-arrow h-4 w-4" />
              </Link>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Namespaces"
            onKeyDown={onKeyDown}
            className="grid grid-cols-2 border-t border-white/[0.08] sm:grid-cols-3 lg:grid-cols-5"
          >
            {NAMESPACES.map((n, i) => {
              const active = i === index;
              return (
                <button
                  key={n.tld}
                  id={`ns-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="ns-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => select(i)}
                  className={`lp-tab-btn justify-between gap-3 border-white/[0.06] font-mono text-[13px] [&:not(:last-child)]:border-r ${active ? "is-active" : ""}`}
                >
                  <span>.{n.tld}</span>
                  <span className="hidden text-[11px] font-sans text-current opacity-60 xl:inline">{n.audience}</span>
                  {active && auto && <span key={index} className="lp-tab-progress" style={{ "--lp-tab-ms": `${ADVANCE_MS}ms` }} />}
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
