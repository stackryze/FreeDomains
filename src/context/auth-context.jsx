import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ensureCsrfSession } from "../lib/api";

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
// Remembers the last known session so public pages can render the signed-in
// state on first paint instead of flashing "Sign in" while /auth/me loads.
const HINT_KEY = "sr_auth";

const readHint = () => {
  try {
    return localStorage.getItem(HINT_KEY) === "1";
  } catch {
    return false;
  }
};

const writeHint = (authed) => {
  try {
    if (authed) localStorage.setItem(HINT_KEY, "1");
    else localStorage.removeItem(HINT_KEY);
  } catch {
    // Storage unavailable (private mode); the hint is only cosmetic.
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hinted] = useState(readHint);

  const checkAuth = useCallback(async () => {
    try {
      // Finish the CSRF/session bootstrap first so this credentialed GET cannot
      // mint a second anonymous session while the verify page is posting.
      await ensureCsrfSession();
      const res = await fetch(`${API_URL}/auth/me`, {
        credentials: "include",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      if (data.authenticated) {
        setUser(data.user);
        writeHint(true);
      } else {
        setUser(null);
        writeHint(false);
      }
    } catch (error) {
      console.error("Auth check failed", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();

    // Pages restored from the back/forward cache (e.g. pressing Back after
    // signing in on Stackryze Auth) keep their old state, so re-check the
    // session on restore and whenever the tab becomes visible again.
    const onPageShow = (e) => {
      if (e.persisted) checkAuth();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") checkAuth();
    };
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [checkAuth]);

  const login = (provider) => {
    window.location.href = `${API_URL}/auth/${provider}`;
  };

  const logout = () => {
    setUser(null);
    writeHint(false);
    window.location.href = `${API_URL}/auth/sso/logout`;
  };

  const isAuthed = Boolean(user) || (loading && hinted);

  return (
    <AuthContext.Provider value={{ user, loading, isAuthed, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
