import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check, Loader2, X } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { API_URL, NAMESPACES } from "./data";

function validate(name) {
  if (name.length < 3) return "Use at least 3 characters.";
  if (name.length > 63) return "Keep it under 63 characters.";
  if (!/^[a-z0-9-]+$/.test(name)) return "Only lowercase letters, numbers, and hyphens.";
  if (name.startsWith("-") || name.endsWith("-")) return "It can't start or end with a hyphen.";
  return "";
}

export default function DomainSearch() {
  const navigate = useNavigate();
  const { isAuthed } = useAuth();
  const [name, setName] = useState("");
  const [tld, setTld] = useState(NAMESPACES[0].tld);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null); // { ok: boolean, message: string }

  const reset = () => setResult(null);

  const check = async () => {
    const value = name.trim();
    if (!value) return;
    const problem = validate(value);
    if (problem) {
      setResult({ ok: false, message: problem });
      return;
    }
    setChecking(true);
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/subdomains/check/${value}?domain=${tld}`);
      if (res.status === 429) {
        setResult({ ok: false, message: "Too many searches. Wait a minute and try again." });
        return;
      }
      const data = await res.json();
      setResult(data.available ? { ok: true, message: "" } : { ok: false, message: data.message || "That name is already taken." });
    } catch {
      setResult({ ok: false, message: "Couldn't reach the registry. Try again in a moment." });
    } finally {
      setChecking(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (result?.ok) navigate(isAuthed ? "/register" : "/login");
    else check();
  };

  const state = result ? (result.ok ? "available" : "taken") : "idle";
  const tooShort = name.length > 0 && name.length < 3;

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-xl">
      <label htmlFor="lp-domain" className="mb-2.5 block text-[13px] font-medium text-paper/80">
        Find your name
      </label>

      <div data-state={state} className="lp-search lp-soft-lg flex h-14 items-stretch border border-line-strong bg-ink-2/80 backdrop-blur-md">
        <div className="flex min-w-0 flex-1 items-center pl-4 font-mono text-[15px] sm:text-base">
          <input
            id="lp-domain"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="yourname"
            value={name}
            aria-describedby="lp-domain-status"
            aria-invalid={state === "taken" || undefined}
            onChange={(e) => {
              setName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
              reset();
            }}
            className="w-0 min-w-[4ch] flex-1 bg-transparent text-paper outline-none placeholder:text-paper/30"
            style={{ maxWidth: `${Math.max(name.length, 8) + 0.5}ch` }}
          />
          <span className="truncate text-dim">.{tld}</span>
        </div>
        <button
          id="check-availability-btn"
          type="submit"
          disabled={checking || tooShort}
          className="lp-spring-btn lp-soft group m-1.5 inline-flex shrink-0 items-center gap-2 bg-iris px-4 font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-ink hover:bg-iris-bright disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
        >
          {checking ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              <span className="hidden sm:inline">Checking</span>
            </>
          ) : result?.ok ? (
            <>
              <span>Claim it</span>
              <ArrowRight aria-hidden="true" className="lp-spring-icon h-4 w-4 group-hover:translate-x-0.5" />
            </>
          ) : (
            <>
              <span>Search</span>
              <ArrowRight aria-hidden="true" className="lp-spring-icon h-4 w-4 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </div>

      <fieldset className="mt-3">
        <legend className="sr-only">Namespace</legend>
        <div className="flex flex-wrap gap-1.5">
          {NAMESPACES.map((n) => {
            const active = n.tld === tld;
            return (
              <label
                key={n.tld}
                className={`lp-soft cursor-pointer border px-2.5 py-1.5 font-mono text-[12px] transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-iris ${
                  active
                    ? "border-iris/60 bg-iris/[0.12] text-iris"
                    : "border-line bg-ink/40 text-dim hover:border-line-strong hover:text-paper"
                }`}
              >
                <input
                  type="radio"
                  name="lp-tld"
                  value={n.tld}
                  checked={active}
                  onChange={() => {
                    setTld(n.tld);
                    reset();
                  }}
                  className="sr-only"
                />
                .{n.tld}
              </label>
            );
          })}
        </div>
      </fieldset>

      <p id="lp-domain-status" aria-live="polite" className="mt-4 min-h-5 text-[13px]">
        {tooShort && !result && <span className="text-dim">Keep typing. Names need at least 3 characters.</span>}
        {result?.ok && (
          <span className="inline-flex items-center gap-1.5 text-iris">
            <Check aria-hidden="true" className="h-4 w-4" />
            <span>
              <span className="font-mono font-medium text-paper">{name}.{tld}</span> is free. Sign in to claim it.
            </span>
          </span>
        )}
        {result && !result.ok && (
          <span className="inline-flex items-center gap-1.5 text-red-300">
            <X aria-hidden="true" className="h-4 w-4" />
            {result.message}
          </span>
        )}
      </p>
    </form>
  );
}
