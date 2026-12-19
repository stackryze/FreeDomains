import { PARTNERS } from "./data";
import { ExternalLink, Reveal } from "./primitives";

export default function Partners() {
  return (
    <section aria-label="Infrastructure partners" className="border-b border-white/[0.07]">
      <Reveal className="lp-container grid grid-cols-2 gap-px lg:grid-cols-4">
        {PARTNERS.map((p) => (
          <ExternalLink
            key={p.name}
            href={p.url}
            aria-label={p.name}
            className="group flex h-24 items-center justify-center px-6 transition-colors duration-300 hover:bg-white/[0.025]"
          >
            <img
              src={p.logo}
              alt={p.name}
              loading="lazy"
              className="h-6 w-auto max-w-[128px] object-contain opacity-45 brightness-0 invert transition-opacity duration-300 group-hover:opacity-90 sm:h-7"
            />
          </ExternalLink>
        ))}
      </Reveal>
    </section>
  );
}
