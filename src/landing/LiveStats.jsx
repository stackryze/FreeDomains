import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { API_URL, NAMESPACES, EDGE_NODES, STATUS_URL } from "./data";
import { CountUp, ExternalLink, Reveal } from "./primitives";

const FLOOR = { totalUsers: 36000, totalDomains: 60000 };

export default function LiveStats() {
  const [totals, setTotals] = useState(FLOOR);

  useEffect(() => {
    let alive = true;
    fetch(`${API_URL}/public/stats`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!alive || !data) return;
        setTotals({
          totalUsers: Math.max(data.totalUsers || 0, FLOOR.totalUsers),
          totalDomains: Math.max(data.totalDomains || 0, FLOOR.totalDomains),
        });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const stats = [
    { label: "Developers on the registry", value: totals.totalUsers, suffix: "+" },
    { label: "Domains registered", value: totals.totalDomains, suffix: "+" },
    { label: "Public namespaces", value: NAMESPACES.length },
    { label: "Nameserver regions", value: EDGE_NODES.length },
  ];

  return (
    <section aria-labelledby="stats-title" className="border-b border-white/[0.07]">
      <div className="lp-container py-14">
        <Reveal>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="stats-title" className="flex items-center gap-2.5 font-sans text-[13px] font-medium tracking-normal text-dim">
              <span aria-hidden="true" className="relative flex size-2">
                <span className="lp-pulse lp-round absolute inset-0 bg-iris" />
                <span className="lp-round relative size-2 bg-iris" />
              </span>
              Live registry totals
            </h2>
            <ExternalLink
              href={STATUS_URL}
              className="group inline-flex items-center gap-1 text-[13px] text-dim transition-colors hover:text-paper"
            >
              System status
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </ExternalLink>
          </div>
          <dl className="grid grid-cols-2 gap-px border border-white/[0.08] bg-white/[0.07] lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse bg-ink-2 px-5 py-6 transition-colors duration-200 hover:bg-ink-3 sm:px-6">
                <dt className="mt-1.5 text-xs text-dim">{s.label}</dt>
                <dd className="font-mono text-[clamp(1.6rem,3.2vw,2.5rem)] font-semibold tabular-nums tracking-[-0.04em] text-paper">
                  <CountUp value={s.value} suffix={s.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
