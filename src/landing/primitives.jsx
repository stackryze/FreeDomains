import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

// eslint-disable-next-line react-refresh/only-export-components
export function useInView({ once = true, rootMargin = "0px 0px -6% 0px" } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, rootMargin]);

  return [ref, inView];
}

export function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag
      ref={ref}
      className={`lp-reveal ${inView ? "is-in" : ""} ${className}`}
      style={{ "--d": `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function ExternalLink({ href, className, children, ...rest }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className} {...rest}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

const VARIANTS = {
  solid: "border-iris bg-iris text-ink hover:bg-iris-bright hover:border-iris-bright",
  ghost: "border-line-strong bg-ink/40 text-paper hover:border-iris hover:text-iris",
  dark: "border-ink bg-ink text-iris hover:bg-ink-3",
};

export function Btn({ to, href, variant = "solid", size = "md", icon = true, className = "", children, ...rest }) {
  const sizing = size === "sm" ? "h-9 gap-2 px-4 text-[11px]" : "h-12 gap-3 px-5 text-[13px]";
  const cls = `lp-spring-btn lp-soft group inline-flex items-center whitespace-nowrap border font-mono font-medium uppercase tracking-[0.1em] ${sizing} ${VARIANTS[variant]} ${className}`;
  const body = (
    <>
      {children}
      {icon && (
        <ArrowUpRight
          aria-hidden="true"
          className={`lp-spring-icon ${size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} group-hover:-translate-y-0.5 group-hover:translate-x-0.5`}
          strokeWidth={2}
        />
      )}
    </>
  );
  if (to) return <Link to={to} className={cls} {...rest}>{body}</Link>;
  return <ExternalLink href={href} className={cls} {...rest}>{body}</ExternalLink>;
}

export function SectionHead({ id, title, sub, className = "" }) {
  return (
    <Reveal className={`max-w-3xl ${className}`}>
      <h2
        id={id}
        className="text-balance font-sans text-[clamp(1.85rem,4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-paper"
      >
        {title}
      </h2>
      {sub && <p className="mt-4 max-w-[58ch] text-pretty text-base leading-relaxed text-dim sm:text-lg">{sub}</p>}
    </Reveal>
  );
}

/** Eases a number up from zero once it scrolls into view; screen readers get the final value. */
export function CountUp({ value, suffix = "", duration = 1400 }) {
  const [ref, inView] = useInView();
  const numRef = useRef(null);

  useEffect(() => {
    if (!inView || !numRef.current) return undefined;
    const el = numRef.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = value.toLocaleString();
      return undefined;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = Math.round(value * (1 - Math.pow(1 - p, 4))).toLocaleString();
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  return (
    <span ref={ref}>
      <span className="sr-only">{`${value.toLocaleString()}${suffix}`}</span>
      <span aria-hidden="true">
        <span ref={numRef}>0</span>
        {suffix}
      </span>
    </span>
  );
}
