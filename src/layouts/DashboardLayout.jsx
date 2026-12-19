import { useCallback, useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useTheme } from "next-themes";
import {
  BookOpen,
  ChevronDown,
  ChevronsUpDown,
  Clock,
  Command as CommandIcon,
  Globe,
  HelpCircle,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Network,
  Plus,
  Search,
  Server,
  Sun,
  User2,
  UserCircle,
  X,
} from "lucide-react";
import { DashboardProvider, useDashboard } from "@/context/dashboard-context";
import { useAuth } from "@/context/auth-context";
import { NAMESPACES, namespaceUsage } from "@/lib/namespaces";
import { cn } from "@/lib/utils";
import LogoMark from "@/components/app/LogoMark";
import CommandMenu from "@/components/app/CommandMenu";
import SmoothDropdown from "@/components/ui/smooth-dropdown";
import { buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const ACCOUNT_URL = "https://auth.stackryze.com/en/account";
const DOCS_URL = "https://docs.stackryze.com";
const SUPPORT_URL = "https://auth.stackryze.com/en/account/support";

const NAV_GROUPS = [
  {
    title: "Registry",
    items: [
      { to: "/dashboard", icon: LayoutGrid, label: "Overview", match: (p) => p === "/dashboard" || p === "/overview" },
      { to: "/my-domains", icon: Globe, label: "Domains", match: (p) => p === "/my-domains" || p.startsWith("/domains/") },
      { to: "/register", icon: Plus, label: "Register domain" },
      { to: "/dns", icon: Server, label: "DNS management" },
    ],
  },
  {
    title: "Tools",
    items: [
      { to: "/history", icon: Clock, label: "Activity" },
      { to: "/whois", icon: Search, label: "WHOIS lookup" },
    ],
  },
  {
    title: "Account",
    items: [
      { to: "/profile", icon: User2, label: "Profile", match: (p) => p === "/profile" || p === "/settings" },
      { to: "/help", icon: HelpCircle, label: "Help" },
    ],
  },
];

const APP_NAV = [
  { label: "Stackryze DNS", href: "https://dns.stackryze.com", icon: Network },
  { label: "Stackryze Account", href: ACCOUNT_URL, icon: UserCircle },
];

const ALL_NAV = NAV_GROUPS.flatMap((g) => g.items);
const isActive = (item, pathname) => (item.match ? item.match(pathname) : pathname === item.to);
const fqdnOf = (d) => `${d.name}.${d.domain || "indevs.in"}`;

function NavLink({ item, active, onNavigate }) {
  const Icon = item.icon;
  const className = cn(
    "group relative isolate flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors",
    active ? "text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
  );
  const content = (
    <>
      {active && (
        <>
          <motion.span
            layoutId="nav-active-bg"
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-lg bg-accent"
            transition={{ type: "spring", damping: 30, stiffness: 420, mass: 0.8 }}
          />
          <motion.span
            layoutId="nav-active-rail"
            aria-hidden="true"
            className="absolute -left-3 top-1.5 h-5 w-[3px] rounded-full bg-signal"
            transition={{ type: "spring", damping: 30, stiffness: 420, mass: 0.8 }}
          />
        </>
      )}
      <Icon
        className={cn("size-3.5 shrink-0 transition-colors", active ? "text-signal" : "text-muted-foreground group-hover:text-foreground")}
        strokeWidth={1.75}
        aria-hidden="true"
      />
      {item.label}
    </>
  );

  if (item.href) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={className} onClick={onNavigate}>
        {content}
      </a>
    );
  }
  return (
    <Link to={item.to} className={className} aria-current={active ? "page" : undefined} onClick={onNavigate}>
      {content}
    </Link>
  );
}

