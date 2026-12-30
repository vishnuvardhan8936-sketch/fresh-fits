import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowLeft, Mail, KeyRound, Info } from 'lucide-react';
import { toast } from 'sonner';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const { login, resetPassword, isAuthenticated, isDemoMode, adminEmail } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(isDemoMode ? adminEmail : '');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success('Welcome back to Fresh Fits Studio');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err?.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.error('Enter your owner email address first.');
      return;
    }
    try {
      const res = await resetPassword(email);
      if (res.mode === 'demo') {
        toast.info('Demo Mode: use any password with 6+ characters for the owner email.');
      } else {
        toast.success('Password reset email sent. Check your inbox.');
      }
    } catch (err) {
      toast.error(err?.message || 'Could not send reset email.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFAF8] flex flex-col justify-center px-4 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <BrandLogo variant="primary" size="lg" animated showTagline />
          </Link>
        </div>

        {isDemoMode && (
          <div className="p-4 rounded-2xl bg-[#F3EFEA] border border-[#EAE5DF] flex items-start gap-3 text-xs text-[#2C302E]">
            <Info className="w-4 h-4 text-[#4A6B5D] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Local Demo Mode Active</p>
              <p className="mt-0.5 text-[#6B726E] leading-relaxed">
                Firebase environment keys are not configured. Sign in with{' '}
                <code className="font-mono text-[#2C302E]">{adminEmail}</code> and any 6+
                character password to manage local demo data.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-[#EAE5DF] shadow-card p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#4A6B5D]">
            <Lock className="w-3.5 h-3.5" />
            Owner Portal
          </div>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-[#2C302E]">
            Store Administration
          </h1>
          <p className="mt-1 text-sm text-[#6B726E]">
            Authorized Fresh Fits owner access only.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-[#C07A60]/10 border border-[#C07A60]/30 text-xs text-[#2C302E]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#2C302E] mb-1.5">
                Owner Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B726E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@freshfits.in"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm text-[#2C302E] focus:outline-none focus:border-[#4A6B5D]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-[#2C302E]">Password</label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-medium text-[#4A6B5D] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#6B726E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm text-[#2C302E] focus:outline-none focus:border-[#4A6B5D]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#4A6B5D] hover:bg-[#3A554A] disabled:opacity-60 text-white text-sm font-medium transition-colors shadow-soft"
            >
              {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B726E] hover:text-[#2C302E]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
