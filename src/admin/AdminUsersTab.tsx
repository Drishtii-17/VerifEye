import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Shield,
  ShieldAlert,
  UserCheck,
  UserX,
  KeyRound,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Clock,
  Coins,
  RefreshCw,
  Sliders,
  CreditCard,
  ArrowRight,
  History,
  Sparkles,
  Plus,
  Minus,
  Calendar,
  X,
  FileText,
  Activity,
  Layers,
  Check
} from 'lucide-react';
import { AdminUserItem, Plan } from '@verifeye/shared-contracts';

interface AdminUsersTabProps {
  users: AdminUserItem[];
  plans?: Plan[];
  currentUserEmail?: string;
  loading: boolean;
  onUpdateStatus: (userId: string, status: 'active' | 'suspended', reason?: string) => Promise<void>;
  onUpdateRole: (userId: string, role: 'admin' | 'user') => Promise<void>;
  onResetPassword: (userId: string, newPassword?: string) => Promise<string>;
  onRevokeSessions: (userId: string) => Promise<void>;
  onAssignPlan?: (userId: string, planId: string, reason: string) => Promise<any>;
  onGrantCredits?: (userId: string, amount: number, reason: string) => Promise<any>;
  onRevokeCredits?: (userId: string, amount: number, reason: string) => Promise<any>;
  onAdjustCredits?: (userId: string, delta: number, reason: string) => Promise<any>;
  onRefresh: () => void;
}

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  users,
  plans = [],
  currentUserEmail,
  loading,
  onUpdateStatus,
  onUpdateRole,
  onResetPassword,
  onRevokeSessions,
  onAssignPlan,
  onGrantCredits,
  onRevokeCredits,
  onAdjustCredits,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all');

  // Quick Action modals state (suspend, role, password, etc)
  const [pendingAction, setPendingAction] = useState<{
    type: 'suspend' | 'activate' | 'role_promote' | 'role_demote' | 'revoke_sessions' | 'reset_password';
    user: AdminUserItem;
  } | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [customPassword, setCustomPassword] = useState('');
  const [executing, setExecuting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError?: boolean; tempPassword?: string } | null>(null);

  // Detailed User Plan & Credit Governance Modal State
  const [inspectUserId, setInspectUserId] = useState<string | null>(null);
  const [inspectData, setInspectData] = useState<any | null>(null);
  const [inspectLoading, setInspectLoading] = useState<boolean>(false);
  const [inspectTab, setInspectTab] = useState<'overview' | 'plan' | 'credits' | 'ledger' | 'scans' | 'audit'>('overview');

  // Plan Assignment Form in Modal
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [planChangeReason, setPlanChangeReason] = useState<string>('');
  const [planChanging, setPlanChanging] = useState<boolean>(false);

  // Credit Modification Form in Modal
  const [creditOpType, setCreditOpType] = useState<'grant' | 'revoke' | 'manual'>('grant');
  const [creditAmount, setCreditAmount] = useState<number>(100);
  const [creditReason, setCreditReason] = useState<string>('');
  const [creditModifying, setCreditModifying] = useState<boolean>(false);

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesStatus && matchesRole;
  });

  // Load detailed inspect user profile
  const loadUserDetails = async (userId: string) => {
    setInspectLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/users/${userId}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setInspectData(data);
        if (data.subscription?.plan_id) {
          setSelectedPlanId(data.subscription.plan_id);
        } else {
          setSelectedPlanId('free');
        }
      } else {
        setFeedback({ text: 'Failed to fetch detailed user record from database.', isError: true });
      }
    } catch (err: any) {
      setFeedback({ text: `Failed to inspect user: ${err.message}`, isError: true });
    } finally {
      setInspectLoading(false);
    }
  };

  useEffect(() => {
    if (inspectUserId) {
      loadUserDetails(inspectUserId);
    } else {
      setInspectData(null);
    }
  }, [inspectUserId]);

  const handleExecuteAction = async () => {
    if (!pendingAction) return;

    setExecuting(true);
    setFeedback(null);
    const target = pendingAction.user;

    try {
      if (pendingAction.type === 'suspend') {
        await onUpdateStatus(target.id, 'suspended', actionReason || 'Suspended by admin');
        setFeedback({ text: `Account ${target.email} has been suspended and all active sessions revoked.` });
      } else if (pendingAction.type === 'activate') {
        await onUpdateStatus(target.id, 'active', 'Reactivated by admin');
        setFeedback({ text: `Account ${target.email} has been reactivated.` });
      } else if (pendingAction.type === 'role_promote') {
        await onUpdateRole(target.id, 'admin');
        setFeedback({ text: `Account ${target.email} has been promoted to Administrator.` });
      } else if (pendingAction.type === 'role_demote') {
        await onUpdateRole(target.id, 'user');
        setFeedback({ text: `Account ${target.email} has been demoted to standard User.` });
      } else if (pendingAction.type === 'revoke_sessions') {
        await onRevokeSessions(target.id);
        setFeedback({ text: `All active sessions revoked for ${target.email}.` });
      } else if (pendingAction.type === 'reset_password') {
        const tempPass = await onResetPassword(target.id, customPassword.trim() || undefined);
        setFeedback({
          text: `Password reset successfully for ${target.email}.`,
          tempPassword: tempPass,
        });
      }

      setPendingAction(null);
      setActionReason('');
      setCustomPassword('');
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Action failed', isError: true });
    } finally {
      setExecuting(false);
    }
  };

  const handleApplyPlanChange = async () => {
    if (!inspectUserId || !selectedPlanId || !onAssignPlan) return;
    if (!planChangeReason || planChangeReason.trim().length < 5) {
      setFeedback({ text: 'A mandatory audit reason of at least 5 characters is required for plan changes.', isError: true });
      return;
    }

    setPlanChanging(true);
    setFeedback(null);
    try {
      const res = await onAssignPlan(inspectUserId, selectedPlanId, planChangeReason.trim());
      setFeedback({
        text: `Plan updated successfully to "${res.planName}". Credits allocated: ${res.creditsAllocated}. New balance: ${res.newBalance}.`,
      });
      setPlanChangeReason('');
      loadUserDetails(inspectUserId);
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Plan assignment failed', isError: true });
    } finally {
      setPlanChanging(false);
    }
  };

  const handleApplyCreditOperation = async () => {
    if (!inspectUserId) return;
    if (!creditReason || creditReason.trim().length < 5) {
      setFeedback({ text: 'A mandatory audit reason of at least 5 characters is required for credit modifications.', isError: true });
      return;
    }

    if (!creditAmount || creditAmount <= 0) {
      setFeedback({ text: 'Please enter a valid credit amount greater than 0.', isError: true });
      return;
    }

    setCreditModifying(true);
    setFeedback(null);
    try {
      if (creditOpType === 'grant' && onGrantCredits) {
        const res = await onGrantCredits(inspectUserId, Number(creditAmount), creditReason.trim());
        setFeedback({ text: `Granted +${creditAmount} credits. New balance: ${res.newBalance}.` });
      } else if (creditOpType === 'revoke' && onRevokeCredits) {
        const res = await onRevokeCredits(inspectUserId, Number(creditAmount), creditReason.trim());
        setFeedback({ text: `Revoked -${creditAmount} credits. New balance: ${res.newBalance}.` });
      } else if (creditOpType === 'manual' && onAdjustCredits) {
        const res = await onAdjustCredits(inspectUserId, Number(creditAmount), creditReason.trim());
        setFeedback({ text: `Adjusted balance by ${creditAmount > 0 ? '+' : ''}${creditAmount}. New balance: ${res.newBalance}.` });
      }
      setCreditReason('');
      loadUserDetails(inspectUserId);
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Credit operation failed', isError: true });
    } finally {
      setCreditModifying(false);
    }
  };

  const targetPlanObj = plans.find((p) => p.id === selectedPlanId);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#E8EAE5] tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-[#DFFF72]" />
            User Governance, Plan Assignment & Credit Control
          </h2>
          <p className="text-xs text-[#A5AAA4] mt-0.5">
            Directly manage user plans, live credit balances, promotional grants, scan history, and complete credit ledgers.
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="self-start sm:self-center flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh List</span>
        </button>
      </div>

      {feedback && (
        <div className={`p-4 rounded-xl border text-xs space-y-2 ${
          feedback.isError
            ? 'bg-[rgba(248,113,113,0.12)] border-[rgba(248,113,113,0.28)] text-[#F87171]'
            : 'bg-[rgba(110,231,183,0.12)] border-[rgba(110,231,183,0.28)] text-[#6EE7B7]'
        }`}>
          <div className="flex items-center gap-2">
            {feedback.isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span className="font-semibold">{feedback.text}</span>
          </div>
          {feedback.tempPassword && (
            <div className="p-3 bg-[#111211] rounded-lg border border-[rgba(223,255,114,0.28)] text-[#E8EAE5] font-mono select-all">
              Temporary Password: <strong className="text-[#DFFF72]">{feedback.tempPassword}</strong>
              <div className="text-[10px] text-[#A5AAA4] font-sans mt-1">
                Please copy this credential immediately. It will not be displayed again.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search accounts by email address or user UUID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs placeholder-[#777D77] outline-none focus:border-[#DFFF72]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#A5AAA4] text-xs outline-none focus:border-[#DFFF72]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#A5AAA4] text-xs outline-none focus:border-[#DFFF72]"
          >
            <option value="all">All Roles</option>
            <option value="admin">Administrators</option>
            <option value="user">Standard Users</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#A5AAA4]">
            <thead className="bg-[#111211] text-[11px] font-semibold text-[#777D77] uppercase tracking-wider border-b border-[rgba(232,234,229,0.06)]">
              <tr>
                <th className="px-5 py-3">Account Identity</th>
                <th className="px-5 py-3">Assigned Plan</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Credit Balance</th>
                <th className="px-5 py-3 text-right">Direct Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(232,234,229,0.06)] font-mono">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#777D77] font-sans">
                    No accounts matching the search criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isCurrentAdmin = u.email === currentUserEmail;
                  const isSuspended = u.status === 'suspended';

                  return (
                    <tr key={u.id} className="hover:bg-[rgba(232,234,229,0.03)] transition-colors">
                      <td className="px-5 py-3.5 font-sans">
                        <div className="font-bold text-[#E8EAE5] flex items-center gap-2">
                          <span>{u.email}</span>
                          {isCurrentAdmin && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)] font-mono">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#777D77] font-mono mt-0.5">
                          UUID: {u.id}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 font-sans">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#111211] text-[#E8EAE5] border border-[rgba(232,234,229,0.10)]">
                          {u.planName || 'Community Free'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 font-sans">
                        {u.role === 'admin' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]">
                            <Shield className="w-3 h-3 text-[#DFFF72]" /> ADMIN
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#111211] text-[#A5AAA4] border border-[rgba(232,234,229,0.10)]">
                            USER
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 font-sans">
                        {isSuspended ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#F87171] font-bold">
                            <UserX className="w-3.5 h-3.5" /> Suspended
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#6EE7B7] font-semibold">
                            <UserCheck className="w-3.5 h-3.5" /> Active
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5 text-[#DFFF72] font-bold">
                          <Coins className="w-3.5 h-3.5" />
                          <span>{u.creditBalance ?? 0}</span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-right font-sans">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Manage Plan & Credits Button */}
                          <button
                            onClick={() => {
                              setInspectUserId(u.id);
                              setInspectTab('overview');
                            }}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] text-[11px] font-extrabold shadow-md shadow-[rgba(223,255,114,0.15)] transition-all cursor-pointer"
                            title="Manage plan, credits, scan history, and ledger"
                          >
                            <Sliders className="w-3.5 h-3.5 text-[#080909]" />
                            <span>Manage Plan & Credits</span>
                          </button>

                          {/* Suspend / Reactivate */}
                          {isSuspended ? (
                            <button
                              onClick={() => setPendingAction({ type: 'activate', user: u })}
                              className="px-2 py-1 rounded-lg bg-[rgba(110,231,183,0.12)] hover:bg-[rgba(110,231,183,0.20)] text-[#6EE7B7] border border-[rgba(110,231,183,0.28)] text-[11px] font-semibold transition-colors cursor-pointer"
                              title="Reactivate account"
                            >
                              Reactivate
                            </button>
                          ) : (
                            <button
                              disabled={isCurrentAdmin}
                              onClick={() => setPendingAction({ type: 'suspend', user: u })}
                              className="px-2 py-1 rounded-lg bg-[rgba(248,113,113,0.12)] hover:bg-[rgba(248,113,113,0.20)] text-[#F87171] border border-[rgba(248,113,113,0.28)] text-[11px] font-semibold transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                              title={isCurrentAdmin ? 'Cannot suspend your own account' : 'Suspend account and revoke sessions'}
                            >
                              Suspend
                            </button>
                          )}

                          {/* Role Toggle */}
                          {u.role === 'admin' ? (
                            <button
                              disabled={isCurrentAdmin}
                              onClick={() => setPendingAction({ type: 'role_demote', user: u })}
                              className="px-2 py-1 rounded-lg bg-[#111211] hover:bg-[#252725] text-[#A5AAA4] text-[11px] font-semibold transition-colors disabled:opacity-30 disabled:pointer-events-none border border-[rgba(232,234,229,0.10)] cursor-pointer"
                              title={isCurrentAdmin ? 'Cannot demote your own account' : 'Demote to regular user'}
                            >
                              Demote
                            </button>
                          ) : (
                            <button
                              onClick={() => setPendingAction({ type: 'role_promote', user: u })}
                              className="px-2 py-1 rounded-lg bg-[rgba(223,255,114,0.10)] hover:bg-[rgba(223,255,114,0.20)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)] text-[11px] font-semibold transition-colors cursor-pointer"
                              title="Promote to administrator"
                            >
                              Promote
                            </button>
                          )}

                          {/* Reset Password */}
                          <button
                            onClick={() => setPendingAction({ type: 'reset_password', user: u })}
                            className="p-1 rounded-lg bg-[#111211] hover:bg-[#252725] text-[#A5AAA4] hover:text-[#E8EAE5] border border-[rgba(232,234,229,0.10)] transition-colors cursor-pointer"
                            title="Reset password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>

                          {/* Revoke Sessions */}
                          <button
                            onClick={() => setPendingAction({ type: 'revoke_sessions', user: u })}
                            className="p-1 rounded-lg bg-[#111211] hover:bg-[#252725] text-[#A5AAA4] hover:text-[#E8EAE5] border border-[rgba(232,234,229,0.10)] transition-colors cursor-pointer"
                            title="Revoke active sessions"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================================== */}
      {/* DETAILED USER PLAN & CREDIT GOVERNANCE MODAL */}
      {/* ============================================================================== */}
      {inspectUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-md animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-[rgba(232,234,229,0.06)] bg-[#111211] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-[rgba(223,255,114,0.10)] border border-[rgba(223,255,114,0.28)] text-[#DFFF72]">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#E8EAE5] flex items-center gap-2">
                    <span>User Governance & Credit Control</span>
                    {inspectData?.user?.email && (
                      <span className="text-[#DFFF72] font-mono text-sm font-semibold">({inspectData.user.email})</span>
                    )}
                  </h3>
                  <p className="text-xs text-[#777D77]">
                    UUID: <span className="font-mono text-[#A5AAA4]">{inspectUserId}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setInspectUserId(null)}
                className="p-2 rounded-xl bg-[#1B1D1B] hover:bg-[#252725] text-[#A5AAA4] hover:text-[#E8EAE5] border border-[rgba(232,234,229,0.08)] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inspectLoading ? (
              <div className="p-16 flex flex-col items-center justify-center gap-3 text-[#A5AAA4]">
                <RefreshCw className="w-8 h-8 animate-spin text-[#DFFF72]" />
                <span className="text-xs">Loading complete user ledger, scan metrics & active plan...</span>
              </div>
            ) : !inspectData ? (
              <div className="p-12 text-center text-[#777D77] text-xs">
                Failed to load user information.
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto flex flex-col">
                {/* Navigation Bar inside modal */}
                <div className="flex items-center gap-1 px-6 pt-4 border-b border-[rgba(232,234,229,0.06)] bg-[#111211] overflow-x-auto">
                  <button
                    onClick={() => setInspectTab('overview')}
                    className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-colors flex items-center gap-1.5 ${
                      inspectTab === 'overview'
                        ? 'bg-[#252725] text-[#DFFF72] border-t border-x border-[rgba(232,234,229,0.10)]'
                        : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>Overview</span>
                  </button>

                  <button
                    onClick={() => setInspectTab('plan')}
                    className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-colors flex items-center gap-1.5 ${
                      inspectTab === 'plan'
                        ? 'bg-[#252725] text-[#DFFF72] border-t border-x border-[rgba(232,234,229,0.10)]'
                        : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Plan Assignment</span>
                  </button>

                  <button
                    onClick={() => setInspectTab('credits')}
                    className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-colors flex items-center gap-1.5 ${
                      inspectTab === 'credits'
                        ? 'bg-[#252725] text-[#DFFF72] border-t border-x border-[rgba(232,234,229,0.10)]'
                        : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
                    }`}
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Credit Operations</span>
                  </button>

                  <button
                    onClick={() => setInspectTab('ledger')}
                    className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-colors flex items-center gap-1.5 ${
                      inspectTab === 'ledger'
                        ? 'bg-[#252725] text-[#DFFF72] border-t border-x border-[rgba(232,234,229,0.10)]'
                        : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Credit Ledger ({inspectData.creditHistory?.length || 0})</span>
                  </button>

                  <button
                    onClick={() => setInspectTab('scans')}
                    className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-colors flex items-center gap-1.5 ${
                      inspectTab === 'scans'
                        ? 'bg-[#252725] text-[#DFFF72] border-t border-x border-[rgba(232,234,229,0.10)]'
                        : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Scan History ({inspectData.recentScans?.length || 0})</span>
                  </button>

                  <button
                    onClick={() => setInspectTab('audit')}
                    className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-colors flex items-center gap-1.5 ${
                      inspectTab === 'audit'
                        ? 'bg-[#252725] text-[#DFFF72] border-t border-x border-[rgba(232,234,229,0.10)]'
                        : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Admin Audit Trail ({inspectData.auditHistory?.length || 0})</span>
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  {/* OVERVIEW TAB */}
                  {inspectTab === 'overview' && (
                    <div className="space-y-6">
                      {/* Metric cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-4 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-1">
                          <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider">Active Plan</span>
                          <div className="text-lg font-bold text-[#E8EAE5]">
                            {inspectData.subscription?.plan_name || 'Community Free'}
                          </div>
                          <p className="text-[11px] text-[#777D77] font-mono">
                            Status: <span className="text-[#6EE7B7] font-semibold">{inspectData.subscription?.status || 'active'}</span>
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-1">
                          <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider">Available Credits</span>
                          <div className="text-2xl font-bold text-[#DFFF72] tabular-nums">
                            {inspectData.creditBalance}
                          </div>
                          <p className="text-[11px] text-[#777D77]">Append-only ledger balance</p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-1">
                          <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider">Free Scan Allowance</span>
                          <div className="text-lg font-bold text-[#E8EAE5] tabular-nums">
                            {inspectData.scanAllowance?.scansRemaining ?? 10} / {inspectData.scanAllowance?.scansLimit ?? 10}
                          </div>
                          <p className="text-[11px] text-[#777D77]">
                            {inspectData.scanAllowance?.isFreeTier ? 'Strictly 1 target/scan' : 'Paid Tier Active'}
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-1">
                          <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider">Total Scans Run</span>
                          <div className="text-2xl font-bold text-[#E8EAE5] tabular-nums">
                            {inspectData.totalScans || 0}
                          </div>
                          <p className="text-[11px] text-[#777D77]">
                            Used {inspectData.totalCreditsConsumed} credits total
                          </p>
                        </div>
                      </div>

                      {/* Entitlements */}
                      <div className="p-5 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-3">
                        <h4 className="text-xs font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
                          <Shield className="w-4 h-4 text-[#DFFF72]" />
                          <span>Active Plan Entitlements & Features</span>
                        </h4>
                        {inspectData.entitlements && inspectData.entitlements.length > 0 ? (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {inspectData.entitlements.map((e: any, idx: number) => (
                              <div
                                key={idx}
                                className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                                  e.enabled
                                    ? 'bg-[#1B1D1B] border-[rgba(232,234,229,0.10)] text-[#E8EAE5]'
                                    : 'bg-[#111211]/50 border-[rgba(232,234,229,0.06)] text-[#777D77] opacity-60'
                                }`}
                              >
                                <span className="font-mono text-[11px]">{e.feature_key}</span>
                                {e.enabled ? (
                                  <span className="text-[#6EE7B7] text-[10px] font-bold">
                                    {e.limit_value !== null ? `Limit: ${e.limit_value}` : 'ENABLED'}
                                  </span>
                                ) : (
                                  <span className="text-[#F87171] text-[10px] font-bold">LOCKED</span>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-[#777D77]">
                            Community Free tier default features (Core detectors, JSON/CSV export, single-target scans).
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* PLAN ASSIGNMENT TAB */}
                  {inspectTab === 'plan' && (
                    <div className="space-y-6">
                      <div className="p-4 rounded-2xl bg-[#111211] border border-[rgba(223,255,114,0.20)] text-xs text-[#A5AAA4] leading-relaxed">
                        <strong className="text-[#E8EAE5]">Authoritative Immediate Plan Assignment:</strong> Switching plans directly adjusts the user's database subscription record, activates plan-specific entitlements, and allocates any eligible initial credit quotas.
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#A5AAA4]">Select Target Plan:</label>
                          <select
                            value={selectedPlanId}
                            onChange={(e) => setSelectedPlanId(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs outline-none focus:border-[#DFFF72]"
                          >
                            {plans.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} — {p.creditAllowance} credits ({p.billingPeriod})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* LIVE PREVIEW OF CHANGES */}
                        <div className="p-4 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-3">
                          <h5 className="text-xs font-bold text-[#777D77] uppercase tracking-wider flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#DFFF72]" />
                            <span>Preview of Changes Before Saving</span>
                          </h5>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                            <div className="p-3 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.06)]">
                              <span className="text-[#777D77] text-[11px] block">Current Plan</span>
                              <strong className="text-[#E8EAE5] font-mono">
                                {inspectData.subscription?.plan_name || 'Community Free'}
                              </strong>
                            </div>
                            <div className="p-3 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.06)]">
                              <span className="text-[#777D77] text-[11px] block">New Target Plan</span>
                              <strong className="text-[#DFFF72] font-mono">
                                {targetPlanObj?.name || selectedPlanId}
                              </strong>
                            </div>
                            <div className="p-3 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.06)]">
                              <span className="text-[#777D77] text-[11px] block">Initial Credits to Grant</span>
                              <strong className="text-[#DFFF72] font-mono">
                                +{targetPlanObj?.creditAllowance || 0} credits
                              </strong>
                            </div>
                          </div>
                        </div>

                        {/* Mandatory Reason */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#A5AAA4]">
                            Mandatory Audit Reason (min 5 characters):
                          </label>
                          <input
                            type="text"
                            value={planChangeReason}
                            onChange={(e) => setPlanChangeReason(e.target.value)}
                            placeholder="e.g., Enterprise customer pilot upgrade approved by VP Security"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs outline-none focus:border-[#DFFF72]"
                          />
                        </div>

                        <button
                          disabled={planChanging || !planChangeReason.trim()}
                          onClick={handleApplyPlanChange}
                          className="px-5 py-2.5 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] text-xs font-extrabold shadow-md transition-all disabled:opacity-40"
                        >
                          {planChanging ? 'Applying Change...' : 'Confirm & Apply Plan Immediately'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* CREDIT OPERATIONS TAB */}
                  {inspectTab === 'credits' && (
                    <div className="space-y-6">
                      <div className="p-4 rounded-2xl bg-[#111211] border border-[rgba(223,255,114,0.20)] text-xs text-[#A5AAA4] leading-relaxed">
                        <strong className="text-[#E8EAE5]">Auditable Credit Adjustment:</strong> Grant promotional scan credits, revoke unearned credits, or manually correct ledger balances. Overdrafts below zero balance are strictly prevented.
                      </div>

                      <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            onClick={() => setCreditOpType('grant')}
                            className={`p-3 rounded-xl text-xs font-bold border transition-colors ${
                              creditOpType === 'grant'
                                ? 'bg-[rgba(110,231,183,0.15)] border-[rgba(110,231,183,0.40)] text-[#6EE7B7]'
                                : 'bg-[#111211] border-[rgba(232,234,229,0.08)] text-[#A5AAA4]'
                            }`}
                          >
                            Grant Credits (+)
                          </button>
                          <button
                            onClick={() => setCreditOpType('revoke')}
                            className={`p-3 rounded-xl text-xs font-bold border transition-colors ${
                              creditOpType === 'revoke'
                                ? 'bg-[rgba(248,113,113,0.15)] border-[rgba(248,113,113,0.40)] text-[#F87171]'
                                : 'bg-[#111211] border-[rgba(232,234,229,0.08)] text-[#A5AAA4]'
                            }`}
                          >
                            Revoke Promotional (-)
                          </button>
                          <button
                            onClick={() => setCreditOpType('manual')}
                            className={`p-3 rounded-xl text-xs font-bold border transition-colors ${
                              creditOpType === 'manual'
                                ? 'bg-[rgba(223,255,114,0.15)] border-[rgba(223,255,114,0.40)] text-[#DFFF72]'
                                : 'bg-[#111211] border-[rgba(232,234,229,0.08)] text-[#A5AAA4]'
                            }`}
                          >
                            Direct Balance Delta
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#A5AAA4]">
                            {creditOpType === 'manual' ? 'Credit Balance Delta (+/-):' : 'Credit Amount:'}
                          </label>
                          <input
                            type="number"
                            value={creditAmount}
                            onChange={(e) => setCreditAmount(Number(e.target.value))}
                            className="w-full px-4 py-2.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs outline-none focus:border-[#DFFF72] font-mono"
                          />
                        </div>

                        {/* LIVE PREVIEW OF BALANCE */}
                        <div className="p-4 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-2">
                          <span className="text-[11px] font-bold text-[#777D77] uppercase tracking-wider block">
                            Balance Effect Preview
                          </span>
                          <div className="flex items-center gap-4 text-xs font-mono">
                            <div>
                              <span className="text-[#777D77] text-[10px] block font-sans">Current Balance</span>
                              <strong className="text-[#E8EAE5] text-base">{inspectData.creditBalance}</strong>
                            </div>
                            <ArrowRight className="w-4 h-4 text-[#777D77]" />
                            <div>
                              <span className="text-[#777D77] text-[10px] block font-sans">Operation</span>
                              <strong className={creditOpType === 'revoke' ? 'text-[#F87171] text-base' : 'text-[#6EE7B7] text-base'}>
                                {creditOpType === 'revoke' ? `-${creditAmount}` : `+${creditAmount}`}
                              </strong>
                            </div>
                            <ArrowRight className="w-4 h-4 text-[#777D77]" />
                            <div>
                              <span className="text-[#777D77] text-[10px] block font-sans">Estimated New Balance</span>
                              <strong className="text-[#DFFF72] text-base">
                                {creditOpType === 'revoke'
                                  ? Math.max(0, inspectData.creditBalance - creditAmount)
                                  : inspectData.creditBalance + creditAmount}
                              </strong>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#A5AAA4]">
                            Mandatory Audit Reason (min 5 characters):
                          </label>
                          <input
                            type="text"
                            value={creditReason}
                            onChange={(e) => setCreditReason(e.target.value)}
                            placeholder="e.g., Promotional top-up for enterprise demo scan evaluation"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs outline-none focus:border-[#DFFF72]"
                          />
                        </div>

                        <button
                          disabled={creditModifying || !creditReason.trim()}
                          onClick={handleApplyCreditOperation}
                          className="px-5 py-2.5 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] text-xs font-extrabold shadow-md transition-all disabled:opacity-40"
                        >
                          {creditModifying ? 'Applying Ledger Update...' : 'Commit Credit Modification'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* CREDIT LEDGER TAB */}
                  {inspectTab === 'ledger' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs text-[#A5AAA4]">
                        <span>Immutable append-only ledger entries for this account</span>
                        <span className="font-mono text-[#DFFF72] font-bold">
                          Balance: {inspectData.creditBalance}
                        </span>
                      </div>

                      <div className="rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.06)] overflow-hidden">
                        <table className="w-full text-left text-xs font-mono">
                          <thead className="bg-[#1B1D1B] text-[10px] text-[#777D77] uppercase tracking-wider border-b border-[rgba(232,234,229,0.06)]">
                            <tr>
                              <th className="px-4 py-2.5">Timestamp</th>
                              <th className="px-4 py-2.5">Type</th>
                              <th className="px-4 py-2.5">Delta</th>
                              <th className="px-4 py-2.5">Balance</th>
                              <th className="px-4 py-2.5">Reason</th>
                              <th className="px-4 py-2.5">Actor</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[rgba(232,234,229,0.06)] text-[11px]">
                            {inspectData.creditHistory?.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="px-4 py-8 text-center text-[#777D77] font-sans">
                                  No credit ledger entries found.
                                </td>
                              </tr>
                            ) : (
                              inspectData.creditHistory?.map((c: any) => (
                                <tr key={c.id} className="hover:bg-[#1B1D1B]/40">
                                  <td className="px-4 py-2.5 text-[#A5AAA4]">
                                    {c.created_at?.split('T')[0]} {c.created_at?.split('T')[1]?.slice(0, 8)}
                                  </td>
                                  <td className="px-4 py-2.5 font-sans">
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#252725] text-[#E8EAE5] border border-[rgba(232,234,229,0.08)]">
                                      {c.type}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 font-bold">
                                    <span className={c.amount_delta >= 0 ? 'text-[#6EE7B7]' : 'text-[#FB923C]'}>
                                      {c.amount_delta >= 0 ? `+${c.amount_delta}` : c.amount_delta}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 text-[#E8EAE5] font-bold">{c.balance_after}</td>
                                  <td className="px-4 py-2.5 text-[#A5AAA4] font-sans max-w-xs truncate" title={c.reason}>
                                    {c.reason || 'N/A'}
                                  </td>
                                  <td className="px-4 py-2.5 text-[#777D77] font-mono text-[10px]">{c.actor_id}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* SCAN HISTORY TAB */}
                  {inspectTab === 'scans' && (
                    <div className="space-y-4">
                      <div className="text-xs text-[#A5AAA4]">
                        Recent security diagnostic scans submitted by this user account
                      </div>

                      <div className="rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.06)] overflow-hidden">
                        <table className="w-full text-left text-xs font-mono">
                          <thead className="bg-[#1B1D1B] text-[10px] text-[#777D77] uppercase tracking-wider border-b border-[rgba(232,234,229,0.06)]">
                            <tr>
                              <th className="px-4 py-2.5">Date</th>
                              <th className="px-4 py-2.5">Target URL</th>
                              <th className="px-4 py-2.5">Profile</th>
                              <th className="px-4 py-2.5">Status</th>
                              <th className="px-4 py-2.5">Verdict / Score</th>
                              <th className="px-4 py-2.5">Credits</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[rgba(232,234,229,0.06)] text-[11px]">
                            {inspectData.recentScans?.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="px-4 py-8 text-center text-[#777D77] font-sans">
                                  No scans recorded for this user yet.
                                </td>
                              </tr>
                            ) : (
                              inspectData.recentScans?.map((s: any) => (
                                <tr key={s.id} className="hover:bg-[#1B1D1B]/40">
                                  <td className="px-4 py-2.5 text-[#A5AAA4]">
                                    {s.created_at?.split('T')[0]}
                                  </td>
                                  <td className="px-4 py-2.5 text-[#E8EAE5] font-mono max-w-xs truncate" title={s.submitted_url}>
                                    {s.hostname || s.submitted_url}
                                  </td>
                                  <td className="px-4 py-2.5 text-[#777D77] uppercase text-[10px]">
                                    {s.scan_profile}
                                  </td>
                                  <td className="px-4 py-2.5 font-sans">
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      s.status === 'completed'
                                        ? 'bg-[rgba(110,231,183,0.12)] text-[#6EE7B7] border border-[rgba(110,231,183,0.25)]'
                                        : s.status === 'failed'
                                        ? 'bg-[rgba(248,113,113,0.12)] text-[#F87171] border border-[rgba(248,113,113,0.25)]'
                                        : 'bg-[rgba(250,204,21,0.12)] text-[#FACC15] border border-[rgba(250,204,21,0.25)]'
                                    }`}>
                                      {s.status}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 font-bold font-sans">
                                    {s.risk_label || 'Pending'} ({s.overall_risk_score ?? '-'})
                                  </td>
                                  <td className="px-4 py-2.5 text-[#DFFF72] font-bold">
                                    {s.credits_charged || 0}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* AUDIT TRAIL TAB */}
                  {inspectTab === 'audit' && (
                    <div className="space-y-4">
                      <div className="text-xs text-[#A5AAA4]">
                        Immutable SecOps audit events recorded specifically for this user identity
                      </div>

                      <div className="rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.06)] overflow-hidden">
                        <table className="w-full text-left text-xs font-mono">
                          <thead className="bg-[#1B1D1B] text-[10px] text-[#777D77] uppercase tracking-wider border-b border-[rgba(232,234,229,0.06)]">
                            <tr>
                              <th className="px-4 py-2.5">Timestamp</th>
                              <th className="px-4 py-2.5">Administrator</th>
                              <th className="px-4 py-2.5">Action</th>
                              <th className="px-4 py-2.5">Mandatory Reason</th>
                              <th className="px-4 py-2.5">IP Address</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[rgba(232,234,229,0.06)] text-[11px]">
                            {inspectData.auditHistory?.length === 0 ? (
                              <tr>
                                <td colSpan={5} className="px-4 py-8 text-center text-[#777D77] font-sans">
                                  No administrative changes recorded for this user.
                                </td>
                              </tr>
                            ) : (
                              inspectData.auditHistory?.map((a: any) => (
                                <tr key={a.id} className="hover:bg-[#1B1D1B]/40">
                                  <td className="px-4 py-2.5 text-[#A5AAA4]">
                                    {a.created_at?.split('T')[0]} {a.created_at?.split('T')[1]?.slice(0, 8)}
                                  </td>
                                  <td className="px-4 py-2.5 text-[#DFFF72] font-sans font-semibold">
                                    {a.actor_email || a.actor_id}
                                  </td>
                                  <td className="px-4 py-2.5 text-[#E8EAE5] font-mono text-[10px]">
                                    <span className="px-1.5 py-0.5 rounded bg-[#252725] border border-[rgba(232,234,229,0.10)]">
                                      {a.action}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 text-[#A5AAA4] font-sans max-w-xs truncate" title={a.reason}>
                                    {a.reason || 'N/A'}
                                  </td>
                                  <td className="px-4 py-2.5 text-[#777D77] text-[10px]">{a.ip_address}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Modal for quick actions */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-md animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-[#E8EAE5]">
              <AlertTriangle className="w-5 h-5 text-[#FACC15]" />
              <h3 className="text-sm font-bold uppercase tracking-wider">Confirm Administrative Action</h3>
            </div>

            <p className="text-xs text-[#A5AAA4] leading-relaxed">
              Target Account: <strong className="text-[#E8EAE5]">{pendingAction.user.email}</strong>
            </p>

            {pendingAction.type === 'suspend' && (
              <div className="space-y-3 text-xs">
                <p className="text-[#F87171] bg-[rgba(248,113,113,0.10)] p-2.5 rounded-xl border border-[rgba(248,113,113,0.25)]">
                  Suspension immediately invalidates all active sessions. The user will be blocked from accessing any authenticated endpoints.
                </p>
                <div className="space-y-1">
                  <label className="text-[#A5AAA4] font-semibold">Audit Reason:</label>
                  <input
                    type="text"
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    placeholder="e.g., Suspected credential abuse"
                    className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] outline-none focus:border-[#F87171]"
                  />
                </div>
              </div>
            )}

            {pendingAction.type === 'role_demote' && (
              <p className="text-xs text-[#FACC15] bg-[rgba(250,204,21,0.10)] p-2.5 rounded-xl border border-[rgba(250,204,21,0.25)]">
                Are you sure you want to remove administrator privileges from this user? They will lose all access to this control center.
              </p>
            )}

            {pendingAction.type === 'role_promote' && (
              <p className="text-xs text-[#DFFF72] bg-[rgba(223,255,114,0.10)] p-2.5 rounded-xl border border-[rgba(223,255,114,0.28)]">
                Are you sure you want to grant <strong>Administrator</strong> privileges to this user? They will have full operational control over platform settings, users, and credits.
              </p>
            )}

            {pendingAction.type === 'reset_password' && (
              <div className="space-y-3 text-xs">
                <p className="text-[#A5AAA4]">
                  You can specify a temporary password, or leave blank to automatically generate a secure 16-character random password.
                </p>
                <div className="space-y-1">
                  <label className="text-[#A5AAA4] font-semibold">Custom Temporary Password (optional, min 8 chars):</label>
                  <input
                    type="text"
                    value={customPassword}
                    onChange={(e) => setCustomPassword(e.target.value)}
                    placeholder="Leave blank for auto-generation"
                    className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] outline-none focus:border-[#DFFF72] font-mono"
                  />
                </div>
              </div>
            )}

            {pendingAction.type === 'revoke_sessions' && (
              <p className="text-xs text-[#A5AAA4]">
                This will immediately revoke all current login sessions for this account. The user will be forced to log in again with their credentials.
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[rgba(232,234,229,0.06)]">
              <button
                onClick={() => setPendingAction(null)}
                className="px-3.5 py-2 rounded-xl border border-[rgba(232,234,229,0.10)] bg-[#1B1D1B] hover:bg-[#252725] text-xs text-[#A5AAA4] hover:text-[#E8EAE5]"
              >
                Cancel
              </button>
              <button
                disabled={executing}
                onClick={handleExecuteAction}
                className="px-4 py-2 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] text-xs font-extrabold shadow-md transition-all disabled:opacity-50"
              >
                {executing ? 'Executing...' : 'Confirm Action'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
