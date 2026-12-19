import React, { useState, useEffect } from 'react';
import {
  Check,
  X,
  Zap,
  Shield,
  Coins,
  Sparkles,
  HelpCircle,
  ArrowRight,
  Info
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

interface PricingViewProps {
  openAuthModal: () => void;
  navigateTo: (view: string) => void;
}

export const PricingView: React.FC<PricingViewProps> = ({ openAuthModal, navigateTo }) => {
  const { user, guestId, entitlements, refreshAccount, refreshGuestUsage } = useAuth();
  const [showcaseMode, setShowcaseMode] = useState<boolean>(true);
  const [activatingPlanId, setActivatingPlanId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    fetch('/api/v1/billing/plans', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.showcaseMode === 'boolean') {
          setShowcaseMode(data.showcaseMode);
        }
      })
      .catch(() => {
        setShowcaseMode(true);
      });
  }, []);

  const handlePlanAction = async (planId: string) => {
    if (planId === 'free') {
      if (!user) {
        openAuthModal();
      } else {
        setFeedback({ type: 'success', message: 'You are currently enjoying the Community Free tier.' });
      }
      return;
    }

    if (showcaseMode) {
      setActivatingPlanId(planId);
      setFeedback(null);
      try {
        const res = await fetch('/api/v1/billing/checkout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(guestId ? { 'X-Guest-Id': guestId } : {}),
          },
          body: JSON.stringify({ planId, guestId }),
          credentials: 'include',
        });

        const data = await res.json();
        if (res.ok) {
          setFeedback({
            type: 'success',
            message: data.message || `Activated plan successfully under Free Showcase Demo Mode (₹0).`,
          });
          await refreshAccount();
          await refreshGuestUsage();
        } else {
          setFeedback({
            type: 'error',
            message: data.detail || data.title || 'Could not activate plan.',
          });
        }
      } catch (err: any) {
        setFeedback({
          type: 'error',
          message: err.message || 'Network error during plan activation.',
        });
      } finally {
        setActivatingPlanId(null);
      }
    } else {
      if (!user) {
        openAuthModal();
      } else {
        navigateTo('billing');
      }
    }
  };

  const plans = [
    {
      id: 'free',
      name: 'Community Free',
      price: showcaseMode ? '₹0' : '$0',
      period: 'forever',
      description: 'Essential threat screening for everyday web browsing and consumer protection.',
      credits: '10 scans allowance',
      badge: 'Getting Started',
      popular: false,
      features: [
        'Strictly 1 Website Target per Scan (Server-Enforced)',
        '10 Free Scans Initial Allowance',
        'Phishing & Threat Intelligence Feed Lookup',
        'Redirect & Punycode Homograph Detection',
        'Passive Plaintext HTTP & SSL Checks',
        'Standard Chromium Browser Extension MV3',
        'JSON, CSV & HTML Single-Scan Exports',
        'Email-Only Authentication',
      ],
      notIncluded: [
        'Bulk or Multi-Target Scanning (Locked to 1 Website)',
        'Dark Patterns & Artificial Urgency Detection',
        'Malvertising & Fake Download Button Detection',
        'Bait-and-Switch Checkout Mismatch Engine',
        'Continuous Automated Domain Monitoring',
        'Multi-Sheet XLSX Security Workbooks',
        'Programmatic REST API Key Access',
      ],
      cta: 'Start Free',
      variant: 'outline' as const,
    },
    {
      id: 'pro_monthly',
      name: 'VERIFEYE Pro',
      price: showcaseMode ? '₹0' : '$19.99',
      period: showcaseMode ? 'per month (Showcase Demo)' : 'per month',
      description: 'The complete enterprise-grade detection suite for security teams, researchers, and active reviewers.',
      credits: '1,000 credits/mo',
      badge: 'Most Popular',
      popular: true,
      features: [
        'Multi-Target & Pipeline Scanning Supported',
        'All 6 Modular Security & Deception Detectors',
        'Deceptive Countdown Timers & Dark Pattern Engine',
        'Malvertising & Fake Download Button Scanner',
        'Bait-and-Switch Redirection & Price Traps',
        'Continuous Watchlist Monitoring (10 Domains)',
        'Full Multi-Sheet Microsoft Excel (XLSX) Workbooks',
        'Priority Threat Intelligence Syncing',
        'Fast-Track Email & Community Support',
      ],
      notIncluded: [],
      cta: showcaseMode ? 'Activate Pro Demo (₹0)' : 'Upgrade to Pro',
      variant: 'primary' as const,
    },
  ];

  const creditPacks = [
    {
      id: 'pack_100',
      name: '100 Credits',
      price: showcaseMode ? '₹0' : '$9.99',
      costPerCredit: showcaseMode ? '₹0.00 / scan' : '$0.10 / scan',
      scans: '~33 Deep Scans'
    },
    {
      id: 'pack_1000',
      name: '1,000 Credits',
      price: showcaseMode ? '₹0' : '$49.99',
      costPerCredit: showcaseMode ? '₹0.00 / scan' : '$0.05 / scan',
      scans: '~333 Deep Scans',
      popular: true
    },
    {
      id: 'pack_10000',
      name: 'Enterprise Volume Pack (10k)',
      price: showcaseMode ? '₹0' : '$299.99',
      costPerCredit: showcaseMode ? '₹0.00 / scan' : '$0.03 / scan',
      scans: '~3,333 Deep Scans'
    },
  ];

  const faqs = [
    {
      q: 'How does the Free-tier single website restriction work?',
      a: 'To guarantee fair resource distribution and prevent bulk automated scraping abuse, Free-tier scans strictly accept only one website target at a time. Multi-target lists, newlines, commas, or bulk target arrays are validated and rejected server-side before scan execution begins.',
    },
    {
      q: 'How are scan credits calculated?',
      a: 'On paid and enterprise plans, scans cost 1 credit per executed detector module. Basic scans run 3 detectors (3 credits), while a full deep security scan with all modular engines costs 6 credits. Credits are reserved atomically and refunded automatically if an internal check fails.',
    },
    {
      q: 'What is Showcase Demo Pricing mode?',
      a: 'During this project showcase demonstration, all public plans, monthly/annual tiers, and on-demand credit packs are configured at ₹0. You can test complete enterprise features without entering payment details or initiating real transactions.',
    },
    {
      q: 'Do credit top-up packages expire?',
      a: 'No. On-demand credit packages (100, 1,000, and 10,000 Enterprise Volume Pack) have no expiration date and remain on your ledger balance until consumed.',
    },
    {
      q: 'Can I use the Chrome extension on the Free tier?',
      a: 'Yes. The Chromium Manifest V3 extension is free to install and includes the Phishing, Redirect, and Technical security engines with your initial welcome credit balance.',
    },
  ];

  return (
    <div className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Showcase Demo Banner */}
      {showcaseMode && (
        <div className="mb-10 p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(223,255,114,0.28)] text-[#E8EAE5] flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg shadow-black/40">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[rgba(223,255,114,0.10)] text-[#DFFF72]">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#E8EAE5] flex items-center gap-2">
                <span>Free Showcase Pricing Active</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#DFFF72] text-[#080909] font-semibold">
                  ₹0 INR
                </span>
              </h4>
              <p className="text-xs text-[#A5AAA4] mt-0.5">
                All public plans, subscriptions, and credit packs are available at ₹0 for evaluation. No payment required.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigateTo('billing')}
            className="px-4 py-2 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] text-xs font-semibold shrink-0 transition-colors"
          >
            Go to Billing & Credits
          </button>
        </div>
      )}

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <Badge variant="lime" className="mb-3">
          Transparent, Fair Pricing
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#E8EAE5] mb-4">
          Predictable Plans & Credit Packs for Every Scale
        </h1>
        <p className="text-base text-[#A5AAA4] leading-relaxed">
          Start free with strictly one-website threat screening, or activate Pro and Enterprise Volume Packs for multi-target scanning, dark patterns, and automated monitoring.
        </p>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`max-w-2xl mx-auto mb-8 p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-semibold shadow-lg transition-all ${
            feedback.type === 'success'
              ? 'bg-[#111211] border border-[rgba(110,231,183,0.3)] text-[#6EE7B7]'
              : 'bg-[#111211] border border-[rgba(248,113,113,0.3)] text-[#F87171]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'success' ? (
              <Check className="w-4 h-4 text-[#6EE7B7] shrink-0" />
            ) : (
              <X className="w-4 h-4 text-[#F87171] shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors p-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Free Plan Single-Website Notice */}
      <div className="max-w-2xl mx-auto mb-12 p-3.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] flex items-center gap-2.5 text-xs text-[#A5AAA4]">
        <Info className="w-4 h-4 text-[#DFFF72] shrink-0" />
        <span>
          <strong className="text-[#E8EAE5]">Free-tier Target Policy:</strong> Exactly 1 website per scan. Multi-target lists and bulk inputs are rejected server-side to preserve platform reliability.
        </span>
      </div>

      {/* Plans Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-20">
        {plans.map((p) => {
          const isCurrentPlan =
            (p.id === 'pro_monthly' && Boolean(entitlements?.planId?.includes('pro'))) ||
            (p.id === 'free' && (!entitlements || entitlements.planId === 'free'));

          return (
            <div
              key={p.id}
              className={`rounded-2xl p-8 flex flex-col justify-between transition-all ${
                p.popular
                  ? 'bg-[#1B1D1B] border-2 border-[rgba(223,255,114,0.4)] shadow-xl relative'
                  : 'bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs relative'
              }`}
            >
              {isCurrentPlan ? (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[rgba(110,231,183,0.2)] text-[#6EE7B7] border border-[rgba(110,231,183,0.4)] text-[11px] font-semibold tracking-wider uppercase shadow-sm">
                  Active Plan
                </span>
              ) : p.popular ? (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#DFFF72] text-[#080909] text-[11px] font-semibold tracking-wider uppercase shadow-sm">
                  {p.badge}
                </span>
              ) : null}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-bold text-[#E8EAE5]">{p.name}</h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#111211] text-[#A5AAA4] border border-[rgba(232,234,229,0.06)]">
                    {p.credits}
                  </span>
                </div>
                <p className="text-xs text-[#A5AAA4] mb-6 leading-relaxed">
                  {p.description}
                </p>

                <div className="flex items-baseline gap-1.5 mb-6">
                  <span className="text-4xl font-bold text-[#E8EAE5] tabular-nums">{p.price}</span>
                  <span className="text-xs text-[#A5AAA4] font-medium">{p.period}</span>
                </div>

                <div className="space-y-3 mb-8 border-t border-[rgba(232,234,229,0.06)] pt-6">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#777D77]">
                    Included Capabilities:
                  </p>
                  {p.features.map((f, fi) => (
                    <div key={fi} className="flex items-start gap-2.5 text-xs text-[#A5AAA4]">
                      <Check className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" />
                      <span className={fi === 0 ? 'font-semibold text-[#E8EAE5]' : ''}>{f}</span>
                    </div>
                  ))}
                  {p.notIncluded.map((nf, nfi) => (
                    <div key={nfi} className="flex items-start gap-2.5 text-xs text-[#777D77]">
                      <X className="w-4 h-4 text-[#777D77] shrink-0 mt-0.5" />
                      <span>{nf}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                variant={isCurrentPlan ? 'outline' : p.variant}
                size="lg"
                className="w-full"
                disabled={isCurrentPlan || activatingPlanId === p.id}
                onClick={() => handlePlanAction(p.id)}
              >
                {activatingPlanId === p.id
                  ? 'Activating Demo...'
                  : isCurrentPlan
                  ? 'Active Plan'
                  : p.cta}
              </Button>
            </div>
          );
        })}
      </div>

      {/* On-Demand Credit Top-Up Packs */}
      <div className="mb-20 max-w-4xl mx-auto p-8 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <Coins className="w-5 h-5 text-[#DFFF72]" />
          <h3 className="text-lg font-bold text-[#E8EAE5]">
            On-Demand Credit Packages & Enterprise Volume Packs
          </h3>
        </div>
        <p className="text-xs text-[#A5AAA4] mb-6">
          Need extra capacity without a recurring subscription? On-demand credit packages have no expiration date and remain on your ledger balance.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {creditPacks.map((pack) => (
            <div
              key={pack.id}
              className="p-5 rounded-xl border border-[rgba(232,234,229,0.06)] bg-[#111211] text-center hover:border-[rgba(223,255,114,0.28)] transition-colors"
            >
              <h4 className="font-bold text-sm text-[#E8EAE5] mb-1">{pack.name}</h4>
              <p className="text-2xl font-bold text-[#DFFF72] mb-1 tabular-nums">{pack.price}</p>
              <p className="text-[11px] text-[#A5AAA4] mb-1 font-mono">{pack.costPerCredit}</p>
              <p className="text-[11px] text-[#6EE7B7] font-semibold mb-4">{pack.scans}</p>
              <Button
                size="sm"
                variant="outline"
                className="w-full text-xs"
                disabled={activatingPlanId === pack.id}
                onClick={() => handlePlanAction(pack.id)}
              >
                {activatingPlanId === pack.id
                  ? 'Claiming...'
                  : showcaseMode
                  ? 'Claim Pack (₹0)'
                  : 'Purchase Pack'}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="max-w-3xl mx-auto mb-16">
        <h3 className="text-2xl font-bold text-[#E8EAE5] text-center mb-8">
          Frequently Asked Questions
        </h3>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="p-5 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-2xs"
            >
              <h4 className="text-sm font-bold text-[#E8EAE5] mb-2 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#DFFF72] shrink-0" />
                {faq.q}
              </h4>
              <p className="text-xs text-[#A5AAA4] leading-relaxed pl-6">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
