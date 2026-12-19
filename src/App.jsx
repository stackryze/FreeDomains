import { useLayoutEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { LifeBuoy } from 'lucide-react';
import { Toaster } from "./components/ui/toaster";
import { Toaster as SonnerToaster } from "./components/ui/sonner";
import { AuthProvider, useAuth } from './context/auth-context';
import { Landing } from './pages/Landing';
import { Terms } from './pages/legal/Terms';
import { Privacy } from './pages/legal/Privacy';
import { AUP } from './pages/legal/AUP';
import { Abuse } from './pages/legal/Abuse';
import { About } from './pages/About';


import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyEmail from './pages/VerifyEmail';
import CompleteProfile from './pages/CompleteProfile';
import ChangeEmail from './pages/ChangeEmail';
import NotFound from './pages/NotFound';
import DashboardLayout from './layouts/DashboardLayout';
import Overview from './pages/dashboard/Overview';
import MyDomains from './pages/dashboard/Domains';
import DNSRecords from './pages/dashboard/DNS';
import Register from './pages/dashboard/Register';
import Settings from './pages/dashboard/Settings';
import { Donate } from './pages/Donate';
import { Whois } from './pages/Whois';
import DomainDetail from './pages/dashboard/DomainDetail';
import Help from './pages/dashboard/Help';
import History from './pages/dashboard/History';
import VerifyGitHub from './pages/dashboard/VerifyGitHub';

// Placeholder pages
const Docs = () => (
  <div className="p-10 min-h-screen bg-transparent pt-32 text-foreground">
    <h1 className="text-4xl font-semibold tracking-tight">Docs (Coming Soon)</h1>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = window.location.pathname;
  const search = window.location.search; // Preserve query params

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-transparent font-medium text-lg text-muted-foreground">
      Loading...
    </div>
  );
  if (!user) return <Navigate to={`/login${search}`} replace />; // Preserve ?error=... params

  // FORCE REDIRECT: Users with noreply emails MUST change their email
  // BUT: Allow them to complete migration steps first (/set-password, /complete-profile)
  // This ensures backend migration flow isn't disrupted
  const isNoreplyEmail = user?.email?.includes('noreply.github.com');
  const allowedPagesForNoreply = ['/change-email', '/complete-profile'];
  if (isNoreplyEmail && !allowedPagesForNoreply.includes(location)) {
    return <Navigate to={`/change-email?email=${encodeURIComponent(user.email)}&required=true`} replace />;
  }

  // SPECIAL: Allow access to /change-email for noreply users regardless of other checks
  // This is critical for the noreply email fix - users need to change their email first
  if (location === '/change-email') {
    return children ? children : <Outlet />;
  }

  // Identity (email/password) is managed centrally by Stackryze Auth — no in-app password/profile gate.
  return children ? children : <Outlet />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="relative min-h-screen flex flex-col bg-background text-foreground">
          {/* Stackryze Continuous Atmospheric Background across all pages */}
          <div aria-hidden className="bg-aurora pointer-events-none fixed inset-x-0 top-0 -z-10 min-h-full h-full" />
          <div aria-hidden className="page-tint pointer-events-none fixed inset-x-0 top-0 -z-10 min-h-full h-full" />

          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/about" element={<About />} />

            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/verify-2fa" element={<Navigate to="/login" replace />} />
            <Route path="/forgot-password" element={<Navigate to="/login" replace />} />
            <Route path="/reset-password" element={<Navigate to="/login" replace />} />
            <Route path="/complete-profile" element={<CompleteProfile />} />
            <Route path="/whois" element={<Whois />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/set-password" element={<Navigate to="/dashboard" replace />} />
              <Route path="/change-email" element={<ChangeEmail />} />
            </Route>

            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<Overview />} />
              <Route path="/overview" element={<Overview />} />
              <Route path="/my-domains" element={<MyDomains />} />
              <Route path="/domains/:id" element={<DomainDetail />} />
              <Route path="/dns" element={<DNSRecords />} />
              <Route path="/register" element={<Register />} />
              <Route path="/history" element={<History />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/profile" element={<Settings />} />
              <Route path="/help" element={<Help />} />
              <Route path="/dashboard/verify-github" element={<VerifyGitHub />} />
            </Route>

            {/* Public Donate Page */}
            <Route path="/donate" element={<Donate />} />

            {/* Legal Pages */}
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/aup" element={<AUP />} />
            <Route path="/abuse" element={<Abuse />} />

            {/* Catch-all for 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <SupportPill />
          <Toaster />
          <SonnerToaster />
        </div>
      </Router>
    </AuthProvider>
  );
}

// New pages open at the top. Section links ("/#features") and back/forward keep their own position.
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();
  useLayoutEffect(() => {
    if (hash || navType === "POP") return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, navType]);
  return null;
};

const DASHBOARD_PATHS = ["/dashboard", "/overview", "/my-domains", "/domains/", "/dns", "/register", "/history", "/settings", "/profile", "/help"];

const SupportPill = () => {
  const { pathname } = useLocation();
  if (DASHBOARD_PATHS.some((p) => pathname === p || (p.endsWith("/") && pathname.startsWith(p)))) return null;

  return (
    <a
      href="https://auth.stackryze.com/en/account/support"
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-6 right-6 z-50 hidden items-center gap-2.5 rounded-lg border border-white/[0.12] bg-[#0f0f11]/90 py-2 pl-2 pr-3.5 text-[13px] font-medium text-[#ececec] shadow-[0_18px_44px_-16px_rgb(10_6_24/0.85)] backdrop-blur-md transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-[#a78bfa]/60 active:scale-[0.97] md:flex"
    >
      <span className="flex items-center justify-center rounded-md bg-[#a78bfa]/[0.12] p-1.5 text-[#a78bfa]">
        <LifeBuoy className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span>Need support?</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
};

export default App;
