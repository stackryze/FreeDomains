import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Switch } from "@/components/ui/switch";
import { useDashboard } from "@/context/dashboard-context";
import { useToast } from "@/hooks/use-toast";
import { subdomainAPI } from "@/lib/api";
import { useAuth } from "@/context/auth-context";
import { ConsoleHeader } from "@/components/dashboard/ConsoleHeader";
import { Panel, PanelHeader } from "@/components/app/Panel";
import {
  Globe,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Github,
  Shield,
  Star,
  ChevronsUpDown,
  Sparkles,
} from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";
import { cn, SUPPORT_URL } from "@/lib/utils";
import SmoothDropdown from "@/components/ui/smooth-dropdown";
import { buttonVariants } from "@/components/ui/button";
import { NAMESPACES, namespaceUsage } from "@/lib/namespaces";
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const AVAILABLE_DOMAINS = NAMESPACES;

export default function Register() {
  const [domain, setDomain] = useState("");
  const [rootDomain, setRootDomain] = useState("indevs.in");
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [acceptedToS, setAcceptedToS] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(
    import.meta.env.DEV ? "dev-bypass" : null
  );
  const [captchaError, setCaptchaError] = useState(false);
  const turnstileRef = useRef(null);

  const { subdomains, refresh } = useDashboard();
  const { user, checkAuth } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const kyc = params.get("kyc");
    const returnedDomain = params.get("domain");
    const githubUser = params.get("github");
    const returnedRoot = params.get("root");

    if (returnedRoot && AVAILABLE_DOMAINS.some((d) => d.tld === returnedRoot)) {
      setRootDomain(returnedRoot);
    } else if (kyc && !returnedRoot) {
      setRootDomain("sryze.cc");
    }

    if (returnedDomain) {
      setDomain(returnedDomain);
    }

    if (kyc === "done") {
      checkAuth();
      toast({
        title: `GitHub Verified — Welcome, @${githubUser || "you"}`,
        description:
          "You can now register free domains across all five Stackryze extensions.",
      });
    } else if (kyc === "not_starred") {
      toast({
        title: "Verification Required",
        description: `@${githubUser || "You"
          } must complete GitHub verification before registering.`,
        variant: "destructive",
      });
    } else if (kyc === "cancelled") {
      toast({
        title: "Verification Cancelled",
        description: "GitHub authorization was cancelled. Try again when ready.",
        variant: "destructive",
      });
    } else if (kyc === "already_linked") {
      toast({
        title: "GitHub Account Already Linked",
        description: githubUser
          ? `The GitHub account @${githubUser} is already linked to another Stackryze account.`
          : "This GitHub account is already linked to another Stackryze account.",
        variant: "destructive",
      });
    } else if (kyc === "too_new") {
      toast({
        title: "Account Too New",
        description: githubUser
          ? `The GitHub account @${githubUser} must be at least 1 month old.`
          : "Your GitHub account must be at least 1 month old to register.",
        variant: "destructive",
      });
    } else if (kyc === "error") {
      toast({
        title: "Verification Error",
        description: "Something went wrong during GitHub verification.",
        variant: "destructive",
      });
    } else {
      checkAuth();
    }

    if (kyc) {
      navigate(location.pathname, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getUsage = useCallback(
    (tld, limitField) => namespaceUsage(subdomains, user, { tld, limitField }),
    [subdomains, user]
  );

  const rootParam = new URLSearchParams(location.search).get("root");
  useEffect(() => {
    if (rootParam && AVAILABLE_DOMAINS.some((d) => d.tld === rootParam)) {
      setRootDomain(rootParam);
    }
  }, [rootParam]);

  const selectedMeta =
    AVAILABLE_DOMAINS.find((d) => d.tld === rootDomain) || AVAILABLE_DOMAINS[0];
  const { used: domainsRegistered, limit: domainLimit } = getUsage(
    selectedMeta.tld,
    selectedMeta.limitField
  );
  const canRegisterMore = domainsRegistered < domainLimit;

  const checkAvailability = useCallback(async () => {
    const domainLower = domain.toLowerCase().trim();

    if (domainLower.length < 3) {
      setErrorMsg("Domain must be at least 3 characters");
      setIsAvailable(false);
      return;
    }

    if (domainLower.length > 63) {
      setErrorMsg("Domain must be less than 63 characters");
      setIsAvailable(false);
      return;
    }

    if (domainLower.startsWith("xn--")) {
      setErrorMsg("Punycode domains (starting with 'xn--') are not supported.");
      setIsAvailable(false);
      return;
    }

    if (/[^\u0020-\u007E]/.test(domainLower)) {
      setErrorMsg(
        "Non-ASCII characters are not supported. Use lowercase letters, numbers, and hyphens."
      );
      setIsAvailable(false);
      return;
    }

    if (!/^[a-z0-9-]+$/.test(domainLower)) {
      setErrorMsg("Only lowercase letters, numbers, and hyphens allowed");
      setIsAvailable(false);
      return;
    }

    if (domainLower.startsWith("-") || domainLower.endsWith("-")) {
      setErrorMsg("Domain cannot start or end with a hyphen");
      setIsAvailable(false);
      return;
    }

    const alreadyOwned = subdomains.some(
      (s) => s.name === domainLower && (s.domain || "indevs.in") === rootDomain
    );
    if (alreadyOwned) {
      setErrorMsg(`You already own this subdomain on ${rootDomain}`);
      setIsAvailable(false);
      return;
    }

    setIsChecking(true);
    try {
      const response = await subdomainAPI.checkAvailability(
        domainLower,
        rootDomain
      );
      if (response.available) {
        setIsAvailable(true);
        setErrorMsg("");
      } else {
        setIsAvailable(false);
        setErrorMsg(response.message || "Domain is already taken");
      }
    } catch (error) {
      setErrorMsg(error.message || "Failed to check availability");
      setIsAvailable(false);
    } finally {
      setIsChecking(false);
    }
  }, [domain, rootDomain, subdomains]);

  useEffect(() => {
    if (!domain || domain.length < 3) {
      setIsAvailable(null);
      setErrorMsg("");
      return;
    }

    const timeoutId = setTimeout(() => {
      checkAvailability();
    }, 450);

    return () => clearTimeout(timeoutId);
  }, [domain, rootDomain, checkAvailability]);

  const handleRegister = async () => {
    if (!isAvailable) {
      toast({
        title: "Domain Not Available",
        description: "Choose a different available subdomain before registering.",
        variant: "destructive",
      });
      return;
    }

    if (!acceptedToS) {
      toast({
        title: "Accept Terms to Continue",
        description:
          "Read and accept the Terms of Service and Privacy Policy before registering.",
        variant: "destructive",
      });
      return;
    }

    if (!captchaToken) {
      toast({
        title: captchaError ? "Verification Failed" : "Verification Pending",
        description: captchaError
          ? "Security verification failed to load. Please retry or disable ad/script blockers for this page."
          : "Please complete the security verification below before registering.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const domainLower = domain.toLowerCase().trim();
      await subdomainAPI.create({
        name: domainLower,
        domain: rootDomain,
        captchaToken,
      });

      toast({
        title: "Domain Registered",
        description: `${domainLower}.${rootDomain} is now active with free annual renewals.`,
        variant: "success",
      });

      await refresh();
      navigate("/my-domains");
    } catch (error) {
      if (!import.meta.env.DEV) {
        setCaptchaToken(null);
        turnstileRef.current?.reset();
      }
      toast({
        title: "Registration Failed",
        description:
          error.message ||
          "Unable to register this domain.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const verified = Boolean(user?.githubVerified);
  const nameReady = Boolean(isAvailable && !errorMsg);
  const fqdn = `${domain || "your-project"}.${rootDomain}`;
  const canSubmit =
    nameReady && acceptedToS && canRegisterMore && verified;

  const resetName = () => {
    setIsAvailable(null);
    setErrorMsg("");
    setAcceptedToS(false);
  };

  let status;
  if (domain.length === 0) {
    status = { tone: "idle", text: "3 to 63 characters: lowercase letters, numbers and hyphens." };
  } else if (domain.length < 3) {
    status = { tone: "warn", icon: AlertCircle, text: "Domain name must be at least 3 characters." };
  } else if (isChecking) {
    status = { tone: "idle", icon: Loader2, spin: true, text: `Checking ${fqdn}...` };
  } else if (errorMsg) {
    status = { tone: "error", icon: XCircle, text: errorMsg };
  } else if (isAvailable) {
    status = { tone: "ok", icon: CheckCircle2, text: `${fqdn} is available and ready to delegate.` };
  } else {
    status = { tone: "idle", text: "Keep typing to check availability." };
  }

  return (
    <div className="space-y-6">
      <ConsoleHeader
        eyebrow="New allocation"
        title="Claim a subdomain"
        description="Pick a name, choose a namespace, and it's live on Stackryze nameservers in seconds. Free, renewed every year."
      />

      <Panel className="overflow-visible">
        <PanelHeader
          title="Subdomain name"
          description="Search for your project name and pick a root namespace"
          icon={Globe}
          action={
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {domainsRegistered}/{domainLimit} on .{rootDomain}
            </span>
          }
        />

        <div className="p-4">
          <div
            className={cn(
              "flex items-center gap-2 rounded-lg border bg-background/60 p-1 pl-3 transition-colors focus-within:border-signal/60",
              status.tone === "error" ? "border-destructive/50" : status.tone === "ok" ? "border-signal/40" : "border-border"
            )}
          >
            <Globe className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
            <input
              id="register-domain-input"
              type="text"
              aria-label="Subdomain name"
              value={domain}
              onChange={(e) => {
                const next = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
                if (next === domain) return;
                resetName();
                setDomain(next);
              }}
              placeholder="your-project"
              spellCheck={false}
              autoComplete="off"
              className="h-9 min-w-0 flex-1 bg-transparent font-mono text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none"
            />
            <SmoothDropdown
              label="Choose root namespace"
              placement="bottom-right"
              closedWidth="auto"
              closedHeight={36}
              openWidth={240}
              triggerClassName="gap-1.5 rounded-[inherit] bg-secondary px-3 font-mono text-[13px] text-foreground hover:bg-accent"
              trigger={
                <>
                  .{rootDomain}
                  <ChevronsUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </>
              }
              items={[
                { id: "h", heading: "Root namespace" },
                ...NAMESPACES.map((ns) => {
                  const { used, limit, full } = getUsage(ns.tld, ns.limitField);
                  return {
                    id: ns.tld,
                    label: `.${ns.tld}`,
                    mono: true,
                    icon: Globe,
                    active: ns.tld === rootDomain,
                    hint: full ? "No slots left" : `${limit - used} left`,
                    onSelect: () => {
                      if (ns.tld !== rootDomain) resetName();
                      setRootDomain(ns.tld);
                    },
                  };
                }),
              ]}
            />
          </div>

          <p
            aria-live="polite"
            className={cn(
              "mt-2.5 flex min-h-5 items-center gap-1.5 text-xs",
              status.tone === "ok" && "text-signal",
              status.tone === "error" && "text-destructive",
              status.tone === "warn" && "text-amber-500",
              status.tone === "idle" && "text-muted-foreground"
            )}
          >
            {status.icon && <status.icon className={cn("size-3.5 shrink-0", status.spin && "animate-spin")} aria-hidden="true" />}
            <span className="min-w-0 truncate">{status.text}</span>
          </p>

          {!canRegisterMore && (
            <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-destructive/25 bg-destructive/[0.07] px-3.5 py-3">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" strokeWidth={1.75} aria-hidden="true" />
              <div className="space-y-0.5 text-xs">
                <p className="font-semibold text-destructive">Registration limit reached</p>
                <p className="text-muted-foreground">
                  Limit of {domainLimit} .{rootDomain} domain{domainLimit === 1 ? "" : "s"} reached.{" "}
                  <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="text-foreground underline">
                    Open a support ticket
                  </a>{" "}
                  to request an increase.
                </p>
              </div>
            </div>
          )}

          {nameReady && canRegisterMore && (
            <div className="mt-4 space-y-3 border-t border-border pt-4">
              <p className="text-[13px] text-muted-foreground">
                Claiming username of <span className="font-mono text-foreground">{domain}</span>
              </p>

              {verified ? (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 px-3 py-2.5">
                  <label htmlFor="tos" className="cursor-pointer text-xs leading-relaxed text-muted-foreground">
                    I agree to the{" "}
                    <a href="/terms" target="_blank" rel="noreferrer" className="text-foreground underline underline-offset-4">
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a href="/privacy" target="_blank" rel="noreferrer" className="text-foreground underline underline-offset-4">
                      Privacy Policy
                    </a>
                    .
                  </label>
                  <Switch id="tos" checked={acceptedToS} onCheckedChange={(checked) => setAcceptedToS(Boolean(checked))} />
                </div>
              ) : (
                <div className="space-y-2.5 rounded-lg border border-amber-500/30 bg-amber-500/[0.07] px-3 py-2.5">
                  <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <Shield className="mt-px size-3.5 shrink-0 text-amber-500" aria-hidden="true" />
                    Star the Stackryze repository and verify your GitHub account to claim subdomains.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href="https://github.com/stackryze/FreeDomains"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({ variant: "secondary", size: "sm" })}
                    >
                      <Star className="size-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                      Star repo
                    </a>
                    <a
                      href={`${API_BASE}/github/kyc/start?domain=${encodeURIComponent(domain)}&root=${encodeURIComponent(rootDomain)}`}
                      className={buttonVariants({ variant: "default", size: "sm" })}
                    >
                      <Github className="size-3.5" aria-hidden="true" />
                      Verify GitHub
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {!import.meta.env.DEV && nameReady && verified && (
          <div className="flex flex-col items-center gap-2 border-t border-border px-4 py-3">
            <Turnstile
              ref={turnstileRef}
              siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY || "1x00000000000000000000AA"}
              onSuccess={(token) => {
                setCaptchaError(false);
                setCaptchaToken(token);
              }}
              onExpire={() => {
                setCaptchaToken(null);
                turnstileRef.current?.reset();
              }}
              onError={() => {
                setCaptchaToken(null);
                setCaptchaError(true);
              }}
              options={{ theme: "auto" }}
            />
            {captchaError && (
              <div className="flex items-center gap-2 text-xs text-destructive">
                <span>Security verification failed.</span>
                <button
                  type="button"
                  onClick={() => {
                    setCaptchaError(false);
                    turnstileRef.current?.reset();
                  }}
                  className="underline font-medium text-foreground hover:text-signal"
                >
                  Retry
                </button>
              </div>
            )}
          </div>
        )}

        {canSubmit && (
          <div className="flex items-center justify-between gap-3 border-t border-border bg-secondary/20 px-4 py-3">
            <p className="text-xs text-muted-foreground">All set. Ready to claim.</p>
            <button type="button" onClick={handleRegister} disabled={isSubmitting} className={buttonVariants({ variant: "signal", size: "sm" })}>
              {isSubmitting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  Registering...
                </>
              ) : (
                <>
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  <span className="max-w-[16rem] truncate">Claim {domain}.{rootDomain}</span>
                </>
              )}
            </button>
          </div>
        )}
      </Panel>
    </div>
  );
}
