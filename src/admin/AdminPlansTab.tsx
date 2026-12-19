import React, { useState } from 'react';
import {
  CreditCard,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Coins,
  Shield,
  Eye,
  Check,
  X
} from 'lucide-react';

interface AdminPlansTabProps {
  plans: any[];
  showcaseMode: boolean;
  loading: boolean;
  onToggleShowcase: () => Promise<void>;
  onUpdatePlan: (planId: string, updates: any) => Promise<void>;
  onRefresh: () => void;
}

export const AdminPlansTab: React.FC<AdminPlansTabProps> = ({
  plans,
  showcaseMode,
  loading,
  onToggleShowcase,
  onUpdatePlan,
  onRefresh,
}) => {
  const [editingPlan, setEditingPlan] = useState<any | null>(null);
  const [editPriceMonthly, setEditPriceMonthly] = useState<number>(0);
  const [editPriceAnnual, setEditPriceAnnual] = useState<number>(0);
  const [editCredits, setEditCredits] = useState<number>(0);
  const [editActive, setEditActive] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(null);

  const startEdit = (p: any) => {
    setEditingPlan(p);
    setEditPriceMonthly(p.priceMonthly);
    setEditPriceAnnual(p.priceAnnual);
    setEditCredits(p.creditsIncludedMonthly);
    setEditActive(p.isActive !== 0 && p.isActive !== false);
    setStatusMessage(null);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;

    setSaving(true);
    setStatusMessage(null);

    try {
      await onUpdatePlan(editingPlan.id, {
        priceMonthly: Number(editPriceMonthly),
        priceAnnual: Number(editPriceAnnual),
        creditsIncludedMonthly: Number(editCredits),
        isActive: editActive ? 1 : 0,
      });
      setStatusMessage({ text: `Plan '${editingPlan.name}' updated successfully.` });
      setEditingPlan(null);
      onRefresh();
    } catch (err: any) {
      setStatusMessage({ text: err.message || 'Failed to update plan', isError: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Showcase Mode Master Banner */}
      <div className={`p-6 rounded-2xl border transition-all ${
        showcaseMode
          ? 'bg-[#1B1D1B] border-[rgba(223,255,114,0.28)] shadow-xl'
          : 'bg-[#1B1D1B] border-[rgba(232,234,229,0.10)]'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                showcaseMode
                  ? 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]'
                  : 'bg-[#111211] text-[#777D77] border border-[rgba(232,234,229,0.10)]'
              }`}>
                <Sparkles className="w-3.5 h-3.5 text-[#DFFF72]" />
                MANDATORY SHOWCASE MODE: {showcaseMode ? 'ACTIVE' : 'INACTIVE'}
              </span>
              <span className="text-xs text-[#A5AAA4]">Currency: <strong className="text-[#E8EAE5]">INR (₹)</strong></span>
            </div>
            <h2 className="text-lg font-bold text-[#E8EAE5]">
              {showcaseMode
                ? 'Zero-Cost Showcase Mode Enforced (All Plans & Credits ₹0)'
                : 'Commercial Production Billing Mode'}
            </h2>
            <p className="text-xs text-[#A5AAA4] max-w-2xl leading-relaxed">
              {showcaseMode
                ? 'All publicly displayed tier prices and credit checkouts are overridden to ₹0. Users can upgrade and test full Pro/Enterprise entitlements immediately with zero payment processing or simulated charges.'
                : 'Configured prices below are live in public checkout. Upgrades require real payment processing.'}
            </p>
          </div>

          <button
            onClick={onToggleShowcase}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md self-start md:self-center cursor-pointer ${
              showcaseMode
                ? 'bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-extrabold shadow-[rgba(223,255,114,0.2)]'
                : 'bg-[#111211] hover:bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.10)]'
            }`}
          >
            {showcaseMode ? <ToggleRight className="w-5 h-5 text-[#080909]" /> : <ToggleLeft className="w-5 h-5 text-[#777D77]" />}
            <span>{showcaseMode ? 'Disable Showcase' : 'Enable ₹0 Showcase'}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
          statusMessage.isError
            ? 'bg-[rgba(248,113,113,0.12)] border-[rgba(248,113,113,0.28)] text-[#F87171]'
            : 'bg-[rgba(110,231,183,0.12)] border-[rgba(110,231,183,0.28)] text-[#6EE7B7]'
        }`}>
          {statusMessage.isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Plans Table */}
      <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] overflow-hidden shadow-xl">
        <div className="p-4 border-b border-[rgba(232,234,229,0.06)] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#DFFF72]" />
              Platform Subscription Tiers & Entitlements
            </h3>
            <p className="text-xs text-[#A5AAA4] mt-0.5">
              Configured base rates and monthly credit allocations. Note: In showcase mode, public prices are served as ₹0.
            </p>
          </div>
          <button
            onClick={onRefresh}
            className="text-xs text-[#A5AAA4] hover:text-[#E8EAE5] px-2.5 py-1 rounded-lg border border-[rgba(232,234,229,0.10)] hover:border-[rgba(232,234,229,0.20)] cursor-pointer"
          >
            Refresh Plans
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#A5AAA4]">
            <thead className="bg-[#111211] text-[11px] font-semibold text-[#777D77] uppercase tracking-wider border-b border-[rgba(232,234,229,0.06)]">
              <tr>
                <th className="px-5 py-3">Plan Name</th>
                <th className="px-5 py-3">Base Price (Monthly)</th>
                <th className="px-5 py-3">Public Price (Showcase)</th>
                <th className="px-5 py-3">Monthly Credits</th>
                <th className="px-5 py-3">Scan Profiles</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(232,234,229,0.06)] font-mono">
              {plans.map((p) => {
                const isActive = p.isActive !== 0 && p.isActive !== false;
                const profiles = typeof p.allowedProfiles === 'string'
                  ? JSON.parse(p.allowedProfiles || '[]')
                  : (p.allowedProfiles || []);

                return (
                  <tr key={p.id} className="hover:bg-[rgba(232,234,229,0.03)] transition-colors">
                    <td className="px-5 py-4 font-sans font-bold text-[#E8EAE5]">
                      <div className="flex items-center gap-2">
                        <span className="capitalize">{p.name}</span>
                        {p.id === 'pro' && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]">
                            POPULAR
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#A5AAA4] font-normal font-sans line-clamp-1 mt-0.5">
                        {p.description}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#E8EAE5]">
                      ₹{p.priceMonthly} <span className="text-[#777D77]">/mo</span>
                    </td>
                    <td className="px-5 py-4">
                      {showcaseMode ? (
                        <span className="inline-flex items-center gap-1 text-[#6EE7B7] font-bold">
                          ₹0 <span className="text-[10px] px-1 rounded bg-[rgba(110,231,183,0.15)] text-[#6EE7B7]">FREE</span>
                        </span>
                      ) : (
                        <span className="text-[#E8EAE5]">₹{p.priceMonthly}</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[#DFFF72] font-bold">+{p.creditsIncludedMonthly}</span> credits
                    </td>
                    <td className="px-5 py-4 font-sans">
                      <div className="flex flex-wrap gap-1">
                        {profiles.map((prof: string) => (
                          <span key={prof} className="px-1.5 py-0.5 rounded text-[10px] bg-[#111211] text-[#A5AAA4] border border-[rgba(232,234,229,0.06)]">
                            {prof}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#6EE7B7] font-semibold font-sans">
                          <Check className="w-3.5 h-3.5" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#777D77] font-sans">
                          <X className="w-3.5 h-3.5" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => startEdit(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111211] hover:bg-[#252725] border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors text-xs font-sans cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-[#DFFF72]" />
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Plan Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-sm animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[rgba(232,234,229,0.06)] pb-3">
              <h3 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-[#DFFF72]" />
                Configure Tier: <span className="text-[#DFFF72] capitalize">{editingPlan.name}</span>
              </h3>
              <button
                onClick={() => setEditingPlan(null)}
                className="text-[#A5AAA4] hover:text-[#E8EAE5] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#A5AAA4] font-semibold">Monthly Price (INR ₹):</label>
                  <input
                    type="number"
                    min="0"
                    value={editPriceMonthly}
                    onChange={(e) => setEditPriceMonthly(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] font-mono outline-none focus:border-[#DFFF72]"
                  />
                  <p className="text-[10px] text-[#777D77]">Overridden to ₹0 when showcase mode is on</p>
                </div>

                <div className="space-y-1">
                  <label className="text-[#A5AAA4] font-semibold">Annual Price (INR ₹):</label>
                  <input
                    type="number"
                    min="0"
                    value={editPriceAnnual}
                    onChange={(e) => setEditPriceAnnual(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] font-mono outline-none focus:border-[#DFFF72]"
                  />
                  <p className="text-[10px] text-[#777D77]">Overridden to ₹0 when showcase mode is on</p>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[#A5AAA4] font-semibold">Monthly Included Credits:</label>
                <input
                  type="number"
                  min="0"
                  value={editCredits}
                  onChange={(e) => setEditCredits(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] font-mono outline-none focus:border-[#DFFF72]"
                />
                <p className="text-[10px] text-[#777D77]">Credits credited each renewal cycle</p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="planActive"
                  checked={editActive}
                  onChange={(e) => setEditActive(e.target.checked)}
                  className="rounded bg-[#111211] border-[rgba(232,234,229,0.20)] accent-[#DFFF72] focus:ring-0"
                />
                <label htmlFor="planActive" className="text-[#A5AAA4] font-medium">
                  Plan is active and visible to public users
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[rgba(232,234,229,0.06)]">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-3.5 py-2 rounded-xl border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] hover:text-[#E8EAE5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-extrabold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Updating...' : 'Save Plan Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
