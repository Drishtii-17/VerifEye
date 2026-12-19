import React, { useState } from 'react';
import { ShieldAlert, Lock, AlertTriangle, ArrowLeft, Loader2, KeyRound, CheckCircle2 } from 'lucide-react';
import { User } from '@verifeye/shared-contracts';
import { VerifeyeArtefactLoader } from '../components/ui/VerifeyeArtefactLoader';

interface AdminLoginViewProps {
  onLoginSuccess: (adminUser: User) => void;
  onCancel: () => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({ onLoginSuccess, onCancel }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [verifiedAdminUser, setVerifiedAdminUser] = useState<User | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/v1/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.title || 'Authentication failed');
      }

      if (data.user && data.user.role === 'admin') {
        setIsVerified(true);
        setVerifiedAdminUser(data.user);
      } else {
        throw new Error('Access denied: Unauthorized account role.');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid administrator credentials or unauthorized account.');
    } finally {
      setLoading(false);
    }
  };

  if (isVerified && verifiedAdminUser) {
    return (
      <VerifeyeArtefactLoader
        fullPage
        state="verified"
        size="standard"
        primaryText="Account Verified"
        secondaryText="Sec-Ops perimeter credentials authenticated"
        onComplete={() => onLoginSuccess(verifiedAdminUser)}
        autoCompleteDelay={1600}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#080909] text-[#E8EAE5] flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans select-none selection:bg-[#DFFF72] selection:text-[#080909]">
      {/* Background Subtle Ambient Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(223,255,114,0.06),transparent)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(232,234,229,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(232,234,229,0.03)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      {/* Login Gateway Card */}
      <div className="relative z-10 w-full max-w-md bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] backdrop-blur-xl rounded-2xl shadow-2xl p-6 sm:p-8">
        {/* Header Badge */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[rgba(223,255,114,0.10)] border border-[rgba(223,255,114,0.28)] flex items-center justify-center text-[#DFFF72] mb-4 shadow-lg shadow-[rgba(223,255,114,0.15)]">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[rgba(223,255,114,0.10)] border border-[rgba(223,255,114,0.28)] text-[#DFFF72] text-[11px] font-mono font-bold tracking-wide uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#DFFF72] animate-pulse" />
            SEC-OPS RESTRICTED GATEWAY
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#E8EAE5] tracking-tight">
            BLACK SWAN <span className="text-[#DFFF72]">VERIFEYE</span>
          </h1>
          <p className="text-xs text-[#A5AAA4] mt-1 font-mono">
            OPERATIONAL GOVERNANCE & CONTROL PORTAL
          </p>
        </div>

        {/* Security Warning Notice */}
        <div className="mb-6 p-3 rounded-xl bg-[#111211] border border-[rgba(250,204,21,0.25)] text-[#FACC15] text-xs flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-[#FACC15] font-semibold block">AUTHORIZED ACCESS ONLY</strong>
            All connection metadata, authentication signatures, and operational actions are logged to the immutable audit trail.
          </div>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mb-5 p-3 rounded-xl bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.30)] text-[#F87171] text-xs flex items-start gap-2.5 animate-shake">
            <AlertTriangle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#A5AAA4] mb-1.5 font-mono">
              SECURITY EMAIL IDENTIFIER
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@verifeye.security"
                autoComplete="off"
                className="w-full h-11 px-3.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] placeholder-[#777D77] text-sm focus:outline-hidden focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72] transition-colors font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A5AAA4] mb-1.5 font-mono">
              MASTER PASSKEY / CREDENTIAL
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••••••"
                autoComplete="off"
                className="w-full h-11 px-3.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] placeholder-[#777D77] text-sm focus:outline-hidden focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72] transition-colors font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                setEmail('admin@verifeye.security');
                setPassword('AdminSecurePass2026!');
              }}
              className="text-[11px] font-mono text-[#DFFF72] hover:underline transition-colors"
            >
              Pre-fill Authorized SecOps Admin
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 mt-2 px-4 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>AUTHENTICATING SEC-OPS CREDENTIALS...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>ACCESS SEC-OPS CONSOLE</span>
              </>
            )}
          </button>
        </form>

        {/* Return Link */}
        <div className="mt-6 pt-5 border-t border-[rgba(232,234,229,0.06)] text-center">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-xs text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public Security Portal</span>
          </button>
        </div>
      </div>

      {/* Discreet Footer Security Notice */}
      <div className="relative z-10 mt-8 text-center text-[11px] text-[#777D77] font-mono">
        BLACK SWAN PROTOCOL • STRICT PERIMETER ISOLATION • AES-256 / SHA-256
      </div>
    </div>
  );
};
