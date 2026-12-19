import React, { useState, useEffect } from 'react';
import { Coins, CheckCircle2, CreditCard, ArrowRight, History, ShieldCheck, Zap, Sparkles, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Plan, CreditLedgerEntry } from '@verifeye/shared-contracts';

export const BillingView: React.FC = () => {
  const { user, creditBalance, entitlements, refreshAccount } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [ledger, setLedger] = useState<CreditLedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasingPlan, setPurchasingPlan] = useState<string | null>(null);
  const [activationFeedback, setActivationFeedback] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const promises: Promise<Response>[] = [
        fetch('/api/v1/billing/plans', { credentials: 'include' }),
      ];
      if (user) {
        promises.push(fetch('/api/v1/account/ledger?limit=25', { credentials: 'include' }));
      }
      const results = await Promise.all(promises);
      const plansRes = results[0];
      const ledgerRes = results[1];

      if (plansRes && plansRes.ok) {
        const pData = await plansRes.json();
        setPlans(pData.plans || []);
      }
      if (ledgerRes && ledgerRes.ok) {
        const lData = await ledgerRes.json();
        setLedger(lData.transactions || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCheckout = async (planId: string) => {
    setPurchasingPlan(planId);
    setActivationFeedback(null);
    try {
      const res = await fetch('/api/v1/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
        credentials: 'include',
      });

      if (res.ok) {
        const data = await res.json();
        if (data.showcaseMode) {
          setActivationFeedback(data.message || `Activated plan successfully under Free Showcase Demo Mode (₹0).`);
          await refreshAccount();
          await loadData();
        } else if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        }
      }
    } catch {
      // ignore
    } finally {
      setPurchasingPlan(null);
    }
  };

  const isShowcase = plans.some((p) => p.currency === 'INR' || p.priceCents === 0);

  const formatPrice = (p: Plan) => {
    if (p.priceCents === 0 || p.currency === 'INR') {
      return '₹0';
    }
    return `$${(p.priceCents / 100).toFixed(2)}`;
  };

  const creditPacks = plans.filter((p) => p.billingPeriod === 'one_time');
  const subscriptionPlans = plans.filter((p) => p.billingPeriod !== 'one_time' && p.id !== 'free');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#E8EAE5]">Credits & Subscription Management</h1>
        <p className="text-xs text-[#A5AAA4] mt-1">
          Review your verified plan status, activate on-demand credit packs, and inspect the immutable append-only ledger.
        </p>
      </div>

      {/* Showcase Mode Banner */}
      {isShowcase && (
        <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(223,255,114,0.28)] text-[#E8EAE5] flex items-center gap-3 shadow-lg shadow-black/40">
          <Sparkles className="w-5 h-5 text-[#DFFF72] shrink-0 animate-pulse" />
          <div className="text-xs">
            <strong className="text-[#DFFF72] font-semibold block sm:inline">Showcase Demo Mode Active (₹0 INR): </strong>
            All subscription upgrades and on-demand volume packs are activated at ₹0 without requiring payment credentials or real billing.
          </div>
        </div>
      )}

      {activationFeedback && (
        <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-[#E8EAE5] text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />
            <span className="font-semibold">{activationFeedback}</span>
          </div>
          <button onClick={() => setActivationFeedback(null)} className="text-[#A5AAA4] hover:text-[#E8EAE5]">✕</button>
        </div>
      )}

      {/* Current Plan & Balance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-sm md:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#DFFF72]">Current Plan</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[rgba(110,231,183,0.15)] text-[#6EE7B7] border border-[rgba(110,231,183,0.3)] text-xs font-semibold">
                Active
              </span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-[#E8EAE5]">{entitlements?.planName || 'Community Free'}</h2>
            <p className="text-xs text-[#A5AAA4] mt-2">
              All detectors and exports are server-enforced. Upgrades apply immediately across both the web console and browser extension.
            </p>

            <div className="mt-6 flex flex-wrap gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-[#111211] border border-[rgba(232,234,229,0.06)] text-[#E8EAE5] font-medium">
                {entitlements?.features['detector:dark_patterns'] ? '✓ Dark Patterns Enabled' : '✗ Dark Patterns Locked'}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#111211] border border-[rgba(232,234,229,0.06)] text-[#E8EAE5] font-medium">
                {entitlements?.features['detector:bait_and_switch'] ? '✓ Bait-and-Switch Enabled' : '✗ Bait-and-Switch Locked'}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#111211] border border-[rgba(232,234,229,0.06)] text-[#E8EAE5] font-medium">
                {entitlements?.features['monitoring:enabled'] ? '✓ Watchlists Active' : '✗ Watchlists Locked'}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#111211] border border-[rgba(232,234,229,0.06)] text-[#E8EAE5] font-medium">
                {entitlements?.features['export:xlsx'] ? '✓ XLSX Workbook Allowed' : '✗ XLSX Locked'}
              </span>
            </div>
          </div>
        </div>

        {/* Credit Balance Card */}
        <div className="p-6 rounded-3xl bg-[#1B1D1B] border border-[rgba(223,255,114,0.28)] shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2 text-[#DFFF72] text-xs font-semibold uppercase tracking-wider">
              <Coins className="w-4 h-4 text-[#DFFF72]" />
              <span>Available Balance</span>
            </div>
            <div className="text-5xl font-bold tracking-tight text-[#DFFF72] tabular-nums">{creditBalance}</div>
            <p className="text-xs text-[#A5AAA4] mt-2 leading-relaxed">
              Credits are consumed per detector according to server-configured costs. Unused credits never expire.
            </p>
          </div>
          <div className="mt-6 text-[11px] font-medium text-[#E8EAE5] bg-[#111211] border border-[rgba(232,234,229,0.06)] p-2.5 rounded-xl">
            Atomic reservation locks credits on scan start and settles upon completion.
          </div>
        </div>
      </div>

      {/* Credit Packs Section (100, 1000, 10000) */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-[#E8EAE5] flex items-center gap-2">
          <Zap className="w-5 h-5 text-[#DFFF72]" />
          <span>On-Demand Credit Packages & Volume Packs</span>
        </h2>
        <p className="text-xs text-[#A5AAA4]">
          Ideal for occasional or high-volume batch testing. Packs grant credits immediately with no recurring charges.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {creditPacks.map((pack) => (
            <div
              key={pack.id}
              className="p-6 rounded-3xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-sm flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]">
                  {pack.creditAllowance} Credits
                </span>
                <h3 className="text-xl font-bold text-[#E8EAE5] mt-2">{pack.name}</h3>
                <p className="text-xs text-[#A5AAA4] mt-1 leading-relaxed">{pack.description}</p>
                <div className="mt-4 text-3xl font-bold text-[#E8EAE5] tabular-nums">
                  {formatPrice(pack)}
                </div>
              </div>

              <button
                disabled={purchasingPlan === pack.id}
                onClick={() => handleCheckout(pack.id)}
                className="mt-6 w-full h-11 px-4 bg-[#DFFF72] hover:bg-[#ebff99] disabled:opacity-50 text-[#080909] font-semibold text-xs rounded-xl shadow-md shadow-black/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
              >
                <span>{purchasingPlan === pack.id ? 'Connecting...' : (isShowcase ? 'Claim Pack (₹0)' : 'Buy Credits')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Subscriptions Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-[#E8EAE5] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#DFFF72]" />
          <span>Subscription Plans</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subscriptionPlans.map((subPlan) => (
            <div
              key={subPlan.id}
              className="p-6 rounded-3xl bg-[#1B1D1B] border border-[rgba(223,255,114,0.28)] shadow-sm flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]">
                  Monthly Allowance
                </span>
                <h3 className="text-xl font-bold text-[#E8EAE5] mt-2">{subPlan.name}</h3>
                <p className="text-xs text-[#A5AAA4] mt-1 leading-relaxed">{subPlan.description}</p>
                <div className="mt-4 text-3xl font-bold text-[#E8EAE5] tabular-nums">
                  {formatPrice(subPlan)}
                  <span className="text-xs font-normal text-[#A5AAA4] ml-1">/ {subPlan.billingPeriod}</span>
                </div>
              </div>

              <button
                disabled={purchasingPlan === subPlan.id}
                onClick={() => handleCheckout(subPlan.id)}
                className="mt-6 w-full h-11 px-4 bg-[#DFFF72] hover:bg-[#ebff99] disabled:opacity-50 text-[#080909] font-semibold text-xs rounded-xl shadow-md shadow-black/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
              >
                <span>{purchasingPlan === subPlan.id ? 'Processing...' : (isShowcase ? 'Activate Demo (₹0)' : 'Subscribe Now')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Append-Only Credit Ledger History Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#E8EAE5] flex items-center gap-2">
            <History className="w-5 h-5 text-[#A5AAA4]" />
            <span>Immutable Credit Ledger History</span>
          </h2>
          <span className="text-xs text-[#777D77] font-medium">Append-Only Audit Trail</span>
        </div>

        <div className="bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] rounded-3xl overflow-hidden shadow-xs">
          {loading ? (
            <div className="p-8 text-center text-xs text-[#A5AAA4]">Loading ledger records...</div>
          ) : ledger.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#A5AAA4]">No transaction entries recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[rgba(232,234,229,0.10)] bg-[#111211] text-[#A5AAA4] text-[11px] uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Transaction Type</th>
                    <th className="py-3 px-4">Delta</th>
                    <th className="py-3 px-4">Balance After</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4">Idempotency Key</th>
                    <th className="py-3 px-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(232,234,229,0.06)] font-mono">
                  {ledger.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[#252725]/50 transition-colors">
                      <td className="py-3 px-4 font-sans font-medium capitalize text-[#E8EAE5]">
                        {entry.type.replace(/_/g, ' ')}
                      </td>
                      <td className={`py-3 px-4 font-semibold tabular-nums ${entry.amountDelta > 0 ? 'text-[#6EE7B7]' : 'text-[#F87171]'}`}>
                        {entry.amountDelta > 0 ? `+${entry.amountDelta}` : entry.amountDelta}
                      </td>
                      <td className="py-3 px-4 text-[#E8EAE5] font-semibold tabular-nums">
                        {entry.balanceAfter}
                      </td>
                      <td className="py-3 px-4 font-sans text-[#A5AAA4] max-w-xs truncate">
                        {entry.reason}
                      </td>
                      <td className="py-3 px-4 text-[10px] text-[#777D77] truncate max-w-[140px]">
                        {entry.idempotencyKey}
                      </td>
                      <td className="py-3 px-4 text-right font-sans text-[#777D77] tabular-nums">
                        {new Date(entry.createdAt).toLocaleDateString()} {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
