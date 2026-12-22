import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Btn, Reveal } from "./primitives";

export default function CtaBand() {
  const { isAuthed } = useAuth();
  return (
    <section aria-labelledby="cta-title" className="lp-hatch-dark relative overflow-hidden bg-iris text-ink">
      <div className="lp-container grid gap-10 py-20 lg:grid-cols-12 lg:items-center lg:py-28">
        <Reveal className="lg:col-span-8">
          <h2 id="cta-title" className="text-balance font-sans text-[clamp(2.25rem,5.5vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.045em]">
            Your name is probably still free.
          </h2>
          <p className="mt-6 max-w-[46ch] text-lg font-medium text-ink/75">
            Search, sign in with Stackryze, and point it anywhere. It takes about a minute.
          </p>
        </Reveal>
        <Reveal delay={100} className="flex w-full flex-col items-stretch gap-3 lg:col-span-4 lg:items-end">
          <Btn to={isAuthed ? "/register" : "/login"} variant="dark" className="w-full justify-center lg:w-72">Claim a domain</Btn>
          <Link
            to="/donate"
            className="inline-flex h-12 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-lg border border-ink/40 px-5 font-mono text-[13px] font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:bg-ink/10 active:translate-y-px lg:w-72"
          >
            <Heart aria-hidden="true" className="lp-donate-heart h-4 w-4" strokeWidth={2} />
            <span>Sponsor</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
