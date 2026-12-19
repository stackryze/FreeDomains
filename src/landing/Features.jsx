import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Fingerprint, Github, KeyRound, Network, RefreshCw, ScanFace, ShieldCheck, Zap } from "lucide-react";
import { ExternalLink, Reveal, SectionHead } from "./primitives";
import { GITHUB_URL } from "./data";

const TITLE = "A real domain, with none of the strings.";
const SUB = "The parts that usually cost money, or trust, are free here by design.";

const DELEGATION = {
  stackryze: { label: "Stackryze DNS", hosts: ["ns1.stackryze.com", "ns2.stackryze.com", "ns3.stackryze.com"] },
  external: { label: "Your own", hosts: ["ns1.your-provider.net", "ns2.your-provider.net", "ns3 to ns6 optional"] },
};

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

const EASE_OUT = [0.23, 1, 0.32, 1];
const TRANSFORM_SPRING = { type: "spring", duration: 0.68, bounce: 0.24 };
const UNMASK_SPRING = { type: "spring", duration: 0.6, bounce: 0.12 };

function useMediaQuery(query) {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setMatch(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return match;
}

function CardText({ title, children, dark = false }) {
  return (
    <div>
      <h3 className={`font-sans text-[1.15rem] font-semibold tracking-[-0.02em] ${dark ? "text-ink" : "text-paper"}`}>{title}</h3>
      <p className={`mt-1.5 max-w-[44ch] text-[13px] leading-relaxed ${dark ? "text-ink/80" : "text-dim"}`}>{children}</p>
    </div>
  );
}

function DelegationCard() {
  const [mode, setMode] = useState("stackryze");
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <Network aria-hidden="true" className="h-5 w-5 text-iris" strokeWidth={1.6} />
        <div role="tablist" aria-label="Nameserver mode" className="lp-soft flex border border-white/[0.08] bg-white/[0.03] p-0.5">
          {Object.entries(DELEGATION).map(([key, item]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => setMode(key)}
              className={`lp-soft px-3 py-1 text-[12px] font-medium transition-colors duration-200 ${
                mode === key ? "bg-white/[0.08] text-paper" : "text-dim hover:text-paper"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-end gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <CardText title="Real delegation, not a redirect.">
          Keep the Stackryze nameservers, or point NS records at Cloudflare, deSEC, or your own servers.
        </CardText>
        <ul className="lp-soft-lg overflow-hidden border border-white/[0.08] bg-ink/70 font-mono text-[12px]">
          {DELEGATION[mode].hosts.map((host, i) => (
            <li
              key={host}
              className="lp-swap flex items-center justify-between gap-3 px-3.5 py-2 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-white/[0.05]"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="w-7 shrink-0 text-dim">NS{i + 1}</span>
                <span className="truncate text-paper">{host}</span>
              </span>
              <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-iris" />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function OpenSourceCard() {
  return (
    <>
      <ShieldCheck aria-hidden="true" className="h-5 w-5 text-ink" strokeWidth={1.7} />
      <div className="space-y-4">
        <CardText title="Open source, start to finish." dark>
          The registry, dashboard, and abuse tooling all live on GitHub. No paid tier hiding behind it.
        </CardText>
        <ExternalLink
          href={GITHUB_URL}
          className="lp-soft group inline-flex h-8 items-center gap-1.5 border border-ink/35 bg-ink/10 px-3 text-[13px] font-medium text-ink transition-colors hover:border-ink/60 hover:bg-ink/20"
        >
          <Github aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
          Star on GitHub
          <ArrowUpRight aria-hidden="true" className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
        </ExternalLink>
      </div>
    </>
  );
}

function PrivacyCard() {
  const [hidden, setHidden] = useState(true);
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <ScanFace aria-hidden="true" className="h-5 w-5 shrink-0 text-iris" strokeWidth={1.6} />
        <div className="lp-soft flex items-center gap-3 border border-white/[0.08] bg-white/[0.03] py-1.5 pl-3 pr-2 font-mono text-[11px]">
          <span className="text-dim">email</span>
          <span key={String(hidden)} className={`lp-swap w-[11ch] text-right ${hidden ? "text-iris" : "text-paper"}`}>
            {hidden ? "REDACTED" : "you@hey.com"}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={hidden}
            aria-label="Hide registrant email in WHOIS"
            onClick={() => setHidden((v) => !v)}
            className={`lp-round relative inline-flex h-5 w-9 shrink-0 items-center transition-colors duration-300 ${hidden ? "bg-iris" : "bg-white/15"}`}
          >
            <span
              className={`lp-round inline-block size-3.5 bg-ink transition-transform duration-300 [transition-timing-function:var(--lp-spring)] ${hidden ? "translate-x-[18px]" : "translate-x-[3px]"}`}
            />
          </button>
        </div>
      </div>
      <CardText title="WHOIS privacy by default.">
        Names, addresses, and phones are always redacted. Your email stays your call.
      </CardText>
    </>
  );
}

function ClaimCard() {
  return (
    <>
      <Zap aria-hidden="true" className="h-5 w-5 text-iris" strokeWidth={1.6} />
      <CardText title="Live in under a minute.">
        Pick a name, choose nameservers, and it resolves. No forms, no card, no fees.
      </CardText>
    </>
  );
}

function IdentityCard() {
  const items = [
    { icon: Fingerprint, label: "Passkeys" },
    { icon: KeyRound, label: "Two-factor codes" },
    { icon: Github, label: "GitHub verification" },
  ];
  return (
    <>
      <ul aria-label="Account protection" className="flex gap-1.5">
        {items.map(({ icon: Icon, label }) => (
          <li
            key={label}
            title={label}
            className="lp-soft flex size-8 items-center justify-center border border-white/[0.08] bg-white/[0.03]"
          >
            <Icon aria-hidden="true" className="h-4 w-4 text-iris" strokeWidth={1.6} />
            <span className="sr-only">{label}</span>
          </li>
        ))}
      </ul>
      <CardText title="One account. Abuse stays out.">
        Passkeys and two-factor across Stackryze, plus a one-time GitHub check against throwaway accounts.
      </CardText>
    </>
  );
}

function RenewalCard() {
  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)] items-center gap-6 lg:grid-cols-2 lg:gap-10">
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="flex items-center gap-3">
          <RefreshCw aria-hidden="true" className="h-5 w-5 text-iris" strokeWidth={1.6} />
          <span className="lp-round border border-iris/30 bg-iris/10 px-2 py-0.5 text-[11px] font-medium text-iris">Free forever</span>
        </div>
        <CardText title="Renew for free, every year.">
          Renewal opens 60 days before expiry, with a 15-day grace period if life gets in the way.
        </CardText>
      </div>
      <figure>
        <div className="grid grid-cols-[repeat(12,minmax(0,1fr))_minmax(0,0.7fr)] gap-1" aria-hidden="true">
          {MONTHS.map((m, i) => {
            const inWindow = i >= 10;
            return (
              <div key={`${m}-${i}`} className="flex flex-col items-center gap-1.5">
                <span
                  className={`lp-soft h-10 w-full border ${
                    inWindow ? "border-iris/50 bg-iris/25" : i === 0 ? "border-paper/40 bg-paper/15" : "border-white/[0.06] bg-white/[0.03]"
                  }`}
                />
                <span className={`font-mono text-[10px] ${inWindow ? "text-iris" : "text-dim"}`}>{m}</span>
              </div>
            );
          })}
          <div className="flex flex-col items-center gap-1.5">
            <span className="lp-hatch lp-soft h-10 w-full border border-dashed border-iris/40" />
            <span className="font-mono text-[10px] text-dim">+15d</span>
          </div>
        </div>
        <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-dim">
          <span className="inline-flex items-center gap-1.5"><span className="size-2 bg-paper/40" />Registered</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-2 bg-iris/60" />Renewal window</span>
          <span className="inline-flex items-center gap-1.5"><span className="lp-hatch size-2 border border-iris/50" />Grace period</span>
        </figcaption>
      </figure>
    </div>
  );
}

// Same bento as Stackryze DNS: 2+1, then 1+1+1 around the anchor, then one wide card.
// Every card starts stacked at the centre, masked to the anchor's size.
const CARDS = [
  { key: "delegation", Body: DelegationCard, span: "md:col-span-2 lg:col-span-2", row: "row-1", tone: "bg-ink-2", delay: 0.1, z: 50 },
  { key: "oss", Body: OpenSourceCard, span: "lg:col-span-1", row: "row-1", tone: "lp-hatch-dark bg-iris text-ink", delay: 0.18, z: 44 },
  { key: "privacy", Body: PrivacyCard, span: "lg:col-span-1", row: "row-2", tone: "bg-ink-2", delay: 0.26, z: 42 },
  { key: "claim", Body: ClaimCard, span: "lg:col-span-1", row: "row-2", tone: "bg-ink-2", delay: 0.34, z: 60, anchor: true },
  { key: "identity", Body: IdentityCard, span: "lg:col-span-1", row: "row-2", tone: "bg-ink-2", delay: 0.42, z: 30 },
  { key: "renewal", Body: RenewalCard, span: "md:col-span-2 lg:col-span-3", row: "row-3", tone: "bg-ink-2", delay: 0.5, z: 20 },
];

const ANCHOR_IDX = CARDS.findIndex((c) => c.anchor);

const ROW_HEIGHT = {
  "row-1": "h-[clamp(224px,27vh,276px)]",
  "row-2": "h-[clamp(168px,21vh,220px)]",
  "row-3": "h-[clamp(178px,22vh,226px)]",
};

const ROW_PAD = {
  "row-1": "p-5 lg:p-6",
  "row-2": "p-5 lg:p-6",
  "row-3": "px-5 py-4 lg:px-6 lg:py-5",
};

const STATIC_ROW_HEIGHT = {
  "row-1": "min-h-[250px] p-6",
  "row-2": "min-h-[210px] p-6",
  "row-3": "min-h-[200px] p-6",
};

function MaskedCard({ card, idx, geometry, started, measured, cardRef }) {
  const isAnchor = Boolean(card.anchor);
  const reverseDelay = (CARDS.length - 1 - idx) * 0.045;
  const delay = started ? card.delay : reverseDelay;
  const { x, y, clipX, clipY } = geometry;
  const { Body } = card;

  return (
    <motion.article
      ref={cardRef}
      initial={false}
      animate={
        started
          ? { transform: "translate3d(0px, 0px, 0) scale(1)", opacity: 1 }
          : { transform: `translate3d(${x}px, ${y}px, 0) scale(${isAnchor ? 1 : 0.96})`, opacity: isAnchor ? 1 : 0 }
      }
      transition={{
        transform: { ...TRANSFORM_SPRING, delay },
        opacity: { duration: 0.22, ease: EASE_OUT, delay: started ? card.delay : reverseDelay + 0.18 },
      }}
      style={{ zIndex: card.z, visibility: measured ? "visible" : "hidden" }}
      className={`relative will-change-transform ${card.span} ${ROW_HEIGHT[card.row]}`}
    >
      <motion.div
        initial={false}
        animate={{ clipPath: started ? "inset(0px 0px 0px 0px)" : `inset(${clipY}px ${clipX}px ${clipY}px ${clipX}px)` }}
        transition={{ clipPath: { ...UNMASK_SPRING, delay } }}
        className={`flex h-full w-full flex-col justify-between overflow-hidden ${ROW_PAD[card.row]} ${card.tone}`}
      >
        <Body />
      </motion.div>
      {isAnchor && (
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ opacity: started ? 0 : 1 }}
          transition={{ duration: 0.28, ease: EASE_OUT, delay: started ? card.delay + 0.32 : 0.12 }}
          className="lp-soft-lg pointer-events-none absolute inset-0 border border-white/15 shadow-[0_28px_60px_-24px_rgb(0_0_0/0.92)]"
        />
      )}
    </motion.article>
  );
}

function MaskedFeatures() {
  const gridRef = useRef(null);
  const cardRefs = useRef([]);
  const [geometries, setGeometries] = useState(() => CARDS.map(() => ({ x: 0, y: 0, clipX: 0, clipY: 0 })));
  const [measured, setMeasured] = useState(false);
  const [started, setStarted] = useState(false);

  // Opens once the grid's top passes 66% of the viewport; folds back only after it drops
  // below 78%, so the band in between never flickers.
  useEffect(() => {
    const el = gridRef.current;
    if (!el || !measured) return undefined;
    const open = new IntersectionObserver(([e]) => e.isIntersecting && setStarted(true), {
      rootMargin: "0px 0px -34% 0px",
    });
    const close = new IntersectionObserver(
      ([e]) => !e.isIntersecting && e.boundingClientRect.top > 0 && setStarted(false),
      { rootMargin: "0px 0px -22% 0px" }
    );
    open.observe(el);
    close.observe(el);
    return () => {
      open.disconnect();
      close.disconnect();
    };
  }, [measured]);

  useLayoutEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return undefined;
    const measure = () => {
      const gcx = gridEl.clientWidth / 2;
      const gcy = gridEl.clientHeight / 2;
      const anchor = cardRefs.current[ANCHOR_IDX];
      const baseW = anchor?.offsetWidth || 0;
      const baseH = anchor?.offsetHeight || 0;
      setGeometries(
        CARDS.map((_, i) => {
          const card = cardRefs.current[i];
          if (!card) return { x: 0, y: 0, clipX: 0, clipY: 0 };
          const w = card.offsetWidth;
          const h = card.offsetHeight;
          return {
            x: Math.round(gcx - (card.offsetLeft + w / 2)),
            y: Math.round(gcy - (card.offsetTop + h / 2)),
            clipX: baseW ? Math.max(0, Math.round((w - baseW) / 2)) : 0,
            clipY: baseH ? Math.max(0, Math.round((h - baseH) / 2)) : 0,
          };
        })
      );
      setMeasured(true);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(gridEl);
    return () => ro.disconnect();
  }, []);

  return (
    <motion.div
      ref={gridRef}
      initial={false}
      animate={{
        backgroundColor: started ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0)",
        borderColor: started ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0)",
      }}
      transition={{ duration: 0.3, ease: EASE_OUT, delay: started ? 0.6 : 0 }}
      className="lp-soft-lg relative mt-10 grid grid-cols-3 gap-px overflow-hidden border"
    >
      {CARDS.map((card, i) => (
        <MaskedCard
          key={card.key}
          card={card}
          idx={i}
          geometry={geometries[i]}
          started={started}
          measured={measured}
          cardRef={(el) => {
            cardRefs.current[i] = el;
          }}
        />
      ))}
    </motion.div>
  );
}

export default function Features() {
  const reduce = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-20 border-b border-white/[0.07]">
      <div className="lp-container py-20 lg:py-24">
        <SectionHead id="features-title" title={TITLE} sub={SUB} />
        {isDesktop && !reduce ? (
          <MaskedFeatures />
        ) : (
          <div className="lp-soft-lg mt-10 grid grid-cols-1 gap-px overflow-hidden border border-white/[0.08] bg-white/[0.07] md:grid-cols-2 lg:grid-cols-3">
            {CARDS.map(({ key, Body, span, row, tone }, i) => (
              <Reveal
                as="article"
                key={key}
                delay={i * 50}
                className={`flex min-w-0 flex-col justify-between gap-6 ${span} ${STATIC_ROW_HEIGHT[row]} ${tone}`}
              >
                <Body />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
