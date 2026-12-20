import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Loader2, X } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import LogoMark from "@/components/app/LogoMark";

export default function AuthCard({ title, subtitle, note, error, onDismissError, footer }) {
  const { user, login } = useAuth();
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("onyx");
    return () => document.documentElement.classList.remove("onyx");
  }, []);

  // Returning here via Back restores the page mid-redirect; re-enable the button.
  useEffect(() => {
    const onPageShow = (e) => {
      if (e.persisted) setRedirecting(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  if (user && !error) return <Navigate to="/dashboard" replace />;

  const handleContinue = () => {
    setRedirecting(true);
    login("sso");
  };

  return (
    <div className="app-aurora relative flex min-h-[100dvh] flex-col items-center justify-center bg-background px-4 py-12 text-foreground antialiased">
      <Link
        to="/"
        className="absolute left-5 top-5 inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card/60 px-3 text-xs font-medium text-muted-foreground backdrop-blur-sm transition-colors hover:bg-accent hover:text-foreground sm:left-8 sm:top-6"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back
      </Link>

      <Link to="/" className="mb-9 flex items-center gap-2.5">
        <LogoMark className="size-6 text-foreground" />
        <span className="font-serif-display text-xl tracking-[-0.03em] text-foreground">Stackryze Domains</span>
      </Link>

      <h1 className="font-serif-display text-center text-[34px] font-normal leading-tight tracking-[-0.04em] text-foreground">
        {title}
      </h1>
      <p className="mt-2 text-center text-[14px] text-muted-foreground">{subtitle}</p>

      <div className="mt-9 w-full max-w-[400px] rounded-2xl border border-border bg-card/60 p-7 backdrop-blur-sm sm:p-9">
        {error && (
          <div role="alert" className="mb-5 flex items-start gap-3 rounded-lg border border-destructive/25 bg-destructive/[0.07] px-3.5 py-3">
            <div className="min-w-0 flex-1 text-xs">
              <p className="font-semibold text-destructive">{error.title}</p>
              <p className="mt-0.5 text-muted-foreground">{error.description}</p>
            </div>
            {onDismissError && (
              <button
                type="button"
                onClick={onDismissError}
                aria-label="Dismiss error"
                className="rounded-md p-0.5 text-destructive transition-opacity hover:opacity-70"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleContinue}
          disabled={redirecting}
          className="group flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-foreground px-4 text-[14px] font-medium text-background transition-[background-color,transform] hover:bg-foreground/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {redirecting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Redirecting...
            </>
          ) : (
            <>
              <LogoMark className="size-4" />
              Continue with Stackryze
              <ArrowUpRight
                className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </button>

        <div className="my-6 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">secure sign-in</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <p className="text-center text-xs leading-relaxed text-muted-foreground">{note}</p>
      </div>

      <div className="mt-8 text-center text-[14px] text-muted-foreground">{footer}</div>

      <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground/70">
        <Link to="/terms" className="transition-colors hover:text-foreground">Terms</Link>
        <span aria-hidden="true">·</span>
        <Link to="/privacy" className="transition-colors hover:text-foreground">Privacy</Link>
        <span aria-hidden="true">·</span>
        <a
          href="https://auth.stackryze.com/en/account/support"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-foreground"
        >
          Support
        </a>
      </div>
    </div>
  );
}
