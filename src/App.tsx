import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { ExtensionDownloadModal } from './components/ExtensionDownloadModal';

// Public Views
import { LandingView } from './views/LandingView';
import { PublicFeaturesView } from './views/PublicFeaturesView';
import { HowItWorksView } from './views/HowItWorksView';
import { PricingView } from './views/PricingView';
import { DocsApiView } from './views/DocsApiView';
import { AboutContactView } from './views/AboutContactView';

// Dashboard Views
import { OverviewView } from './views/OverviewView';
import { NewScanView } from './views/NewScanView';
import { ScanExplorerView } from './views/ScanExplorerView';
import { ScanDetailView } from './views/ScanDetailView';
import { RiskAnalyticsView } from './views/RiskAnalyticsView';
import { MonitoringView } from './views/MonitoringView';
import { BillingView } from './views/BillingView';
import { ApiKeysView } from './views/ApiKeysView';
import { SettingsView } from './views/SettingsView';

// Isolated Administrative Control Center (Lazy Loaded)
const AdminPortal = React.lazy(() => import('./admin/AdminPortal'));
import { AdminLoginView } from './admin/AdminLoginView';

import { Link2, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { ScanRecord, ScanProfile, User } from '@verifeye/shared-contracts';
import { VerifeyeArtefactLoader } from './components/ui/VerifeyeArtefactLoader';

const ADMIN_PORTAL_PATH = import.meta.env.VITE_ADMIN_PORTAL_PATH || '/ops-governance-ctrl-x994b';

export const App: React.FC = () => {
  const { user, loading, refreshAccount, creditBalance, entitlements, guestId, refreshGuestUsage } = useAuth();
  const [currentView, setCurrentView] = useState<string>('home');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showExtensionModal, setShowExtensionModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [activeScan, setActiveScan] = useState<ScanRecord | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [scanTransition, setScanTransition] = useState<{
    active: boolean;
    state: 'loading' | 'threat' | 'verified';
    primaryText?: string;
    secondaryText?: string;
    pendingScan?: ScanRecord;
  } | null>(null);

  // Dedicated Administrator Session State
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [adminAuthChecking, setAdminAuthChecking] = useState<boolean>(false);

  // Controlled 3000ms Landing Page Initial Loading Screen State
  // Runs strictly ONCE when the user first opens/reloads the website
  const [initialLandingLoadActive, setInitialLandingLoadActive] = useState(true);
  const [initialLoaderExiting, setInitialLoaderExiting] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const hasCompletedInitialLoadRef = useRef(false);
  const pageMountTimeRef = useRef(Date.now());

  // 1. Clock timer: Guarantee the loader displays for exactly 3000ms (3 seconds) from site open
  // Runs once on mount; does NOT restart on React rerenders or auth/profile state changes
  useEffect(() => {
    if (hasCompletedInitialLoadRef.current) return;

    const elapsed = Date.now() - pageMountTimeRef.current;
    const remaining = Math.max(0, 3000 - elapsed);

    const minTimer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, remaining);

    return () => clearTimeout(minTimer);
  }, []);

  // 2. Lifecycle coordination: At 3000ms, if initialization (loading) is ready, smoothly transition away.
  // If initialization is still pending at 3000ms, wait until loading completes, or until 7000ms failsafe.
  useEffect(() => {
    if (hasCompletedInitialLoadRef.current) return;

    let exitTimeout: ReturnType<typeof setTimeout> | null = null;

    // Failsafe timer: ensures loader never permanently covers page if initialization hangs indefinitely
    const failsafeTimer = setTimeout(() => {
      if (!hasCompletedInitialLoadRef.current) {
        startSmoothExit();
      }
    }, 7000);

    // When 3000ms has elapsed AND genuine initialization has finished:
    if (minTimeElapsed && !loading) {
      startSmoothExit();
    }

    function startSmoothExit() {
      if (hasCompletedInitialLoadRef.current) return;
      setInitialLoaderExiting(true);
      exitTimeout = setTimeout(() => {
        hasCompletedInitialLoadRef.current = true;
        setInitialLandingLoadActive(false);
        setInitialLoaderExiting(false);
      }, 340); // 340ms allows the 320ms CSS cubic-bezier opacity & scale dissolve to finish smoothly
    }

    return () => {
      clearTimeout(failsafeTimer);
      if (exitTimeout) clearTimeout(exitTimeout);
    };
  }, [minTimeElapsed, loading]);

  // Account Linking state for browser extension
  const [pendingLinkToken, setPendingLinkToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace(/^#/, '');
      const queryPart = hash.includes('?') ? hash.split('?')[1] : '';
      const hashParams = new URLSearchParams(queryPart);
      const searchParams = new URLSearchParams(window.location.search);
      return hashParams.get('code') || hashParams.get('token') || searchParams.get('code') || searchParams.get('token') || sessionStorage.getItem('vf_pending_link_token');
    }
    return null;
  });
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkSuccess, setLinkSuccess] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [authorizingLink, setAuthorizingLink] = useState(false);

  // Ordinary user dashboard views (Excludes admin portal to ensure complete UI isolation)
  const dashboardViews = [
    'overview',
    'new_scan',
    'scans',
    'scan_detail',
    'analytics',
    'monitoring',
    'billing',
    'api_keys',
    'settings',
  ];

  const isDashboard = dashboardViews.includes(currentView) && !!user;

  // Handle URL hash/path routing
  useEffect(() => {
    const handleUrlRoute = () => {
      const path = window.location.pathname;
      const hash = window.location.hash.replace(/^#/, '');
      const cleanAdminPath = ADMIN_PORTAL_PATH.replace(/^\//, '');

      if (path === ADMIN_PORTAL_PATH || hash === cleanAdminPath) {
        setCurrentView('admin');
        return;
      }

      // Check for extension account linking route: #link-account?code=... or #link-account?token=...
      if (hash.startsWith('link-account') || hash.startsWith('link_account')) {
        const queryPart = hash.includes('?') ? hash.split('?')[1] : '';
        const hashParams = new URLSearchParams(queryPart);
        const searchParams = new URLSearchParams(window.location.search);
        const token = hashParams.get('code') || hashParams.get('token') || searchParams.get('code') || searchParams.get('token');
        if (token) {
          setPendingLinkToken(token);
          sessionStorage.setItem('vf_pending_link_token', token);
          if (!user) {
            setAuthModalMode('login');
            setIsAuthModalOpen(true);
          } else {
            setLinkModalOpen(true);
          }
        }
        return;
      }

      if (hash) {
        const validViews = [
          'home',
          'features',
          'how_it_works',
          'pricing',
          'docs',
          'about',
          'contact',
          'overview',
          'new_scan',
          'scans',
          'analytics',
          'monitoring',
          'billing',
          'api_keys',
          'settings',
        ];
        if (validViews.includes(hash)) {
          if (dashboardViews.includes(hash) && !user) {
            setCurrentView('home');
            setAuthModalMode('login');
            setIsAuthModalOpen(true);
          } else {
            setCurrentView(hash);
          }
        }
      }
    };

    handleUrlRoute();
    window.addEventListener('popstate', handleUrlRoute);
    window.addEventListener('hashchange', handleUrlRoute);
    return () => {
      window.removeEventListener('popstate', handleUrlRoute);
      window.removeEventListener('hashchange', handleUrlRoute);
    };
  }, [user]);

  // Navigate on login state changes
  useEffect(() => {
    if (user && (currentView === 'home' || currentView === 'landing')) {
      setCurrentView('overview');
    }
  }, [user]);

  // Open extension linking modal once user is authenticated
  useEffect(() => {
    if (user && pendingLinkToken && !linkSuccess) {
      setLinkModalOpen(true);
    }
  }, [user, pendingLinkToken, linkSuccess]);

  const handleAuthorizeExtension = async () => {
    const tokenToAuthorize = pendingLinkToken || (typeof window !== 'undefined' ? sessionStorage.getItem('vf_pending_link_token') : null);
    if (!tokenToAuthorize) return;
    setAuthorizingLink(true);
    setLinkError(null);

    try {
      const res = await fetch('/api/v1/auth/extension/authorize-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ linkToken: tokenToAuthorize, linkCode: tokenToAuthorize }),
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.title || 'Authorization failed');
      }

      setLinkSuccess(true);
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('vf_pending_link_token');
      }
      refreshAccount();
    } catch (err: any) {
      setLinkError(err.message);
    } finally {
      setAuthorizingLink(false);
    }
  };

  const navigateTo = (view: string) => {
    // Aliases
    const target = view === 'landing' ? 'home' : view;

    if (target === 'extension') {
      setShowExtensionModal(true);
      return;
    }

    if (target === 'admin') {
      window.history.pushState(null, '', ADMIN_PORTAL_PATH);
      setCurrentView('admin');
      return;
    }

    if (dashboardViews.includes(target) && !user) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }

    if (currentView === 'admin') {
      window.history.pushState(null, '', '/');
    }

    window.location.hash = target === 'home' ? '' : target;
    setCurrentView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleSelectScan = async (scanId: string) => {
    try {
      const headers: Record<string, string> = {};
      if (!user && guestId) {
        headers['X-Guest-Id'] = guestId;
      }
      const res = await fetch(`/api/v1/scans/${scanId}`, {
        headers,
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        setActiveScan(data);
        navigateTo('scan_detail');
      }
    } catch {
      // ignore
    }
  };

  const handleInitiateScan = async (url: string, profile: ScanProfile = 'light') => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Client-Type': 'web',
    };

    if (!user && guestId) {
      headers['X-Guest-Id'] = guestId;
    }

    const bodyPayload: any = {
      url,
      scanProfile: profile,
      initiatedBy: 'web',
    };
    if (!user && guestId) {
      bodyPayload.guestId = guestId;
    }

    // Set scan transition overlay to loading state
    setScanTransition({
      active: true,
      state: 'loading',
      primaryText: 'Investigating the Unknown',
      secondaryText: 'Analyzing available security signals',
    });

    try {
      const res = await fetch('/api/v1/scans', {
        method: 'POST',
        headers,
        body: JSON.stringify(bodyPayload),
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) {
        setScanTransition(null);
        if (data.code === 'ERR_GUEST_LIMIT_REACHED') {
          setAuthModalMode('register');
          setIsAuthModalOpen(true);
        }
        throw new Error(data.detail || data.title || 'Scan failed');
      }

      // Authoritative evaluation of completed backend verdict
      const isThreat =
        data.status === 'completed' &&
        (
          data.riskLabel === 'Malicious' ||
          data.riskLabel === 'High Risk' ||
          data.riskLabel === 'Critical' ||
          data.riskLabel === 'High' ||
          data.overallRiskScore >= 70 ||
          (data.threatIntelligence && data.threatIntelligence.some((t: any) => t.status === 'malicious_match'))
        );

      const isClean =
        data.status === 'completed' &&
        (data.riskLabel === 'Clean' || data.riskLabel === 'No Known Threat Detected') &&
        data.overallRiskScore < 20;

      if (isThreat) {
        setScanTransition({
          active: true,
          state: 'threat',
          primaryText: `${String(data.riskLabel).toUpperCase()} THREAT DETECTED`,
          secondaryText: `Authoritative security analysis identified ${data.riskLabel} risks (${data.overallRiskScore}/100)`,
          pendingScan: data,
        });
      } else if (isClean) {
        setScanTransition({
          active: true,
          state: 'verified',
          primaryText: 'Analysis Complete',
          secondaryText: `No known threat signatures detected (${data.riskLabel})`,
          pendingScan: data,
        });
      } else {
        // Inconclusive, neutral, or non-threat scan: reveal scan detail directly
        setScanTransition(null);
        setActiveScan(data);
        navigateTo('scan_detail');
        refreshAccount();
        if (!user && refreshGuestUsage) {
          refreshGuestUsage();
        }
      }
    } catch (err) {
      setScanTransition(null);
      throw err;
    }
  };

  const handleScanTransitionComplete = () => {
    if (scanTransition?.pendingScan) {
      const data = scanTransition.pendingScan;
      setScanTransition(null);
      setActiveScan(data);
      navigateTo('scan_detail');
      refreshAccount();
      if (!user && refreshGuestUsage) {
        refreshGuestUsage();
      }
    } else {
      setScanTransition(null);
    }
  };

  // Check active admin session when accessing admin portal path
  useEffect(() => {
    if (currentView === 'admin' && !adminUser) {
      setAdminAuthChecking(true);
      fetch('/api/v1/admin/me', { credentials: 'include' })
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error('Unauthenticated');
        })
        .then((data) => {
          if (data.user && data.user.role === 'admin') {
            setAdminUser(data.user);
          }
        })
        .catch(() => {
          setAdminUser(null);
        })
        .finally(() => {
          setAdminAuthChecking(false);
        });
    }
  }, [currentView, adminUser]);

  // Dedicated, Completely Isolated Admin Portal View
  if (currentView === 'admin') {
    if (adminAuthChecking) {
      return (
        <VerifeyeArtefactLoader
          fullPage
          state="loading"
          size="compact"
          primaryText="SEC-OPS Perimeter Check"
          secondaryText="Verifying perimeter authorization signatures"
        />
      );
    }

    if (adminUser && adminUser.role === 'admin') {
      return (
        <React.Suspense
          fallback={
            <VerifeyeArtefactLoader
              fullPage
              state="loading"
              size="compact"
              primaryText="Initializing Console"
              secondaryText="Loading Sec-Ops governance modules"
            />
          }
        >
          <AdminPortal
            adminUser={adminUser}
            onExit={() => {
              setAdminUser(null);
              navigateTo('home');
            }}
            onSessionRevoked={() => {
              setAdminUser(null);
            }}
          />
        </React.Suspense>
      );
    }

    // Separate Admin Portal Login — Accessible strictly through the separately configured, discreet admin route
    return (
      <AdminLoginView
        onLoginSuccess={(authedAdmin) => {
          setAdminUser(authedAdmin);
        }}
        onCancel={() => navigateTo('home')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#080909] text-[#E8EAE5] transition-colors duration-200">
      {/* Full-Viewport Initial Webpage Loading Screen with Smooth Exit (Exactly 3000ms Controlled Duration on First Visit) */}
      {(initialLandingLoadActive || (loading && (currentView === 'home' || currentView === 'landing')) || initialLoaderExiting) && !hasCompletedInitialLoadRef.current && (
        <VerifeyeArtefactLoader
          fullPage
          isExiting={initialLoaderExiting}
          state="loading"
          size="standard"
          primaryText="Investigating the Unknown"
          secondaryText="Analyzing available security signals"
        />
      )}

      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        setCurrentView={navigateTo}
        openAuthModal={handleOpenAuth}
        openExtensionModal={() => setShowExtensionModal(true)}
        isDashboard={isDashboard}
        onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
      />

      <div className="flex-1 flex flex-col">
        {/* If user is viewing dashboard, show Sidebar */}
        {isDashboard && (
          <Sidebar
            currentView={currentView}
            navigateTo={navigateTo}
            isOpen={mobileSidebarOpen}
            onClose={() => setMobileSidebarOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <main className={`flex-1 ${isDashboard ? 'lg:pl-64' : 'pt-20 sm:pt-24'}`}>
          <div key={currentView} className="animate-fade-in">
            {/* Public Views */}
            {(currentView === 'home' || currentView === 'landing') && (
              <LandingView
                onStartScan={(url) => handleInitiateScan(url, user ? 'standard' : 'light')}
                openAuthModal={() => handleOpenAuth('register')}
                navigateTo={navigateTo}
              />
            )}

            {currentView === 'features' && (
              <PublicFeaturesView
                navigateTo={navigateTo}
                openAuthModal={() => handleOpenAuth('register')}
                onStartScan={(url) => handleInitiateScan(url, user ? 'standard' : 'light')}
              />
            )}
            {currentView === 'how_it_works' && (
              <HowItWorksView
                navigateTo={navigateTo}
                openAuthModal={() => handleOpenAuth('register')}
              />
            )}
            {currentView === 'pricing' && <PricingView navigateTo={navigateTo} openAuthModal={handleOpenAuth} />}
            {currentView === 'docs' && <DocsApiView />}
            {(currentView === 'about' || currentView === 'contact') && (
              <AboutContactView initialTab={currentView === 'contact' ? 'contact' : 'about'} />
            )}

            {/* User Dashboard Views */}
            {currentView === 'overview' && (
              <OverviewView
                onSelectScan={handleSelectScan}
                onInitiateScan={handleInitiateScan}
                navigateTo={navigateTo}
              />
            )}

            {currentView === 'new_scan' && (
              <NewScanView
                onScanSubmitted={async (url, profile) => {
                  await handleInitiateScan(url, profile);
                }}
                navigateToBilling={() => navigateTo('billing')}
              />
            )}

            {currentView === 'scans' && (
              <ScanExplorerView onSelectScan={handleSelectScan} />
            )}

            {currentView === 'scan_detail' && activeScan && (
              <ScanDetailView
                scan={activeScan}
                onBack={() => navigateTo('scans')}
                navigateToBilling={() => navigateTo('billing')}
              />
            )}

            {currentView === 'analytics' && (
              <RiskAnalyticsView onSelectScan={handleSelectScan} />
            )}

            {currentView === 'monitoring' && (
              <MonitoringView
                navigateToBilling={() => navigateTo('billing')}
                onSelectScan={handleSelectScan}
              />
            )}

            {currentView === 'billing' && <BillingView />}
            {currentView === 'api_keys' && <ApiKeysView navigateTo={navigateTo} />}
            {currentView === 'settings' && <SettingsView navigateTo={navigateTo} />}
          </div>
        </main>
      </div>

      {/* Comprehensive SaaS Footer (Shown on public pages or full-width overview) */}
      {!isDashboard && <Footer navigateTo={navigateTo} />}

      {/* Auth Modal for Login / Registration */}
      <AuthModal
        isOpen={isAuthModalOpen}
        initialMode={authModalMode}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Extension Download & Installation Modal */}
      <ExtensionDownloadModal
        isOpen={showExtensionModal}
        onClose={() => setShowExtensionModal(false)}
      />

      {/* Extension Account Linking Authorization Modal */}
      {linkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="glass-panel bg-[#111211] border border-[rgba(232,234,229,0.14)] rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl text-[#E8EAE5]">
            {linkSuccess ? (
              <div className="text-center space-y-3 py-2">
                <div className="w-12 h-12 rounded-full bg-[#6EE7B7]/15 text-[#6EE7B7] border border-[#6EE7B7]/30 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#E8EAE5]">
                  Extension Successfully Linked!
                </h3>
                <p className="text-xs text-[#A5AAA4] leading-normal">
                  Your Black Swan browser extension has been paired with <strong>{user?.email}</strong>. It now has access to your <strong>{entitlements?.planName || 'Pro'}</strong> plan entitlements.
                </p>
                <button
                  onClick={() => {
                    setLinkModalOpen(false);
                    setPendingLinkToken(null);
                    setLinkSuccess(false);
                    window.location.hash = 'overview';
                  }}
                  className="w-full py-2.5 px-4 bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-extrabold text-xs rounded-xl shadow-sm transition-colors"
                >
                  Return to Dashboard
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#DFFF72]">
                  <Link2 className="w-6 h-6" />
                  <h3 className="text-lg font-bold text-[#E8EAE5]">
                    Authorize Browser Extension
                  </h3>
                </div>

                <p className="text-xs text-[#A5AAA4] leading-normal">
                  The Black Swan browser extension is requesting permission to link with your account.
                </p>

                {linkError && (
                  <div className="p-2.5 rounded-xl bg-[rgba(248,113,113,0.10)] border border-[rgba(248,113,113,0.25)] text-xs text-[#F87171] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{linkError}</span>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.08)] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#A5AAA4]">Account:</span>
                    <span className="font-bold text-[#E8EAE5]">{user?.email}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A5AAA4]">Active Tier:</span>
                    <span className="font-semibold text-[#DFFF72] capitalize">{entitlements?.planName || 'Pro'} Plan</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A5AAA4]">Credits:</span>
                    <span className="font-semibold text-[#FACC15]">{creditBalance ?? 0}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLinkModalOpen(false);
                      setPendingLinkToken(null);
                    }}
                    className="flex-1 py-2 px-3 rounded-xl border border-[rgba(232,234,229,0.15)] text-xs font-semibold text-[#A5AAA4] hover:bg-[#1B1D1B] hover:text-[#E8EAE5]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={authorizingLink}
                    onClick={handleAuthorizeExtension}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] text-xs font-black shadow-sm disabled:opacity-50 transition-colors"
                  >
                    {authorizingLink ? 'Authorizing...' : 'Authorize Link'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Scan Investigation & Threat Detection Signature Full-Page Transition */}
      {scanTransition && scanTransition.active && (
        <VerifeyeArtefactLoader
          fullPage
          state={scanTransition.state}
          size="standard"
          primaryText={scanTransition.primaryText}
          secondaryText={scanTransition.secondaryText}
          onComplete={handleScanTransitionComplete}
          autoCompleteDelay={1800}
        />
      )}
    </div>
  );
};
