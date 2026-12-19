import DitherShader from "./DitherShader";
import DomainSearch from "./DomainSearch";

const HERO_DITHER_PALETTE = ["#08070c", "#110e1c", "#1d1733", "#33285c", "#5a469e"];

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-white/[0.07] pt-[4.5rem]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-ink">
        <DitherShader
          src="/pixel_art_large.png"
          gridSize={2}
          ditherMode="bayer"
          colorMode="custom"
          customPalette={HERO_DITHER_PALETTE}
          brightness={-0.02}
          contrast={1.12}
          threshold={0.5}
          objectFit="cover"
          decorative
          className="h-full w-full opacity-80"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgb(9 9 11 / 0.92) 0%, rgb(9 9 11 / 0.7) 38%, rgb(9 9 11 / 0.12) 72%, rgb(9 9 11 / 0.3) 100%), linear-gradient(180deg, rgb(9 9 11 / 0.5) 0%, transparent 30%, transparent 70%, rgb(9 9 11 / 0.9) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 40% 50% at 78% 38%, rgb(167 139 250 / 0.1) 0%, transparent 70%)" }}
        />
      </div>

      <div className="lp-container relative z-10 flex min-h-[calc(100dvh-4.5rem)] flex-col justify-center py-16 lg:py-24">
        <div className="max-w-2xl">
          <h1
            id="hero-title"
            className="lp-hero-in text-balance font-sans text-[clamp(2.4rem,6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-paper"
            style={{ "--d": "0ms" }}
          >
            A name for <span className="text-iris">everyone</span> online.
          </h1>

          <p
            className="lp-hero-in mt-6 max-w-[46ch] text-pretty text-base leading-relaxed text-dim sm:text-lg"
            style={{ "--d": "110ms" }}
          >
            Free subdomains with real DNS delegation across five public namespaces. Open source, and free for good.
          </p>

          <div className="lp-hero-in mt-10" style={{ "--d": "220ms" }}>
            <DomainSearch />
          </div>
        </div>
      </div>
    </section>
  );
}
