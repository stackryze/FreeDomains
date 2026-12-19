import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  BadgeCheck,
  ChevronRight,
  Github,
  Globe,
  History,
  Inbox,
  Layers,
  LogIn,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
  Server,
  UserCheck,
} from "lucide-react";
import { useDashboard } from "@/context/dashboard-context";
import { useAuth } from "@/context/auth-context";
import { subdomainAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Banner, ListSkeleton, Panel, PanelEmpty, PanelHeader, PanelLink } from "@/components/app/Panel";
import { cn } from "@/lib/utils";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const TLD_QUOTAS = [
  { key: "indevs.in", limitField: "domainLimit" },
  { key: "sryze.cc", limitField: "sryzeDomainsLimit" },
  { key: "ryzedns.org", limitField: "ryzeDnsDomainsLimit" },
  { key: "nx.kg", limitField: "nxKgDomainsLimit" },
  { key: "ryzn.pro", limitField: "ryznProDomainsLimit" },
];

const STATUS = {
  Active: { label: "Active", text: "text-signal", dot: "bg-signal" },
  "Pending DNS": { label: "Pending DNS", text: "text-amber-600 dark:text-amber-400", dot: "bg-amber-500" },
  Expired: { label: "Expired", text: "text-destructive", dot: "bg-destructive" },
  Suspended: { label: "Suspended", text: "text-destructive", dot: "bg-destructive" },
  "Pending Deletion": { label: "Pending deletion", text: "text-muted-foreground", dot: "bg-muted-foreground" },
};

const ACTIVITY_ICONS = {
  registration: Plus,
  nameserver_update: Server,
  renewal: RefreshCw,
  login: LogIn,
  account_created: UserCheck,
};

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] } }),
};

const fqdnOf = (d) => `${d.name}.${d.domain || "indevs.in"}`;
const daysUntil = (date) => (date ? Math.ceil((new Date(date) - Date.now()) / 864e5) : null);

function firstName(name) {
  const first = name?.trim().split(/\s+/)[0];
  if (!first) return "";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function relativeTime(date) {
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function expiryLabel(d) {
  const days = daysUntil(d.expiresAt);
  if (days === null) return "No expiry";
  if (d.status === "Expired" || days < 0) return `Grace period, ${Math.max(0, 15 + days)}d left`;
  if (days === 0) return "Expires today";
  return `Expires in ${days}d`;
}

function canRenew(d) {
  const days = daysUntil(d.expiresAt);
  return d.status !== "Pending Deletion" && d.status !== "Suspended" && days !== null && days <= 60 && days >= -15;
}

function needsAttention(d) {
  const days = daysUntil(d.expiresAt);
  return d.status !== "Active" || (days !== null && days <= 60);
}

function QuotaSlots({ used, limit }) {
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {Array.from({ length: limit }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "h-3.5 w-2 rounded-[2px] transition-colors",
            i < used ? "bg-signal" : "border border-border bg-foreground/[0.04]"
          )}
        />
      ))}
    </span>
  );
}

