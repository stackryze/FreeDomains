import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Menu, X } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import LogoMark from "@/components/app/LogoMark";
import { Btn, ExternalLink } from "./primitives";
import { DOCS_URL } from "./data";

const LINKS = [
  { label: "Namespaces", href: "/#namespaces" },
  { label: "Features", href: "/#features" },
  { label: "WHOIS", to: "/whois" },
  { label: "Docs", href: DOCS_URL, external: true },
];

function NavItem({ link, className, onClick }) {
  if (link.to) return <Link to={link.to} className={className} onClick={onClick}>{link.label}</Link>;
  if (link.external) return <ExternalLink href={link.href} className={className}>{link.label}</ExternalLink>;
  return <Link to={link.href} className={className} onClick={onClick}>{link.label}</Link>;
}

export default function SiteHeader() {
  const { isAuthed } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const sentinel = useRef(null);

  // A 1px sentinel at the top of the page flips the nav into its floating state.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), {
      rootMargin: "48px 0px 0px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px" />
      <header className={`lp-nav-wrap pointer-events-none fixed inset-x-0 top-[var(--incident-height,0px)] z-50 ${scrolled ? "is-scrolled" : ""}`}>
        <div className="lp-nav-bar pointer-events-auto relative w-full">
          <div className="lp-nav-inner flex items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <Link to="/" className="flex shrink-0 items-center gap-2.5 justify-self-start">
              <LogoMark className="size-[22px] text-paper" />
              <span className="font-serif-display text-[19px] text-paper">
                Stackryze <span className="text-dim">Domains</span>
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex xl:gap-7">
              {LINKS.map((l) => (
                <NavItem
                  key={l.label}
                  link={l}
                  className="whitespace-nowrap px-1 py-1 text-[13px] font-medium text-dim transition-colors duration-200 hover:text-paper"
                />
              ))}
              <Link
                to="/donate"
                className="group inline-flex items-center gap-1.5 whitespace-nowrap px-1 py-1 text-[13px] font-medium text-dim transition-colors duration-200 hover:text-paper"
              >
                <Heart aria-hidden="true" className="h-3.5 w-3.5 transition-colors group-hover:fill-rose-500 group-hover:text-rose-500" strokeWidth={1.75} />
                Sponsor
              </Link>
            </nav>

            <div className="hidden items-center gap-2 justify-self-end lg:flex">
              {isAuthed ? (
                <Btn to="/dashboard" size="sm" icon={false}>Dashboard</Btn>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="whitespace-nowrap px-3 py-1.5 text-[13px] font-medium text-dim transition-colors hover:bg-white/[0.05] hover:text-paper"
                  >
                    Sign in
                  </Link>
                  <Btn to="/login" size="sm" icon={false} className="lp-claim-btn">Claim a domain</Btn>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="lp-mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/[0.1] bg-white/[0.03] text-paper lg:hidden"
            >
              {open ? <X className="h-4 w-4" strokeWidth={1.6} /> : <Menu className="h-4 w-4" strokeWidth={1.6} />}
            </button>
          </div>

          {open && (
            <nav
              id="lp-mobile-nav"
              aria-label="Mobile"
              className="lp-nav-menu-in absolute inset-x-2 top-[calc(100%+0.5rem)] border border-white/[0.08] bg-ink-2/95 shadow-[0_24px_60px_-20px_rgb(10_6_24/0.9)] backdrop-blur-md lg:hidden"
            >
              <div className="smooth-stagger flex flex-col px-5 py-2">
                {[...LINKS, { label: "Stackryze DNS", href: "https://dns.stackryze.com", external: true }, { label: "Sponsor", to: "/donate" }].map((l) => (
                  <NavItem
                    key={l.label}
                    link={l}
                    onClick={() => setOpen(false)}
                    className="border-b border-white/[0.07] py-3 text-sm font-medium text-dim hover:text-paper"
                  />
                ))}
                <div className="flex gap-2 py-4">
                  {isAuthed ? (
                    <Btn to="/dashboard" size="sm" className="flex-1 justify-center">Dashboard</Btn>
                  ) : (
                    <>
                      <Btn to="/login" size="sm" variant="ghost" icon={false} className="flex-1 justify-center">Sign in</Btn>
                      <Btn to="/login" size="sm" className="flex-1 justify-center">Claim a domain</Btn>
                    </>
                  )}
                </div>
              </div>
            </nav>
          )}
        </div>
      </header>
    </>
  );
}
