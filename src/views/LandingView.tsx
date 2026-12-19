import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  AlertTriangle,
  Flame,
  ArrowRight,
  Layers,
  Sparkles,
  Zap,
  Lock,
  Download,
  Eye,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Cpu,
  Globe,
  Activity,
  Shield,
  Coins,
  Radio,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { AnimatedHeroVisual } from '../components/motion/AnimatedHeroVisual';
import { SkiperSecurityShowcase } from '../components/SkiperSecurityShowcase';
import { ExtensionDownloadModal } from '../components/ExtensionDownloadModal';

interface LandingViewProps {
  onStartScan: (url: string) => void;
  openAuthModal: () => void;
  navigateTo: (view: string) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onStartScan, openAuthModal, navigateTo }) => {
  const { user, guestUsage } = useAuth();
  const [targetInput, setTargetInput] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showExtensionModal, setShowExtensionModal] = useState(false);
  const [allowanceInfo, setAllowanceInfo] = useState<{
    isAuthenticated: boolean;
    planId: string;
    isFreeTier: boolean;
    scansLimit: number;
    scansUsed: number;
    scansRemaining: number;
    singleTargetEnforced: boolean;
  } | null>(null);

  React.useEffect(() => {
    fetch('/api/v1/scans/allowance', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => setAllowanceInfo(data))
      .catch(() => {});
  }, [user]);

  const sampleTargets = [
    { label: 'Phishing Target', url: 'https://suspicious-bank-login.xyz/portal' },
    { label: 'Dark Pattern Urgency', url: 'https://deals-urgency.com/checkout' },
    { label: 'Deceptive Malvertising', url: 'https://free-files-host.net/' },
    { label: 'Bait-and-Switch Trap', url: 'https://hidden-subscription-billing.com/paywall' },
  ];

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetInput.trim()) return;
    onStartScan(targetInput.trim());
  };

  const faqs = [
    {
      q: 'How does VERIFEYE calculate website risk scores?',
      a: 'VERIFEYE scores websites on an evidence-based 0 to 100 severity scale. 0-14 is Clean / No Known Threat, 15-39 is Low Risk, 40-69 is Medium Risk, 70-89 is High Risk, and 90-100 is Critical Danger. The score aggregates independent evidence across threat intelligence feeds, deceptive dark pattern DOM heuristics, punycode spoofing, and passive technical checks.',
    },
    {
      q: 'Does VERIFEYE conduct invasive penetration testing or port scans?',
      a: 'No. VERIFEYE adheres strictly to non-invasive passive heuristics and public security intelligence. We do not inject malicious payloads, fuzz ports, or tamper with website databases. Scans observe rendered page content, HTTP response headers, and domain reputation.',
    },
    {
      q: 'Which browsers does the VERIFEYE Extension support and how does it work?',
      a: 'The VERIFEYE extension is built on the modern Chromium Manifest V3 standard and is 100% compatible with Google Chrome, Microsoft Edge, Brave Browser, Opera, Opera GX, Vivaldi, and Arc. It works by having a lightweight content script inspect visible DOM elements (such as fake urgency timers, hidden checkboxes, and confirm-shaming banners) while a background service worker queries domain reputation against real-time threat intelligence feeds without slowing down your browsing.',
    },
    {
      q: 'How does the browser extension connect to my account?',
      a: 'The extension uses secure cryptographic account linking without entering passwords inside the extension popup. Simply click "Connect to VERIFEYE" in the extension, approve the session on the website, and your plan and credit balance sync automatically.',
    },
    {
      q: 'What is the difference between Free and Pro plans?',
      a: 'The Free tier grants 10 monthly credits for phishing checks and technical security analysis. VERIFEYE Pro ($19.99/mo, showcase ₹0) provides 1,000 monthly credits, all six diagnostic engines (including dark patterns, bait-and-switch, and malvertising), continuous monitoring watchlists, and four export formats (JSON, CSV, HTML, XLSX).',
    },
    {
      q: 'Are scan credits non-expiring?',
      a: 'On-demand credit packs (100, 1,000, 10,000 credits) never expire. Monthly subscription credits renew at the start of each billing cycle.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#080909] text-[#E8EAE5] space-y-24">
      {/* Hero Section with Refined Cyber Grid & Neon Accents */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24">
        {/* Ambient Top Glow Orbs */}
        <div className="ambient-lime-orb absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] blur-3xl pointer-events-none -z-10" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center relative z-10">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-[#DFFF72] text-xs font-semibold tracking-wide mb-6 shadow-sm shadow-[#DFFF72]/10">
            <Sparkles className="w-3.5 h-3.5 text-[#DFFF72] animate-pulse" />
            <span>Commercial Web Transparency & Threat Intelligence Platform</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-[#E8EAE5] tracking-tight leading-[1.1] mb-6">
            Expose deceptive patterns, <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-[#DFFF72] via-[#ebff99] to-white bg-clip-text text-transparent">
              phishing & bait-and-switch traps.
            </span>
          </h1>

          <p className="max-w-3xl mx-auto text-base sm:text-lg text-[#A5AAA4] mb-10 leading-relaxed font-normal">
            VERIFEYE delivers evidence-based web risk scoring. We decompose real-time phishing threat feeds, deceptive countdown timers, confirm-shaming, and bait-and-switch redirects into actionable, explainable intelligence.
          </p>

          {/* Quick Scanner Input Card */}
          <div className="max-w-2xl mx-auto mb-8">
            <form
              onSubmit={handleScanSubmit}
              className="glass-panel p-2 sm:p-2.5 rounded-2xl bg-[#1B1D1B]/90 border border-[rgba(232,234,229,0.14)] shadow-2xl shadow-black/80 flex flex-col sm:flex-row gap-2 items-center"
            >
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-[#A5AAA4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  placeholder="Enter target URL (e.g. https://deals-urgency.com/checkout)..."
                  className="w-full h-11 pl-10 pr-4 bg-transparent text-xs sm:text-sm text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden font-normal"
                />
              </div>
              <Button type="submit" variant="neon" size="md" className="h-11 w-full sm:w-auto px-5 shadow-md shadow-[#DFFF72]/20">
                <span>Diagnose Target</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>

            {/* Test Sample Quick Buttons */}
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-[#A5AAA4] font-semibold">Test Targets:</span>
              {sampleTargets.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setTargetInput(s.url);
                    onStartScan(s.url);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] hover:text-[#DFFF72] hover:border-[#DFFF72]/40 hover:bg-[#252725] transition-all"
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Direct Extension Download Hero Action */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowExtensionModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B1D1B] border border-[#DFFF72]/40 text-[#DFFF72] hover:bg-[#DFFF72]/15 hover:border-[#DFFF72] shadow-sm shadow-[#DFFF72]/10 transition-all text-xs font-semibold group cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#DFFF72] group-hover:translate-y-0.5 transition-transform" />
                <span>Download Browser Extension (.ZIP)</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#DFFF72]/20 text-[#DFFF72] font-mono">
                  Chrome • Edge • Brave
                </span>
              </button>
            </div>

            {/* Allowance & Target Restriction Indicator */}
            <div className="mt-4 flex flex-col items-center gap-1.5">
              {allowanceInfo?.isFreeTier ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] shadow-xs">
                  <span className={`w-2 h-2 rounded-full ${allowanceInfo.scansRemaining > 0 ? 'bg-[#6EE7B7] animate-pulse' : 'bg-red-500'}`} />
                  <span>
                    {user ? 'Free Plan Allowance: ' : 'Guest Allowance: '}
                    <strong className="text-[#E8EAE5]">{allowanceInfo.scansRemaining}</strong> of {allowanceInfo.scansLimit} free scans remaining
                  </span>
                  {allowanceInfo.scansRemaining <= 0 && !user && (
                    <button onClick={openAuthModal} className="text-[#DFFF72] font-bold underline ml-1">
                      Sign up to continue
                    </button>
                  )}
                  {allowanceInfo.scansRemaining <= 0 && user && (
                    <button onClick={() => navigateTo('billing')} className="text-[#DFFF72] font-bold underline ml-1">
                      Upgrade Plan
                    </button>
                  )}
                </div>
              ) : allowanceInfo ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B1D1B] border border-[#DFFF72]/30 text-xs text-[#DFFF72] shadow-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#DFFF72]" />
                  <span>
                    Active Plan: <strong className="text-white uppercase">{allowanceInfo.planId}</strong> — Multi-target scan pipeline enabled
                  </span>
                </div>
              ) : guestUsage ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] shadow-xs">
                  <span className={`w-2 h-2 rounded-full ${(guestUsage.scansRemaining ?? 10) > 0 ? 'bg-[#6EE7B7] animate-pulse' : 'bg-red-500'}`} />
                  <span>
                    Guest Allowance: <strong className="text-[#E8EAE5]">{guestUsage.scansRemaining ?? 10}</strong> of {guestUsage.scansLimit ?? 10} free scans remaining
                  </span>
                </div>
              ) : null}

              <span className="text-[11px] text-[#777D77] font-medium">
                {allowanceInfo?.isFreeTier !== false
                  ? 'Strictly 1 website per scan. Multi-target / bulk lists rejected server-side.'
                  : 'Enterprise & Pro: Multi-target scans and continuous surveillance available.'}
              </span>
            </div>
          </div>

          {/* Trust Guarantees */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-[#A5AAA4]">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" />
              <span>Google Safe Browsing & OTX Feeds</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" />
              <span>Dark Patterns & Artificial Timers</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" />
              <span>100% Non-Invasive Passive Heuristics</span>
            </div>
          </div>
        </div>

        {/* 3D Animated Cyber Telemetry Hero Visual */}
        <AnimatedHeroVisual onScanTarget={(url) => {
          setTargetInput(url);
          onStartScan(url);
        }} />
      </section>

      {/* Skiper 80-Inspired Interactive Projects & Diagnostic Showcase */}
      <SkiperSecurityShowcase onSelectTarget={(url) => {
        setTargetInput(url);
        onStartScan(url);
      }} />

      {/* Deep-Dive Explainable Evidence Card */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="glass-panel p-6 sm:p-10 rounded-3xl bg-[#111211]/80 border border-[rgba(232,234,229,0.12)]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Left explanation */}
            <div className="space-y-4 max-w-xl text-left">
              <Badge variant="critical">Deceptive Pattern Detected</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#E8EAE5] tracking-tight">
                Real-Time Explanations, Not Just Arbitrary Numbers
              </h2>
              <p className="text-xs sm:text-sm text-[#A5AAA4] leading-relaxed">
                Every detected threat presents precise DOM evidence, confidence scores, and remediation guidance. When our engine identifies an artificial countdown timer looping at 00:00 or a prechecked $4.99 add-on, we highlight the exact CSS selector and deceptive intent.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <Button size="sm" variant="neon" onClick={() => navigateTo('how_it_works')}>
                  Learn How Engine Works
                </Button>
                <Button variant="outline" size="sm" onClick={() => navigateTo('features')}>
                  View 6 Detectors
                </Button>
              </div>
            </div>

            {/* Right Forensic Evidence Preview Card */}
            <div className="w-full max-w-md p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-[rgba(232,234,229,0.08)] pb-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#777D77]">Target Domain</span>
                  <p className="text-xs font-mono font-semibold text-[#E8EAE5]">deals-urgency.com</p>
                </div>
                <Badge variant="high">Risk Score: 78 / 100</Badge>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-900/50 flex items-start gap-2">
                  <Flame className="w-4 h-4 text-[#FB923C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#FB923C]">Artificial Countdown Timer</p>
                    <p className="text-[11px] text-[#A5AAA4]">
                      Timer resets to 15:00 on page reload. No actual inventory deadline.
                    </p>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-[#252725] border border-[rgba(232,234,229,0.08)] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#FACC15]">Preselected Optional Add-On</p>
                    <p className="text-[11px] text-[#A5AAA4]">
                      Cart pre-selects $8.99 recurring warranty without explicit user opt-in.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] text-[#A5AAA4] font-medium border-t border-[rgba(232,234,229,0.08)]">
                <span>Engine: Heuristics v2.4</span>
                <span className="font-mono text-[#DFFF72] tabular-nums">Confidence: 94%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Browser Extension Feature Showcase */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl bg-[#111211]/90 border border-[rgba(232,234,229,0.12)] relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B1D1B] text-[#DFFF72] text-xs font-semibold border border-[#DFFF72]/30">
                <Globe className="w-4 h-4 text-[#DFFF72]" />
                <span>Chromium Manifest V3 Extension</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#E8EAE5] tracking-tight">
                Scan Active Webpages with One Click
              </h2>
              <p className="text-xs sm:text-sm text-[#A5AAA4] leading-relaxed">
                The VERIFEYE Chrome Extension brings enterprise risk scoring directly into your browser workflow. Inspect live DOM elements, evaluate countdown authenticity, and verify links before submitting personal credentials.
              </p>
              <ul className="space-y-2.5 text-xs text-[#A5AAA4]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" />
                  <span>Compatible with Google Chrome, Microsoft Edge, Brave, Opera, Arc & Vivaldi</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" />
                  <span>Website-based authentication with zero extension password entry</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" />
                  <span>Real-time Risk Score Card (0–100) with category breakdowns</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" />
                  <span>Instant Pro entitlements synchronization and credit display</span>
                </li>
              </ul>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Button
                  variant="neon"
                  size="md"
                  onClick={() => setShowExtensionModal(true)}
                  className="font-bold shadow-md shadow-[#DFFF72]/20"
                >
                  <Download className="w-4 h-4 mr-2" />
                  <span>Download Extension (.ZIP)</span>
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setShowExtensionModal(true)}
                  className="text-xs font-semibold border-[rgba(232,234,229,0.15)] text-[#E8EAE5] hover:border-[#DFFF72]/50"
                >
                  View Step-by-Step Instructions
                </Button>
              </div>
            </div>

            {/* Extension Mock Illustration */}
            <div className="flex justify-center">
              <div className="w-80 rounded-2xl bg-[#080909] border border-[rgba(232,234,229,0.14)] p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-[rgba(232,234,229,0.08)] pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-[#DFFF72] flex items-center justify-center text-[#080909]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-bold text-xs text-[#E8EAE5]">VERIFEYE</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#6EE7B7]/15 text-[#6EE7B7] border border-[#6EE7B7]/30 font-semibold tabular-nums">
                    Clean • 8 / 100
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.08)] space-y-1">
                  <p className="text-[10px] text-[#A5AAA4] font-mono truncate">https://verified-portal.com</p>
                  <p className="text-xs font-semibold text-[#E8EAE5]">Active Tab Diagnostic Complete</p>
                </div>

                <div className="space-y-1.5 text-[11px] text-[#A5AAA4]">
                  <div className="flex justify-between py-1 border-b border-[rgba(232,234,229,0.06)]">
                    <span className="text-[#777D77]">Phishing Heuristic</span>
                    <span className="text-[#6EE7B7] font-semibold">Clean</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[rgba(232,234,229,0.06)]">
                    <span className="text-[#777D77]">Dark Pattern Engine</span>
                    <span className="text-[#6EE7B7] font-semibold">No Traps</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#777D77]">Passive Transport</span>
                    <span className="text-[#6EE7B7] font-semibold">HTTPS Enforced</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigateTo(user ? 'overview' : 'pricing')}
                  className="w-full py-2 bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] rounded-lg text-xs font-bold transition-colors shadow-sm"
                >
                  View Full Forensic Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing & Credit Packs */}
      <section id="pricing" className="py-16 scroll-mt-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-[#E8EAE5] tracking-tight">
              Transparent, Entitlement-Enforced Pricing
            </h2>
            <p className="text-xs sm:text-sm text-[#A5AAA4] mt-2">
              All plans connect seamlessly with the browser extension. Select monthly recurring or non-expiring credit packs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Free */}
            <div className="glass-panel p-8 rounded-3xl bg-[#111211] border border-[rgba(232,234,229,0.10)] flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#A5AAA4]">Free Tier</span>
                <h3 className="text-2xl font-bold text-[#E8EAE5] mt-1">Community Free</h3>
                <div className="mt-4 mb-6">
                  <span className="text-4xl font-bold text-[#E8EAE5] tabular-nums">₹0</span>
                  <span className="text-xs text-[#777D77] ml-1">/ month</span>
                </div>
                <ul className="space-y-3 text-xs text-[#A5AAA4]">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> 10 Free credits monthly</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> Google Safe Browsing & threat feeds</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> Redirect & homograph checks</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> Passive technical security checks</li>
                  <li className="flex items-center gap-2 text-[#777D77]"><XCircle className="w-4 h-4 text-[#777D77]" /> Dark patterns & bait-and-switch</li>
                  <li className="flex items-center gap-2 text-[#777D77]"><XCircle className="w-4 h-4 text-[#777D77]" /> Continuous watchlist monitoring</li>
                </ul>
              </div>
              <Button
                variant="outline"
                className="mt-8 w-full"
                onClick={() => (user ? navigateTo('overview') : openAuthModal())}
              >
                {user ? 'Go to Dashboard' : 'Start Free'}
              </Button>
            </div>

            {/* Pro Monthly */}
            <div className="glass-panel relative p-8 rounded-3xl bg-[#1B1D1B] border-2 border-[#DFFF72] shadow-xl shadow-[#DFFF72]/15 flex flex-col justify-between">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#DFFF72] text-[#080909] text-[10px] font-bold uppercase tracking-wider rounded-full shadow-md">
                Recommended
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#DFFF72]">Full Access</span>
                <h3 className="text-2xl font-bold text-[#E8EAE5] mt-1">VERIFEYE Pro</h3>
                <div className="mt-4 mb-6">
                  <span className="text-4xl font-bold text-[#E8EAE5] tabular-nums">₹0</span>
                  <span className="text-xs text-[#A5AAA4] ml-1">(Showcase Mode)</span>
                </div>
                <ul className="space-y-3 text-xs text-[#E8EAE5]">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> <strong>1,000 Credits</strong> monthly allowance</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> All 6 Detection Engines enabled</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> Dark pattern & bait-and-switch alerts</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> Continuous Watchlists (Hourly/Daily diffs)</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> All 4 Exports (JSON, CSV, HTML, XLSX)</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> Browser extension instant synchronization</li>
                </ul>
              </div>
              <Button
                variant="neon"
                className="mt-8 w-full"
                onClick={() => (user ? navigateTo('billing') : openAuthModal())}
              >
                Upgrade to Pro
              </Button>
            </div>

            {/* Credit Packs */}
            <div className="glass-panel p-8 rounded-3xl bg-[#111211] border border-[rgba(232,234,229,0.10)] flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">On-Demand</span>
                <h3 className="text-2xl font-bold text-[#E8EAE5] mt-1">Credit Packs</h3>
                <div className="mt-4 mb-6">
                  <span className="text-4xl font-bold text-[#E8EAE5] tabular-nums">₹0</span>
                  <span className="text-xs text-[#777D77] ml-1">/ 100 Credits (Demo)</span>
                </div>
                <ul className="space-y-3 text-xs text-[#A5AAA4]">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> 100, 1,000 or 10,000 credit packs</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> No recurring monthly commitment</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> Credits never expire</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /> Unlocks full detector suite for pack runs</li>
                </ul>
              </div>
              <Button
                variant="outline"
                className="mt-8 w-full"
                onClick={() => (user ? navigateTo('billing') : openAuthModal())}
              >
                View Credit Packs
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-28">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#E8EAE5] tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-[#A5AAA4] mt-1">
            Common questions regarding our detection methodologies, billing, and browser extension.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="glass-panel rounded-2xl border border-[rgba(232,234,229,0.10)] bg-[#111211] overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between text-xs sm:text-sm font-semibold text-[#E8EAE5] hover:bg-[#1B1D1B] transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-[#DFFF72] shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#A5AAA4] shrink-0" />}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-[#A5AAA4] leading-relaxed border-t border-[rgba(232,234,229,0.06)]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl bg-[#111211]/90 border border-[#DFFF72]/30 text-center shadow-2xl shadow-black/80 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#E8EAE5] tracking-tight">
            Protect your users and organization from deceptive web practices.
          </h2>
          <p className="text-xs sm:text-sm text-[#A5AAA4] max-w-xl mx-auto">
            Get started with 10 free monthly diagnostic credits. No credit card required.
          </p>
          <div className="pt-2">
            <Button variant="neon" size="lg" onClick={() => (user ? navigateTo('overview') : openAuthModal())}>
              {user ? 'Open Security Dashboard' : 'Create Free Account'}
            </Button>
          </div>
        </div>
      </section>

      {/* Extension Download & Installation Modal */}
      <ExtensionDownloadModal
        isOpen={showExtensionModal}
        onClose={() => setShowExtensionModal(false)}
      />
    </div>
  );
};
