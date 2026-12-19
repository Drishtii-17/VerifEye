import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Coins,
  User,
  LogOut,
  Menu,
  X,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  openAuthModal: (mode?: 'login' | 'register') => void;
  openExtensionModal?: () => void;
  onToggleSidebar?: () => void;
  isDashboard?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  openAuthModal,
  openExtensionModal,
  onToggleSidebar,
  isDashboard = false,
}) => {
  const { user, creditBalance, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Scroll detection to subtly adjust glass density
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Public Navigation Information Architecture
  const publicNavItems = [
    { id: 'features', label: 'Product' },
    { id: 'how_it_works', label: 'How It Works' },
    { id: 'docs', label: 'Security' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'faq', label: 'FAQ' },
  ];

  // Cursor-Following Pill Highlight State
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const updateIndicatorTo = (itemId: string) => {
    const el = itemRefs.current[itemId];
    const nav = navRef.current;
    if (el && nav) {
      const navRect = nav.getBoundingClientRect();
      const itemRect = el.getBoundingClientRect();
      setIndicator({
        left: itemRect.left - navRect.left,
        width: itemRect.width,
        opacity: 1,
      });
    }
  };

  const handleItemHover = (itemId: string) => {
    updateIndicatorTo(itemId);
  };

  const handleNavMouseLeave = () => {
    // If current view matches one of the pill items, smoothly return highlight to it; otherwise fade out
    const activeItem = publicNavItems.find((i) => i.id === currentView);
    if (activeItem) {
      updateIndicatorTo(activeItem.id);
    } else {
      setIndicator((prev) => ({ ...prev, opacity: 0 }));
    }
  };

  // Synchronize highlight position on view change and resize
  useEffect(() => {
    const activeItem = publicNavItems.find((i) => i.id === currentView);
    if (activeItem) {
      const t = setTimeout(() => updateIndicatorTo(activeItem.id), 50);
      return () => clearTimeout(t);
    } else {
      setIndicator((prev) => ({ ...prev, opacity: 0 }));
    }
  }, [currentView]);

  useEffect(() => {
    const handleResize = () => {
      const activeItem = publicNavItems.find((i) => i.id === currentView);
      if (activeItem) {
        updateIndicatorTo(activeItem.id);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [currentView]);

  const handleNavClick = (viewId: string) => {
    if (viewId === 'faq') {
      if (currentView !== 'home' && currentView !== 'landing') {
        setCurrentView('home');
        setTimeout(() => {
          const el = document.getElementById('faq');
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      } else {
        const el = document.getElementById('faq');
        el?.scrollIntoView({ behavior: 'smooth' });
      }
      setMobileMenuOpen(false);
      return;
    }

    setCurrentView(viewId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Close mobile dropdown on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dashboard Header View: Preserves full sidebar integration when inside dashboard
  if (isDashboard) {
    return (
      <header className="sticky top-0 z-40 w-full border-b border-[rgba(232,234,229,0.08)] bg-[#111211]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                className="lg:hidden p-2 rounded-xl text-[#A5AAA4] hover:text-[#E8EAE5] hover:bg-[#1B1D1B] transition-colors"
                aria-label="Toggle navigation sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <div
              onClick={() => handleNavClick('overview')}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#DFFF72] text-[#080909] flex items-center justify-center font-black shadow-md shadow-[#DFFF72]/20 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-lg tracking-tight text-[#E8EAE5]">VERIFEYE</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#DFFF72]/15 text-[#DFFF72] border border-[#DFFF72]/30 uppercase tracking-wider">
                    SECURITY
                  </span>
                </div>
                <p className="text-[10px] text-[#A5AAA4] font-medium hidden sm:block">
                  Web Safety & Transparency Platform
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {user && (
              <div
                onClick={() => setCurrentView('billing')}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-xs cursor-pointer hover:border-[#DFFF72]/30 transition-colors"
                title="Click to view billing and purchase credits"
              >
                <Coins className="w-3.5 h-3.5 text-[#DFFF72]" />
                <span className="font-bold tabular-nums text-[#E8EAE5] text-xs">
                  {creditBalance.toLocaleString()}
                </span>
                <span className="text-[10px] text-[#777D77] hidden sm:inline">credits</span>
              </div>
            )}

            <button
              onClick={() => setCurrentView('overview')}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] hover:border-[#DFFF72]/40 text-xs font-medium text-[#E8EAE5] transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[#DFFF72]" />
              <span className="truncate max-w-[130px]">{user?.email}</span>
            </button>
            <button
              onClick={logout}
              title="Sign out"
              className="p-2 text-[#A5AAA4] hover:text-rose-400 rounded-lg hover:bg-[#1B1D1B] transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>
    );
  }

  // Apple-Inspired Floating Pill Navbar for Landing & Public Pages
  return (
    <header className="fixed top-3 sm:top-5 left-0 right-0 z-40 flex justify-center px-3 sm:px-6 pointer-events-none">
      <div
        className={`pointer-events-auto relative w-full max-w-5xl rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-between px-3.5 sm:px-5 py-2 sm:py-2.5 ${
          scrolled
            ? 'bg-[#080909]/85 backdrop-blur-2xl border border-[rgba(232,234,229,0.18)] shadow-2xl shadow-black/80'
            : 'bg-[#111211]/75 backdrop-blur-xl border border-[rgba(232,234,229,0.10)] shadow-xl shadow-black/50'
        }`}
      >
        {/* Left Cluster: Logo & Brand Wordmark */}
        <div
          onClick={() => handleNavClick(user ? 'overview' : 'home')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0 select-none pl-0.5"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleNavClick(user ? 'overview' : 'home')}
          aria-label="VERIFEYE Home"
        >
          <div className="w-8 h-8 rounded-full bg-[#DFFF72] text-[#080909] flex items-center justify-center font-black shadow-sm shadow-[#DFFF72]/25 group-hover:scale-105 group-active:scale-95 transition-transform duration-200">
            <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-base sm:text-lg tracking-tight text-[#E8EAE5] group-hover:text-white transition-colors">
              VERIFEYE
            </span>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#DFFF72]/15 text-[#DFFF72] border border-[#DFFF72]/30 uppercase tracking-wider hidden xs:inline-block">
              SECURITY
            </span>
          </div>
        </div>

        {/* Center Cluster: Desktop Navigation with Cursor-Following Pill Indicator */}
        <nav
          ref={navRef}
          onMouseLeave={handleNavMouseLeave}
          className="relative hidden md:flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-full bg-[#080909]/40 border border-[rgba(232,234,229,0.08)] shadow-inner"
          aria-label="Main Navigation"
        >
          {/* Shared cursor-following highlight indicator */}
          <div
            className="absolute top-1 sm:top-1.5 bottom-1 sm:bottom-1.5 rounded-full pointer-events-none transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
            style={{
              transform: `translate3d(${indicator.left}px, 0, 0)`,
              width: `${indicator.width}px`,
              opacity: indicator.opacity,
              backgroundColor: 'rgba(223, 255, 114, 0.08)',
              border: '1px solid rgba(223, 255, 114, 0.22)',
              boxShadow: '0 0 14px rgba(223, 255, 114, 0.12)',
            }}
            aria-hidden="true"
          />

          {publicNavItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                onClick={() => handleNavClick(item.id)}
                onMouseEnter={() => handleItemHover(item.id)}
                onFocus={() => handleItemHover(item.id)}
                className={`relative z-10 px-4 sm:px-4.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-[13.5px] font-medium tracking-tight transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#DFFF72] ${
                  isActive
                    ? 'text-[#DFFF72] font-semibold'
                    : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Cluster: Actions & Auth */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 pr-0.5">
          {openExtensionModal && (
            <button
              type="button"
              onClick={openExtensionModal}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#DFFF72] bg-[#1B1D1B] border border-[#DFFF72]/30 hover:bg-[#DFFF72]/15 hover:border-[#DFFF72]/60 transition-all shadow-xs cursor-pointer"
              title="Download Browser Extension (.ZIP)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Extension</span>
            </button>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <div
                onClick={() => setCurrentView('billing')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-xs cursor-pointer hover:border-[#DFFF72]/40 transition-colors"
                title="View billing and credits"
              >
                <Coins className="w-3.5 h-3.5 text-[#DFFF72]" />
                <span className="font-bold tabular-nums text-[#E8EAE5]">{creditBalance.toLocaleString()}</span>
              </div>
              <button
                onClick={() => setCurrentView('overview')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] hover:border-[#DFFF72]/40 text-xs font-medium text-[#E8EAE5] transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#DFFF72]" />
                <span className="truncate max-w-[110px]">{user.email}</span>
              </button>
              <button
                onClick={logout}
                title="Sign out"
                className="p-1.5 text-[#A5AAA4] hover:text-rose-400 rounded-full hover:bg-[#1B1D1B] transition-colors"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-[13.5px] font-medium text-[#A5AAA4] hover:text-[#E8EAE5] hover:bg-[#1B1D1B]/80 transition-colors"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="px-4 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-[13.5px] font-bold bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] shadow-sm shadow-[#DFFF72]/20 hover:shadow-[#DFFF72]/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                Get Started
              </button>
            </div>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded-full text-[#A5AAA4] hover:text-[#E8EAE5] hover:bg-[#1B1D1B] transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Panel */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full mt-2.5 left-0 right-0 rounded-3xl bg-[#111211]/95 backdrop-blur-2xl border border-[rgba(232,234,229,0.14)] p-4 shadow-2xl shadow-black/90 space-y-2 animate-fade-in pointer-events-auto">
            {publicNavItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[rgba(223,255,114,0.12)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]'
                      : 'text-[#A5AAA4] hover:text-[#E8EAE5] hover:bg-[#1B1D1B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {openExtensionModal && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openExtensionModal();
                }}
                className="w-full text-left px-4 py-3 rounded-2xl text-sm font-semibold text-[#DFFF72] bg-[#1B1D1B] border border-[#DFFF72]/30 flex items-center justify-between"
              >
                <span>Download Extension (.ZIP)</span>
                <Download className="w-4 h-4" />
              </button>
            )}
            {!user && (
              <div className="pt-3 border-t border-[rgba(232,234,229,0.08)] flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="w-full py-2.5 text-center text-xs font-bold text-[#E8EAE5] bg-[#1B1D1B] rounded-xl hover:bg-[#252725] transition-colors"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('register');
                  }}
                  className="w-full py-2.5 text-center text-xs font-black bg-[#DFFF72] text-[#080909] rounded-xl hover:bg-[#ebff99] transition-colors shadow-sm"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

