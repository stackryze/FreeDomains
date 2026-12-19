import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { DottedMap } from "@/components/ui/dotted-map";
import { EDGE_NODES } from "./data";
import { Reveal } from "./primitives";

export default function Network() {
  const [active, setActive] = useState(EDGE_NODES[0].id);

  const markers = useMemo(
    () =>
      EDGE_NODES.map((n) => ({
        lat: n.lat,
        lng: n.lng,
        size: n.id === active ? 0.95 : 0.55,
        pulse: n.id === active,
      })),
    [active]
  );

  return (
    <section id="network" aria-labelledby="network-title" className="scroll-mt-20 border-b border-white/[0.07]">
      <div className="lp-container grid gap-12 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16 lg:py-28">
        <Reveal>
          <h2
            id="network-title"
            className="text-balance font-sans text-[clamp(1.85rem,4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-paper"
          >
            Answers from three continents.
          </h2>
          <p className="mt-4 max-w-[44ch] text-pretty text-base leading-relaxed text-dim sm:text-lg">
            Authoritative PowerDNS in North America, Europe, and India keeps every name resolving close to its visitors.
          </p>

          <ul className="mt-10 border-t border-white/[0.08]">
            {EDGE_NODES.map((n) => {
              const selected = n.id === active;
              return (
                <li key={n.id} className="border-b border-white/[0.08]">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActive(n.id)}
                    onMouseEnter={() => setActive(n.id)}
                    onFocus={() => setActive(n.id)}
                    className={`group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-1 py-4 text-left transition-colors duration-200 ${
                      selected ? "text-paper" : "text-dim hover:text-paper"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-mono text-[14px]">{n.host}</span>
                      <span className="mt-0.5 block text-[12px] text-dim">
                        {n.city}, {n.region}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className={`lp-spring-icon h-4 w-4 ${selected ? "translate-x-0 text-iris opacity-100" : "-translate-x-2 opacity-0 group-hover:opacity-60"}`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </Reveal>

        <Reveal delay={120} className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(ellipse 60% 55% at 50% 50%, rgb(167 139 250 / 0.09) 0%, transparent 70%)" }}
          />
          <DottedMap
            role="img"
            aria-label={`World map with nameservers in ${EDGE_NODES.map((n) => n.city).join(", ")}`}
            markers={markers}
            markerColor="#a78bfa"
            height={62}
            dotRadius={0.22}
            className="relative text-white/[0.13]"
          />
        </Reveal>
      </div>
    </section>
  );
}
