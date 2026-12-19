import React, { useState, useEffect } from 'react';
import {
  X,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

import { VerifeyeArtefactLoader } from './ui/VerifeyeArtefactLoader';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
}

type ModalFlow = 'login' | 'register' | 'verify_registration' | 'forgot_password' | 'reset_password' | 'verified';

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, initialMode = 'login', onClose }) => {
  const {
    login,
    initiateRegister,
    verifyRegister,
    initiateForgotPassword,
    verifyForgotPassword,
  } = useAuth();

  const [flow, setFlow] = useState<ModalFlow>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setFlow(initialMode);
      setError(null);
      setSuccessMessage(null);
      setOtp('');
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      setFlow('verified');
    } catch (err: any) {
      if (err.message && err.message.includes('verify your email')) {
        setError(err.message);
        setFlow('verify_registration');
      } else {
        setError(err.message || 'Invalid email or password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters in length.');
      return;
    }

    setSubmitting(true);
    try {
      await initiateRegister(email, password);
      setSuccessMessage('A 6-digit confirmation code has been dispatched to your email.');
      setFlow('verify_registration');
      setResendCooldown(60);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!otp || otp.length !== 6) {
      setError('Please enter the full 6-digit verification code.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyRegister(email, otp);
      setFlow('verified');
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please check the code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError(null);
    try {
      await initiateRegister(email, password);
      setSuccessMessage('A fresh verification code was sent to your email.');
      setResendCooldown(60);
    } catch (err: any) {
      setError(err.message || 'Failed to resend code.');
    }
  };

  const handleForgotPasswordInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await initiateForgotPassword(email);
      setSuccessMessage(res.message);
      setFlow('reset_password');
      setResendCooldown(60);
    } catch (err: any) {
      setError(err.message || 'Request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPasswordVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!otp || otp.length !== 6) {
      setError('Please enter the 6-digit code received in your email.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters in length.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyForgotPassword(email, otp, newPassword);
      setSuccessMessage('Password reset successfully. Please sign in with your new password.');
      setFlow('login');
      setPassword('');
    } catch (err: any) {
      setError(err.message || 'Password reset failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role: 'user' | 'enterprise' = 'user') => {
    if (role === 'enterprise') {
      setEmail('ayushman75210@gmail.com');
      setPassword('ZNf-c8rpkVyW84b_92Dtfcew8zgJ6ILv');
    } else {
      setEmail('demo@verifeye.security');
      setPassword('DemoUserPass2026!');
    }
    setFlow('login');
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-md animate-fade-in">
      <div className="glass-panel modal-enter relative w-full max-w-md bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 text-[#E8EAE5]">
        {/* Close Button */}
        {flow !== 'verified' && (
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 rounded-xl text-[#A5AAA4] hover:text-[#E8EAE5] hover:bg-[#1B1D1B] transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {flow === 'verified' ? (
          <div className="py-6 flex flex-col items-center justify-center text-center">
            <VerifeyeArtefactLoader
              state="verified"
              size="standard"
              primaryText="Account Verified"
              secondaryText="Account verified successfully"
              onComplete={onClose}
              autoCompleteDelay={1600}
            />
          </div>
        ) : (
          <>
            {/* Modal Header */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#DFFF72] text-[#080909] flex items-center justify-center font-bold shadow-md shadow-[#DFFF72]/20">
                <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
              </div>
          <div>
            <h2 className="text-lg font-bold text-[#E8EAE5] tracking-tight">
              {flow === 'login' && 'Sign in to VERIFEYE'}
              {flow === 'register' && 'Create Your Account'}
              {flow === 'verify_registration' && 'Verify Your Email'}
              {flow === 'forgot_password' && 'Reset Password'}
              {flow === 'reset_password' && 'Enter Reset Code'}
            </h2>
            <p className="text-xs text-[#777D77]">
              {flow === 'login' && 'Access security reports and continuous monitoring'}
              {flow === 'register' && 'Includes 10 free starter credits each month'}
              {flow === 'verify_registration' && `Code dispatched to ${email}`}
              {flow === 'forgot_password' && 'We will send a 6-digit recovery code'}
              {flow === 'reset_password' && 'Establish your new account password'}
            </p>
          </div>
        </div>

        {/* Feedback Alerts */}
        {error && (
          <div className="p-3 rounded-xl bg-[rgba(248,113,113,0.10)] border border-[rgba(248,113,113,0.25)] text-xs text-[#F87171] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{error}</div>
          </div>
        )}

        {successMessage && (
          <div className="p-3 rounded-xl bg-[rgba(110,231,183,0.10)] border border-[rgba(110,231,183,0.25)] text-xs text-[#6EE7B7] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{successMessage}</div>
          </div>
        )}

        {/* 1. SIGN IN FORM */}
        {flow === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A5AAA4] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs sm:text-sm text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden focus:border-[#DFFF72]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#A5AAA4]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => { setFlow('forgot_password'); setError(null); }}
                  className="text-[11px] font-semibold text-[#DFFF72] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs sm:text-sm text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden focus:border-[#DFFF72]"
                />
              </div>
            </div>

            <Button type="submit" disabled={submitting} className="w-full h-10 sm:h-11 font-bold" size="md">
              <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>

            {/* Quick Demo Credentials */}
            <div className="pt-2 border-t border-[rgba(232,234,229,0.06)] space-y-2">
              <div className="flex items-center justify-between text-xs text-[#777D77]">
                <span className="text-[11px] text-[#777D77] font-medium">Pre-fill:</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo('user')}
                    className="px-2 py-1 rounded-md bg-[#1B1D1B] text-[11px] font-semibold text-[#A5AAA4] hover:bg-[#252725] hover:text-[#E8EAE5] border border-[rgba(232,234,229,0.08)] transition-colors"
                  >
                    Demo User
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('enterprise')}
                    className="px-2 py-1 rounded-md bg-[rgba(223,255,114,0.10)] text-[11px] font-semibold text-[#DFFF72] hover:bg-[rgba(223,255,114,0.20)] border border-[rgba(223,255,114,0.25)] transition-colors"
                  >
                    Enterprise Demo
                  </button>
                </div>
              </div>
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    window.location.hash = 'ops-governance-ctrl-x994b';
                  }}
                  className="text-[11px] text-[#777D77] hover:text-[#DFFF72] transition-colors font-mono font-medium"
                >
                  SecOps Admin Portal &rarr;
                </button>
              </div>
            </div>

            <div className="text-center pt-2">
              <p className="text-xs text-[#777D77]">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setFlow('register'); setError(null); }}
                  className="font-bold text-[#DFFF72] hover:underline"
                >
                  Create Account
                </button>
              </p>
            </div>
          </form>
        )}

        {/* 2. REGISTRATION INITIATE FORM */}
        {flow === 'register' && (
          <form onSubmit={handleRegisterInitiate} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#A5AAA4] mb-1">
                Work / Personal Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden focus:border-[#DFFF72]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#A5AAA4] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden focus:border-[#DFFF72]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#A5AAA4] mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden focus:border-[#DFFF72]"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] text-[11px] text-[#777D77] leading-relaxed">
              We will send a 6-digit confirmation code via secure SMTP email to activate your account.
            </div>

            <Button type="submit" disabled={submitting} className="w-full" size="md">
              <span>{submitting ? 'Sending Code...' : 'Send Verification Code'}</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>

            <div className="text-center pt-2">
              <p className="text-xs text-[#777D77]">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setFlow('login'); setError(null); }}
                  className="font-bold text-[#DFFF72] hover:underline"
                >
                  Sign In
                </button>
              </p>
            </div>
          </form>
        )}

        {/* 3. VERIFY REGISTRATION OTP FORM */}
        {flow === 'verify_registration' && (
          <form onSubmit={handleRegisterVerify} className="space-y-4">
            <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-[#777D77] font-semibold uppercase">Verifying Email</span>
                <p className="font-bold text-[#E8EAE5] truncate max-w-[200px]">{email}</p>
              </div>
              <button
                type="button"
                onClick={() => setFlow('register')}
                className="text-xs font-semibold text-[#DFFF72] hover:underline"
              >
                Change
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#A5AAA4] mb-1">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full pl-9 pr-3 py-3 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-center font-mono font-black text-lg tracking-[0.3em] text-[#E8EAE5] focus:outline-hidden focus:border-[#DFFF72]"
                />
              </div>
              <p className="text-[11px] text-[#777D77] mt-1">
                Code expires in 10 minutes. Single-use only.
              </p>
            </div>

            <Button type="submit" disabled={submitting || otp.length !== 6} className="w-full" size="md">
              <span>{submitting ? 'Activating Account...' : 'Verify & Enter Dashboard'}</span>
              <CheckCircle2 className="w-4 h-4 ml-1.5" />
            </Button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => { setFlow('login'); setError(null); }}
                className="text-[#777D77] hover:text-[#E8EAE5]"
              >
                Back to Sign In
              </button>

              <button
                type="button"
                disabled={resendCooldown > 0}
                onClick={handleResendOtp}
                className="text-[#DFFF72] font-semibold disabled:text-[#777D77] disabled:cursor-not-allowed hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}</span>
              </button>
            </div>
          </form>
        )}

        {/* 4. FORGOT PASSWORD INITIATE FORM */}
        {flow === 'forgot_password' && (
          <form onSubmit={handleForgotPasswordInitiate} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#A5AAA4] mb-1">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden focus:border-[#DFFF72]"
                />
              </div>
              <p className="text-[11px] text-[#777D77] mt-1">
                Enter your account email to receive a secure single-use recovery code.
              </p>
            </div>

            <Button type="submit" disabled={submitting} className="w-full" size="md">
              <span>{submitting ? 'Dispatching Code...' : 'Send Recovery Code'}</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => { setFlow('login'); setError(null); }}
                className="text-xs font-semibold text-[#777D77] hover:text-[#E8EAE5]"
              >
                Return to Sign In
              </button>
            </div>
          </form>
        )}

        {/* 5. RESET PASSWORD COMPLETE FORM */}
        {flow === 'reset_password' && (
          <form onSubmit={handleResetPasswordVerify} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#A5AAA4] mb-1">
                6-Digit Recovery Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-center font-mono font-bold text-base tracking-widest text-[#E8EAE5] focus:outline-hidden focus:border-[#DFFF72]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#A5AAA4] mb-1">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden focus:border-[#DFFF72]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#A5AAA4] mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden focus:border-[#DFFF72]"
                />
              </div>
            </div>

            <Button type="submit" disabled={submitting || otp.length !== 6} className="w-full" size="md">
              <span>{submitting ? 'Resetting Password...' : 'Save New Password & Sign In'}</span>
              <CheckCircle2 className="w-4 h-4 ml-1.5" />
            </Button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => { setFlow('login'); setError(null); }}
                className="text-xs font-semibold text-[#777D77] hover:text-[#E8EAE5]"
              >
                Cancel and Return to Sign In
              </button>
            </div>
          </form>
        )}
          </>
        )}
      </div>
    </div>
  );
};