function NavSection({ title, items, pathname, onNavigate }) {
  return (
    <div>
      <p className="mb-1 px-2.5 text-[10.5px] font-medium text-muted-foreground/70">{title}</p>
      <div className="space-y-0.5">
        {items.map((item) => (
          <NavLink key={item.label} item={item} active={!item.href && isActive(item, pathname)} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}

function SidebarContent({ id, pathname, onNavigate, onSignOut }) {
  return (
    <LayoutGroup id={id}>
      <div className="flex h-full flex-col">
        <Link to="/dashboard" className="flex h-12 shrink-0 items-center gap-2.5 px-5" onClick={onNavigate}>
          <LogoMark className="size-5 text-foreground" />
          <span className="font-serif-display text-[18px] text-foreground">
            Stackryze <span className="text-muted-foreground">Domains</span>
          </span>
        </Link>

        <nav aria-label="Dashboard" className="flex-1 space-y-3 overflow-y-auto px-3 py-2">
          {NAV_GROUPS.map((g) => (
            <NavSection key={g.title} title={g.title} items={g.items} pathname={pathname} onNavigate={onNavigate} />
          ))}
          <NavSection title="Apps" items={APP_NAV} pathname={pathname} onNavigate={onNavigate} />
        </nav>

        <div className="space-y-0.5 border-t border-border p-2">
          <a
            href={DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            <BookOpen className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Documentation
          </a>
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            <MessageCircle className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Support tickets
          </a>
          <button
            type="button"
            onClick={onSignOut}
            className="flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
    </LayoutGroup>
  );
}

function UserAvatar({ user, className }) {
  const initial = (user?.name || user?.username || "?").slice(0, 1).toUpperCase();
  return (
    <Avatar className={cn("rounded-full", className)}>
      {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
      <AvatarFallback className="rounded-full bg-signal font-semibold text-signal-foreground">{initial}</AvatarFallback>
    </Avatar>
  );
}

function UserMenu({ user, onSignOut }) {
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();
  const displayName = user?.name || user?.username || "Account";
  const dark = resolvedTheme !== "light";

  return (
    <SmoothDropdown
      label="Account menu"
      placement="bottom-right"
      closedWidth="auto"
      closedHeight={36}
      openWidth={264}
      triggerClassName="gap-2 py-1 pl-1 pr-2.5 text-[13px] font-medium text-foreground"
      trigger={
        <>
          <UserAvatar user={user} className="size-7 text-xs" />
          <span className="hidden max-w-[10rem] truncate sm:inline">{displayName}</span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </>
      }
      header={
        <div className="flex items-center gap-2.5">
          <UserAvatar user={user} className="size-9 text-sm" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-foreground">{displayName}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email || `@${user?.username || "user"}`}</p>
          </div>
        </div>
      }
      items={[
        { id: "profile", label: "Profile", icon: User2, onSelect: () => navigate("/profile") },
        {
          id: "theme",
          label: dark ? "Light appearance" : "Dark appearance",
          icon: dark ? Sun : Moon,
          onSelect: () => setTheme(dark ? "light" : "dark"),
        },
        { id: "account", label: "Stackryze Account", icon: UserCircle, onSelect: () => { window.location.href = ACCOUNT_URL; } },
        { id: "d1", divider: true },
        { id: "signout", label: "Sign out", icon: LogOut, destructive: true, onSelect: onSignOut },
      ]}
    />
  );
}

function RegisterMenu({ user, domains }) {
  const navigate = useNavigate();
  return (
    <SmoothDropdown
      label="Register a domain"
      placement="bottom-right"
      closedWidth="auto"
      closedHeight={32}
      openWidth={248}
      className="hidden sm:block"
      triggerClassName="gap-1.5 bg-signal px-3 text-[13px] font-medium text-signal-foreground shadow-[0_1px_0_rgb(255_255_255/0.3)_inset] hover:bg-signal hover:brightness-110"
      trigger={
        <>
          <Plus className="size-3.5" aria-hidden="true" />
          Register
          <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
        </>
      }
      items={[
        { id: "h", heading: "Claim a free subdomain on" },
        ...NAMESPACES.map((ns) => {
          const { used, limit, full } = namespaceUsage(domains, user, ns);
          return {
            id: ns.tld,
            label: `.${ns.tld}`,
            mono: true,
            icon: Globe,
            hint: full ? "Full" : `${used}/${limit}`,
            onSelect: () => navigate(`/register?root=${encodeURIComponent(ns.tld)}`),
          };
        }),
        { id: "d1", divider: true },
        { id: "whois", label: "Check a name in WHOIS", icon: Search, onSelect: () => navigate("/whois") },
      ]}
    />
  );
}

function DomainSwitcher({ domains, domainId }) {
  const navigate = useNavigate();
  const current = domains.find((d) => d._id === domainId);
  const shown = domains.slice(0, 7);

  return (
    <SmoothDropdown
      label="Switch domain"
      placement="bottom-left"
      closedWidth="auto"
      closedHeight={30}
      openWidth={288}
      triggerClassName="gap-1.5 px-2"
      trigger={
        <>
          <span className="max-w-[11rem] truncate font-mono text-[12.5px] text-foreground sm:max-w-[16rem]">
            {current ? fqdnOf(current) : "Domain"}
          </span>
          <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </>
      }
      items={[
        { id: "h", heading: "Switch domain" },
        ...shown.map((d) => ({
          id: d._id,
          label: fqdnOf(d),
          mono: true,
          icon: Globe,
          active: d._id === domainId,
          onSelect: () => navigate(`/domains/${d._id}`),
        })),
        { id: "d1", divider: true },
        ...(domains.length > shown.length
          ? [{ id: "all", label: `All ${domains.length} domains`, icon: LayoutGrid, onSelect: () => navigate("/my-domains") }]
          : []),
        { id: "register", label: "Register a domain", icon: Plus, onSelect: () => navigate("/register") },
      ]}
    />
  );
}

function HeaderTitle({ pathname, domains }) {
  const domainId = pathname.startsWith("/domains/") ? pathname.split("/")[2] : null;

  if (!domainId) {
    const title = ALL_NAV.find((n) => isActive(n, pathname))?.label ?? "Dashboard";
    return <h1 className="font-sans text-[13px] font-medium leading-normal tracking-normal text-foreground">{title}</h1>;
  }

  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-[13px] font-medium">
      <Link to="/my-domains" className="rounded-md px-1.5 py-1 text-muted-foreground transition-colors hover:text-foreground">
        Domains
      </Link>
      <span className="text-muted-foreground/50" aria-hidden="true">/</span>
      <DomainSwitcher domains={domains} domainId={domainId} />
    </nav>
  );
}

function Shell() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { subdomains } = useDashboard();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("onyx");
    return () => document.documentElement.classList.remove("onyx");
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const handleSignOut = useCallback(() => {
    setDrawerOpen(false);
    logout();
  }, [logout]);

  return (
    <div className="relative flex min-h-screen w-full bg-background font-sans text-foreground antialiased" translate="no">
      <div aria-hidden="true" className="app-aurora pointer-events-none fixed inset-0 z-0" />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 z-40 hidden h-screen w-[232px] shrink-0 border-r border-border bg-background/60 backdrop-blur-xl lg:block">
        <SidebarContent id="desktop" pathname={location.pathname} onSignOut={handleSignOut} />
      </aside>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[264px] border-r border-border bg-background lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
                className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "absolute right-3 top-3.5 z-10")}
              >
                <X className="size-4" />
              </button>
              <SidebarContent id="drawer" pathname={location.pathname} onNavigate={() => setDrawerOpen(false)} onSignOut={handleSignOut} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/70 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "-ml-1.5 lg:hidden")}
            >
              <Menu className="size-5" />
            </button>
            <HeaderTitle pathname={location.pathname} domains={subdomains} />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Search"
              className="flex h-8 items-center gap-2 rounded-lg border border-border bg-foreground/[0.03] px-2 text-[13px] text-muted-foreground transition-colors hover:border-foreground/15 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-52 md:pl-2.5 md:pr-1.5"
            >
              <Search className="size-3.5" aria-hidden="true" />
              <span className="hidden flex-1 text-left md:inline">Search...</span>
              <kbd className="hidden items-center gap-0.5 rounded-md border border-border bg-foreground/[0.04] px-1.5 py-0.5 font-mono text-[10px] md:flex">
                <CommandIcon className="size-2.5" aria-hidden="true" />K
              </kbd>
            </button>
            <RegisterMenu user={user} domains={subdomains} />
            <UserMenu user={user} onSignOut={handleSignOut} />
          </div>
        </header>

        <main id="main-content" className="flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:py-12">
          <div className="mx-auto w-full max-w-[1120px]">
            <Outlet />
          </div>
        </main>
      </div>

      <CommandMenu open={cmdOpen} onOpenChange={setCmdOpen} groups={NAV_GROUPS} domains={subdomains} />
    </div>
  );
}

export default function DashboardLayout() {
  return (
    <DashboardProvider>
      <Shell />
    </DashboardProvider>
  );
}
