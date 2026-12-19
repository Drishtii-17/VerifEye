import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  Sparkles,
  Sliders,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  HelpCircle,
  Info,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { ScanProfile, ClientPageSignals } from '@verifeye/shared-contracts';

interface NewScanViewProps {
  onScanSubmitted: (url: string, profile: ScanProfile, signals?: ClientPageSignals) => Promise<void>;
  navigateToBilling: () => void;
}

export const NewScanView: React.FC<NewScanViewProps> = ({ onScanSubmitted, navigateToBilling }) => {
  const { creditBalance, entitlements } = useAuth();
  const [url, setUrl] = useState('');
  const [profile, setProfile] = useState<ScanProfile>('standard');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Simulated in-page telemetry signals
  const [hasPassword, setHasPassword] = useState(true);
  const [isHttp, setIsHttp] = useState(false);
  const [hasCountdown, setHasCountdown] = useState(false);
  const [hasDeceptiveButton, setHasDeceptiveButton] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setError(null);
    setLoading(true);

    try {
      const signals: ClientPageSignals | undefined = showAdvanced
        ? {
            pageTitle: 'Custom Target Scan',
            hasPasswordInput: hasPassword,
            hasCountdownTimer: hasCountdown,
            externalScriptOrigins: [],
            externalFormActions: [],
            metaRefreshTarget: null,
            precheckedCheckboxesCount: 0,
            suspiciousButtonTexts: hasDeceptiveButton ? ['Download Now Free', 'Claim 90% Discount'] : [],
            visibleAdvertisementsCount: 0,
            originalAnchorHref: null,
          }
        : undefined;

      await onScanSubmitted(url, profile, signals);
    } catch (err: any) {
      setError(err.message || 'Scan initiation failed');
    } finally {
      setLoading(false);
    }
  };

  const sampleTargets = [
    { label: 'Phishing Impersonation Trap', url: 'https://paypa1-security-verification.com/login' },
    { label: 'Plaintext Insecure Login', url: 'http://insecure-portal.local/account/signin' },
    { label: 'Deceptive Countdown E-Commerce', url: 'https://flash-deal-urgency-store.net/checkout' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#E8EAE5] tracking-tight">
          Launch Website Security Scan
        </h1>
        <p className="text-xs sm:text-sm text-[#A5AAA4] mt-1 font-normal">
          Perform a real-time passive security audit, reputation check, and deceptive dark pattern discovery.
        </p>
      </div>

      {/* Free Plan Single-Target Notice */}
      {(!entitlements || entitlements.planId === 'free') && (
        <div className="p-3.5 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] flex items-center gap-3">
          <Info className="w-4 h-4 text-[#DFFF72] shrink-0" />
          <span>
            <strong className="text-[#E8EAE5]">Free Plan Rule:</strong> One scan targets strictly one website. Multi-target lists or bulk submissions are blocked on the Free tier and unlocked on Pro & Enterprise plans.
          </span>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.30)] text-xs text-[#F87171] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#F87171] shrink-0" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={() => setError(null)} className="text-[#F87171] hover:opacity-80 font-bold ml-2">✕</button>
        </div>
      )}

      {/* Low Balance Warning */}
      {creditBalance < 3 && (
        <div className="p-4 rounded-xl bg-[rgba(250,204,21,0.10)] border border-[rgba(250,204,21,0.25)] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-[#FACC15]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Low credit balance (<strong className="tabular-nums">{creditBalance}</strong> credits remaining). Scans require 3–6 credits depending on profile.</span>
          </div>
          <Button size="sm" variant="secondary" onClick={navigateToBilling}>
            Top Up Credits
          </Button>
        </div>
      )}

      {/* Main Scan Form Card */}
      <Card className="p-6 sm:p-7">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] mb-2">
              Target Website URL
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com or http://subdomain.target.org"
                className="w-full h-12 pl-4 pr-32 bg-[#111211] border border-[rgba(232,234,229,0.14)] rounded-xl text-sm font-normal text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72]"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                <Button type="submit" size="sm" loading={loading} disabled={loading || !url.trim()} className="h-9 px-4 font-semibold">
                  <Search className="w-3.5 h-3.5 mr-1" />
                  Analyze
                </Button>
              </div>
            </div>
            <p className="text-[11px] text-[#777D77] mt-1.5 font-normal">
              Enter any publicly accessible HTTP or HTTPS website URL. Anti-SSRF guards protect loopback and private IPs.
            </p>
          </div>

          {/* Quick-fill sample presets */}
          <div>
            <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider block mb-2">
              Try Sample Targets:
            </span>
            <div className="flex flex-wrap gap-2">
              {sampleTargets.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setUrl(s.url)}
                  className="px-2.5 py-1 text-xs rounded-lg border border-[rgba(232,234,229,0.10)] bg-[#111211] text-[#A5AAA4] hover:border-[rgba(223,255,114,0.3)] hover:text-[#DFFF72] transition-colors font-medium"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scan Profile Selection */}
          <div className="pt-4 border-t border-[rgba(232,234,229,0.06)]">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] block mb-3">
              Scan Profile
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div
                onClick={() => setProfile('standard')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  profile === 'standard'
                    ? 'border-[#DFFF72] bg-[rgba(223,255,114,0.08)] ring-1 ring-[#DFFF72]'
                    : 'border-[rgba(232,234,229,0.10)] bg-[#111211] hover:border-[rgba(232,234,229,0.20)]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-semibold text-[#E8EAE5]">Standard</h4>
                  <Badge variant="lime" size="sm" className="tabular-nums">3 Credits</Badge>
                </div>
                <p className="text-[11px] text-[#A5AAA4] leading-relaxed">
                  Phishing intelligence, punycode/redirects, and passive technical HTTP/SSL audits.
                </p>
              </div>

              <div
                onClick={() => setProfile('deep')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  profile === 'deep'
                    ? 'border-[#DFFF72] bg-[rgba(223,255,114,0.08)] ring-1 ring-[#DFFF72]'
                    : 'border-[rgba(232,234,229,0.10)] bg-[#111211] hover:border-[rgba(232,234,229,0.20)]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-semibold text-[#E8EAE5]">Full Deep Audit</h4>
                  <Badge variant="medium" size="sm" className="tabular-nums">6 Credits</Badge>
                </div>
                <p className="text-[11px] text-[#A5AAA4] leading-relaxed">
                  All 6 core modules including dark pattern urgency, deceptive ads, and bait-and-switch.
                </p>
              </div>

              <div
                onClick={() => setProfile('intense')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  profile === 'intense'
                    ? 'border-[#DFFF72] bg-[rgba(223,255,114,0.08)] ring-1 ring-[#DFFF72]'
                    : 'border-[rgba(232,234,229,0.10)] bg-[#111211] hover:border-[rgba(232,234,229,0.20)]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-semibold text-[#E8EAE5]">Intense Suite</h4>
                  <Badge variant="clean" size="sm">Enterprise</Badge>
                </div>
                <p className="text-[11px] text-[#A5AAA4] leading-relaxed">
                  13 detectors + 6 Threat Intel feeds (OTX, CISA KEV, crt.sh, OSV, Safe Browsing).
                </p>
              </div>
            </div>
          </div>

          {/* Advanced Client DOM Signal Simulation Toggle */}
          <div className="pt-4 border-t border-[rgba(232,234,229,0.06)]">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs font-semibold text-[#DFFF72] hover:underline flex items-center gap-1.5"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{showAdvanced ? 'Hide Advanced DOM Telemetry Simulator' : 'Simulate In-Page DOM Telemetry (Testing)'}</span>
            </button>

            {showAdvanced && (
              <div className="mt-4 p-4 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] space-y-3 animate-fade-in text-xs">
                <p className="text-[#A5AAA4] text-[11px]">
                  When using the Chrome Extension, DOM signals are automatically captured. You can simulate in-page telemetry here:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasPassword}
                      onChange={(e) => setHasPassword(e.target.checked)}
                      className="rounded border-[rgba(232,234,229,0.2)] bg-[#1B1D1B] text-[#DFFF72] focus:ring-[#DFFF72]"
                    />
                    <span className="text-[#A5AAA4]">Password Input</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasCountdown}
                      onChange={(e) => setHasCountdown(e.target.checked)}
                      className="rounded border-[rgba(232,234,229,0.2)] bg-[#1B1D1B] text-[#DFFF72] focus:ring-[#DFFF72]"
                    />
                    <span className="text-[#A5AAA4]">Countdown Timer</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasDeceptiveButton}
                      onChange={(e) => setHasDeceptiveButton(e.target.checked)}
                      className="rounded border-[rgba(232,234,229,0.2)] bg-[#1B1D1B] text-[#DFFF72] focus:ring-[#DFFF72]"
                    />
                    <span className="text-[#A5AAA4]">Deceptive Ad CTAs</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isHttp}
                      onChange={(e) => setIsHttp(e.target.checked)}
                      className="rounded border-[rgba(232,234,229,0.2)] bg-[#1B1D1B] text-[#DFFF72] focus:ring-[#DFFF72]"
                    />
                    <span className="text-[#A5AAA4]">Plaintext HTTP</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
};
