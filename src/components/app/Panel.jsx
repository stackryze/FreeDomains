import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export function Panel({ id, className, children }) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-20 overflow-hidden rounded-xl border border-border bg-card/60 backdrop-blur-sm", className)}
    >
      {children}
    </section>
  );
}

export function PanelHeader({ title, description, action, icon: Icon }) {
  return (
    <div className="flex min-h-[52px] items-center justify-between gap-3 border-b border-border px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />}
        <div className="min-w-0">
          <h2 className="font-sans text-[13px] font-semibold leading-normal tracking-normal text-foreground">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

export function PanelLink({ to, children }) {
  return (
    <Link
      to={to}
      className="rounded-md px-2 py-1 text-[13px] font-medium text-foreground/90 transition-colors hover:bg-accent hover:text-foreground"
    >
      {children}
    </Link>
  );
}

export function PanelEmpty({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-start gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background/60">
          <Icon className="size-4 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0 text-[13px]">
          {title && <p className="font-medium text-foreground">{title}</p>}
          <p className="text-muted-foreground">{children}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

export function Banner({ tone = "warning", icon: Icon, title, children, action }) {
  const tones = {
    warning: "border-amber-500/30 bg-amber-500/[0.07] text-amber-700 dark:text-amber-300",
    danger: "border-destructive/40 bg-destructive/[0.07] text-destructive",
    iris: "border-signal/30 bg-signal/[0.07] text-foreground",
  };
  return (
    <div className={cn("flex flex-col gap-3 rounded-xl border px-4 py-3 text-[13px] sm:flex-row sm:items-center sm:justify-between", tones[tone])}>
      <div className="flex min-w-0 items-start gap-2.5">
        <Icon className={cn("mt-0.5 size-4 shrink-0", tone === "iris" && "text-signal")} strokeWidth={1.75} aria-hidden="true" />
        <div className="min-w-0">
          {title && <p className="font-semibold">{title}</p>}
          <div className={cn(title && "mt-0.5 opacity-90")}>{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0 pl-6 sm:pl-0">{action}</div>}
    </div>
  );
}

export function ListSkeleton({ rows = 3 }) {
  return (
    <div className="py-1" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex h-[48px] items-center justify-between px-4">
          <span className="inline-block h-3 animate-pulse rounded bg-muted" style={{ width: `${10 - i * 1.5}rem` }} />
          <span className="inline-block h-3 w-14 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
