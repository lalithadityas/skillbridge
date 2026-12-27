import { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/Toast';
import AuthShell from '@/components/shared/AuthShell';
import ServerWakeNotice from '@/components/shared/ServerWakeNotice';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useSlowServerHint } from '@/hooks/useSlowServerHint';
import { getDashboardPath, getDisplayName } from '@/utils/auth';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, user, isLoading: authLoading } = useAuth();
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ email: '', password: '' });
  const slowLogin = useSlowServerHint(loading);
  const slowAuthCheck = useSlowServerHint(authLoading);

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F5] px-4">
        <div className="flex w-full max-w-sm flex-col items-center gap-4 text-center">
          <div className="spinner spinner-lg" role="status" aria-label="Checking session" />
          <p className="text-sm font-medium text-[#4E596E]">Checking your session…</p>
          {slowAuthCheck.isSlow && (
            <div className="w-full">
              <ServerWakeNotice
                elapsedSeconds={slowAuthCheck.elapsedSeconds}
                isVerySlow={slowAuthCheck.isVerySlow}
                context="sign-in check"
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  if (user) {
    const redirectPath = new URLSearchParams(location.search).get('redirect') || getDashboardPath(user.role);
    return <Navigate to={redirectPath} replace />;
  }

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      const authenticatedUser = await login({ email: form.email.trim(), password: form.password });
      const redirectTarget = new URLSearchParams(location.search).get('redirect') || getDashboardPath(authenticatedUser.role);
      toast.success(`Welcome back, ${getDisplayName(authenticatedUser)}!`);
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setErrors({
        ...(error.fieldErrors || {}),
        form: error.message || 'Invalid email or password.',
      });
      toast.error(error.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const searchParams = new URLSearchParams(location.search);
  const expired = searchParams.get('expired') === 'true';
  const registered = searchParams.get('registered') === 'true';

  return (
    <AuthShell
      headline={
        <>
          Your skills &amp; career,
          <br />
          always connected
        </>
      }
      subtitle="SkillBridge keeps student skill profiles, hiring pipelines, and campus gap insights flowing together — transparent and always up to date."
    >
      <h1 className="font-display text-3xl font-bold tracking-tight text-[#141926]">
        Welcome back
      </h1>
      <p className="mt-1.5 mb-6 text-sm text-[#5C6475]">
        Sign in to access your SkillBridge workspace.
      </p>

      {expired && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Your session has expired. Please sign in again.
        </div>
      )}

      {registered && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          Registration successful! Please sign in with your credentials.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {errors.form && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
            {errors.form}
          </div>
        )}

        <Input
          label="Your Email"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          required
          value={form.email}
          onChange={(e) => {
            setForm({ ...form, email: e.target.value });
            if (errors.email) setErrors({ ...errors, email: '' });
          }}
          error={errors.email}
        />

        <div className="relative">
          <Input
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            placeholder="Enter your password"
            required
            value={form.password}
            onChange={(e) => {
              setForm({ ...form, password: e.target.value });
              if (errors.password) setErrors({ ...errors, password: '' });
            }}
            error={errors.password}
          />
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-9 text-slate-400 transition-colors hover:text-[#1E2638]"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {loading && slowLogin.isSlow && (
          <div className="mb-4">
            <ServerWakeNotice
              elapsedSeconds={slowLogin.elapsedSeconds}
              isVerySlow={slowLogin.isVerySlow}
              context="sign-in"
            />
          </div>
        )}

        <div className="mt-5">
          <Button type="submit" fullWidth size="lg" loading={loading} iconRight={ArrowRight}>
            {loading
              ? slowLogin.isSlow
                ? 'Waking up server...'
                : 'Signing in...'
              : 'Sign In'}
          </Button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-[#5C6475]">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-semibold text-[#1E2638] hover:text-[#4A5474] hover:underline">
          Create account
        </Link>
      </p>
    </AuthShell>
  );
}