export default function Overview() {
  const { subdomains, loading, error, refresh } = useDashboard();
  const { user } = useAuth();
  const { toast } = useToast();
  const [activity, setActivity] = useState(null);
  const [renewingId, setRenewingId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    subdomainAPI
      .getActivity()
      .then((data) => !cancelled && setActivity(Array.isArray(data) ? data.slice(0, 5) : []))
      .catch(() => !cancelled && setActivity([]));
    return () => {
      cancelled = true;
    };
  }, []);

  const { sorted, namespacesUsed } = useMemo(() => {
    const byExpiry = [...subdomains].sort((a, b) => {
      const da = daysUntil(a.expiresAt) ?? Infinity;
      const db = daysUntil(b.expiresAt) ?? Infinity;
      return Number(needsAttention(b)) - Number(needsAttention(a)) || da - db;
    });
    return {
      sorted: byExpiry.slice(0, 6),
      namespacesUsed: new Set(subdomains.map((d) => d.domain || "indevs.in")).size,
    };
  }, [subdomains]);

  const quotas = useMemo(
    () =>
      TLD_QUOTAS.map(({ key, limitField }) => {
        const used = subdomains.filter((s) => (s.domain || "indevs.in") === key).length;
        const limit = Math.max(user?.[limitField] || 1, used);
        return { key, used, limit, full: used >= limit };
      }),
    [subdomains, user]
  );
  const slotsUsed = quotas.reduce((n, q) => n + q.used, 0);
  const slotsTotal = quotas.reduce((n, q) => n + q.limit, 0);

  const handleRenew = async (domain) => {
    setRenewingId(domain._id);
    try {
      const updated = await subdomainAPI.renew(domain._id);
      const expiry = updated?.expiresAt ? new Date(updated.expiresAt).toLocaleDateString("en-GB") : null;
      toast({
        title: "Domain renewed",
        description: `${fqdnOf(domain)} is extended for one year.${expiry ? ` New expiry: ${expiry}.` : ""}`,
        variant: "success",
      });
      await refresh();
    } catch (err) {
      toast({
        title: "Couldn't renew domain",
        description: err.message || "Renewal is unavailable right now. Try again shortly.",
        variant: "destructive",
      });
    } finally {
      setRenewingId(null);
    }
  };

  const loaded = !(loading && subdomains.length === 0);
  const greeting = firstName(user?.name || user?.username);
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  return (
    <motion.div initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={fadeUp} custom={0} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">{today}</p>
          <h2 className="flex flex-wrap items-center gap-2.5 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[30px]">
            Welcome back{greeting ? `, ${greeting}` : ""}
            {user?.githubVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-signal/10 px-2 py-0.5 text-xs font-medium tracking-normal text-signal ring-1 ring-inset ring-signal/20">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                Verified
              </span>
            )}
          </h2>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            {loaded
              ? `${subdomains.length} domain${subdomains.length === 1 ? "" : "s"} across ${namespacesUsed} namespace${namespacesUsed === 1 ? "" : "s"}`
              : "Loading your registry..."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/whois"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-accent"
          >
            <Search className="size-3.5" aria-hidden="true" />
            WHOIS lookup
          </Link>
          <Link
            to="/register"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-signal px-3 text-[13px] font-medium text-signal-foreground transition-[background-color,transform] hover:bg-signal/90 active:scale-[0.97]"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Register domain
          </Link>
        </div>
      </motion.div>

      {user && !user.githubVerified && (
        <motion.div variants={fadeUp} custom={1}>
          <Banner
            tone="iris"
            icon={Github}
            title="Verify your GitHub account to start registering"
            action={
              <a
                href={`${API_BASE}/github/kyc/start`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-[13px] font-medium text-background transition-colors hover:bg-foreground/90"
              >
                <Github className="size-3.5" aria-hidden="true" />
                Verify GitHub
              </a>
            }
          >
            It's a one-time check that unlocks all five namespaces and keeps throwaway accounts out.
          </Banner>
        </motion.div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          <motion.div variants={fadeUp} custom={2}>
            <Panel>
              <PanelHeader title="Domains" description="Expiring soonest first" icon={Globe} action={<PanelLink to="/my-domains">View all</PanelLink>} />
              {!loaded ? (
                <ListSkeleton rows={4} />
              ) : error && subdomains.length === 0 ? (
                <div className="flex items-center justify-between gap-3 px-4 py-4 text-[13px] text-muted-foreground">
                  <span>Couldn't load your domains.</span>
                  <button
                    type="button"
                    onClick={refresh}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-foreground/90 hover:bg-accent"
                  >
                    <RotateCw className="size-3.5" aria-hidden="true" /> Retry
                  </button>
                </div>
              ) : sorted.length === 0 ? (
                <PanelEmpty
                  icon={Inbox}
                  title="No domains yet"
                  action={
                    <Link
                      to="/register"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-signal px-3 text-[13px] font-medium text-signal-foreground hover:bg-signal/90"
                    >
                      <Plus className="size-3.5" aria-hidden="true" /> Claim your first
                    </Link>
                  }
                >
                  Pick a name on any of the five namespaces. It's free.
                </PanelEmpty>
              ) : (
                <ul className="divide-y divide-border/60">
                  {sorted.map((d) => {
                    const s = STATUS[d.status] || { label: d.status, text: "text-muted-foreground", dot: "bg-muted-foreground" };
                    const days = daysUntil(d.expiresAt);
                    const urgent = days !== null && days <= 60;
                    return (
                      <li
                        key={d._id}
                        className="group relative grid min-h-[60px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 text-[13px] transition-colors hover:bg-accent/40"
                      >
                        <span className={cn("absolute inset-y-3 left-0 w-[2px] rounded-full opacity-0 transition-opacity group-hover:opacity-100", s.dot)} aria-hidden="true" />
                        <Link to={`/domains/${d._id}`} className="flex min-w-0 items-center gap-3">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background/60">
                            <Globe className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" strokeWidth={1.75} aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-mono text-[12.5px]">
                              <span className="text-foreground">{d.name}</span>
                              <span className="text-muted-foreground">.{d.domain || "indevs.in"}</span>
                            </span>
                            <span className="mt-0.5 flex items-center gap-2 text-xs">
                              <span className={cn("flex items-center gap-1.5 font-medium", s.text)}>
                                <span className={cn("size-1.5 rounded-full", s.dot)} aria-hidden="true" />
                                {s.label}
                              </span>
                              <span className="text-muted-foreground/40" aria-hidden="true">·</span>
                              <span className={cn("tabular-nums", urgent ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>
                                {expiryLabel(d)}
                              </span>
                            </span>
                          </span>
                        </Link>
                        <span className="flex items-center justify-end gap-1.5">
                          {canRenew(d) && (
                            <button
                              type="button"
                              onClick={() => handleRenew(d)}
                              disabled={renewingId === d._id}
                              className="inline-flex h-7 items-center gap-1.5 rounded-md bg-foreground px-2.5 text-xs font-medium text-background transition-colors hover:bg-foreground/90 disabled:opacity-50"
                            >
                              <RefreshCw className={cn("size-3", renewingId === d._id && "animate-spin")} aria-hidden="true" />
                              Renew
                            </button>
                          )}
                          <Link
                            to={`/domains/${d._id}`}
                            aria-label={`Manage ${fqdnOf(d)}`}
                            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          >
                            <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </Link>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          </motion.div>
        </div>

        <div className="min-w-0 space-y-4">
          <motion.div variants={fadeUp} custom={3}>
            <Panel>
              <PanelHeader title="Namespace quotas" description="Free slots per root" icon={Layers} action={<PanelLink to="/register">Claim</PanelLink>} />
              {!loaded ? (
                <ListSkeleton rows={5} />
              ) : (
                <>
                  <div className="px-4 pb-1 pt-4">
                    <div className="flex items-baseline justify-between">
                      <p className="font-mono text-[22px] font-semibold tabular-nums tracking-[-0.04em] text-foreground">
                        {slotsUsed}
                        <span className="text-muted-foreground">/{slotsTotal}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">slots in use</p>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-foreground/[0.06]">
                      <motion.div
                        className="h-full rounded-full bg-signal"
                        initial={{ width: 0 }}
                        animate={{ width: `${slotsTotal ? (slotsUsed / slotsTotal) * 100 : 0}%` }}
                        transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                  </div>
                  <ul className="py-1.5">
                    {quotas.map(({ key, used, limit, full }) => (
                      <li key={key}>
                        <Link
                          to={`/register?root=${encodeURIComponent(key)}`}
                          className="group flex h-[42px] items-center justify-between gap-3 px-4 text-[13px] transition-colors hover:bg-accent/40"
                        >
                          <span className="flex items-center gap-2 font-mono text-[12.5px] text-foreground/90">
                            .{key}
                            {!full && (
                              <Plus className="size-3 text-signal opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                            )}
                          </span>
                          <span className="flex items-center gap-3">
                            <QuotaSlots used={used} limit={limit} />
                            <span className={cn("w-9 text-right text-xs tabular-nums", full ? "text-muted-foreground" : "text-foreground")}>
                              {used}/{limit}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Panel>
          </motion.div>

          <motion.div variants={fadeUp} custom={4}>
            <Panel>
              <PanelHeader title="Recent activity" description="Registrations, renewals, and DNS changes" icon={History} action={<PanelLink to="/history">Full log</PanelLink>} />
              {activity === null ? (
                <ListSkeleton rows={4} />
              ) : activity.length === 0 ? (
                <PanelEmpty icon={History}>Nothing yet. Registrations and nameserver changes will show up here.</PanelEmpty>
              ) : (
                <ol className="relative px-4 py-3">
                  <span aria-hidden="true" className="absolute bottom-6 left-[27px] top-6 w-px bg-border" />
                  {activity.map((item, idx) => {
                    const Icon = ACTIVITY_ICONS[item.type] || Activity;
                    return (
                      <li key={item._id || idx} className="relative flex gap-3 py-2">
                        <span className="relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-card">
                          <Icon className="size-3 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 pt-0.5">
                          <span className="block text-[13px] leading-snug text-foreground/90">{item.description}</span>
                          <span className="mt-0.5 block text-xs tabular-nums text-muted-foreground">{relativeTime(item.timestamp)}</span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </Panel>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
