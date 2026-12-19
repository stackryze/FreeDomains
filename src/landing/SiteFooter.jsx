import { Link } from "react-router-dom";
import { Github } from "lucide-react";
import LogoMark from "@/components/app/LogoMark";
import { ExternalLink } from "./primitives";
import { DOCS_URL, GITHUB_URL, SPONSOR_URL, STATUS_URL, SUPPORT_URL } from "./data";

const COLS = [
  {
    title: "Product",
    links: [
      { label: "Dashboard", to: "/dashboard" },
      { label: "WHOIS lookup", to: "/whois" },
      { label: "Docs", href: DOCS_URL },
      { label: "Status", href: STATUS_URL },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Stackryze", href: "https://stackryze.com" },
      { label: "Stackryze DNS", href: "https://dns.stackryze.com" },
      { label: "GitHub", href: GITHUB_URL },
      { label: "Sponsor", href: SPONSOR_URL },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", to: "/terms" },
      { label: "Privacy", to: "/privacy" },
      { label: "Acceptable Use", to: "/aup" },
      { label: "Report Abuse", to: "/abuse" },
    ],
  },
];

const LINK = "text-[13px] text-dim transition-colors duration-200 hover:text-paper";

export default function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-white/[0.07]">
      <div className="lp-container">
        <div className="grid gap-px md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="px-2 py-12 md:px-0">
            <Link to="/" className="flex items-center gap-2.5">
              <LogoMark className="size-[22px] text-paper" />
              <span className="font-serif-display text-[19px] text-paper">Stackryze Domains</span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-dim">
              Free subdomains with real DNS delegation, for developers and creators everywhere.
            </p>
            <ExternalLink href={SUPPORT_URL} className={`mt-4 inline-block ${LINK}`}>
              Need support?
            </ExternalLink>
          </div>
          {COLS.map((col) => (
            <nav key={col.title} aria-label={col.title} className="px-2 py-12 md:px-6">
              <h2 className="font-sans text-[13px] font-semibold leading-normal tracking-normal text-paper">{col.title}</h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? (
                      <Link to={l.to} className={LINK}>{l.label}</Link>
                    ) : (
                      <ExternalLink href={l.href} className={LINK}>{l.label}</ExternalLink>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div aria-hidden="true" className="overflow-hidden border-t border-white/[0.07] px-4 pb-3 pt-8 sm:px-6 sm:pb-4 sm:pt-12">
          <span className="lp-footer-wordmark">Stackryze</span>
        </div>
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/[0.07] px-2 py-6 text-xs text-dim sm:flex-row sm:items-center md:px-0 md:pr-52">
          <p>© 2026 Stackryze Domains. All rights reserved.</p>
          <ExternalLink href={GITHUB_URL} className="inline-flex items-center gap-2 transition-colors hover:text-paper">
            <Github aria-hidden="true" className="h-3.5 w-3.5" />
            Open source
          </ExternalLink>
        </div>
      </div>
    </footer>
  );
}
