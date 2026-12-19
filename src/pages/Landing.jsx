import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import "@/landing/landing.css";
import SiteHeader from "@/landing/SiteHeader";
import Hero from "@/landing/Hero";
import Partners from "@/landing/Partners";
import LiveStats from "@/landing/LiveStats";
import Namespaces from "@/landing/Namespaces";
import Features from "@/landing/Features";
import Network from "@/landing/Network";
import CtaBand from "@/landing/CtaBand";
import SiteFooter from "@/landing/SiteFooter";

export function Landing() {
  const { hash, key } = useLocation();

  // Router navigation to "/#section" does not scroll on its own.
  useEffect(() => {
    if (!hash) return undefined;
    const raf = requestAnimationFrame(() => {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
    });
    return () => cancelAnimationFrame(raf);
  }, [hash, key]);

  return (
    <div className="lp lp-grain relative isolate flex min-h-[100dvh] flex-col bg-ink font-sans text-paper antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-iris focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:text-ink"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="relative z-[2] flex-1">
        <Hero />
        <Partners />
        <LiveStats />
        <Namespaces />
        <Features />
        <Network />
        <CtaBand />
      </main>
      <div className="relative z-[2]">
        <SiteFooter />
      </div>
    </div>
  );
}
