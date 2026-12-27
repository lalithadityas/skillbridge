import { useState, useMemo, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  Mail, Lock, User, Building2, GraduationCap,
  Eye, EyeOff, ArrowRight, Phone, RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSlowServerHint } from '@/hooks/useSlowServerHint';
import { useToast } from '@/components/ui/Toast';
import AuthShell from '@/components/shared/AuthShell';
import ServerWakeNotice from '@/components/shared/ServerWakeNotice';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { getDashboardPath } from '@/utils/auth';
import { collegeApi, departmentsApi } from '@/api';

const VALID_ROLES = new Set(['student', 'company', 'college']);

function parseRoleParam(search) {
  const value = new URLSearchParams(search).get('role')?.toLowerCase();
  if (value === 'industry' || value === 'industries') return 'company';
  return VALID_ROLES.has(value) ? value : 'student';
}

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, user } = useAuth();
  const toast = useToast();
  const [role, setRole] = useState(() => parseRoleParam(location.search));
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [colleges, setColleges] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [optionsError, setOptionsError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    collegeId: '',
    departmentId: '',
    yearOfStudy: '3',
  });
  const slowRegister = useSlowServerHint(loading);
  const slowOptions = useSlowServerHint(loadingOptions && role === 'student');

  useEffect(() => {
    setRole(parseRoleParam(location.search));
    setErrors({});
  }, [location.search]);

  const loadOptions = useCallback(async (isCancelled = () => false) => {
    setLoadingOptions(true);
    setOptionsError('');
    const [collegesRes, deptsRes] = await Promise.allSettled([
      collegeApi.getPublic(),
      departmentsApi.getAll(),
    ]);
    if (isCancelled()) return;

    const collegesOk = collegesRes.status === 'fulfilled' && Array.isArray(collegesRes.value);
    if (collegesOk) {
      setColleges(collegesRes.value);
      if (collegesRes.value.length > 0) {
        setForm((prev) => (prev.collegeId ? prev : { ...prev, collegeId: String(collegesRes.value[0].id) }));
      }
    }
    if (deptsRes.status === 'fulfilled' && Array.isArray(deptsRes.value)) {
      setDepartments(deptsRes.value);
    }
    if (!collegesOk) {
      setOptionsError(
        collegesRes.reason?.message ||
          'Unable to load colleges right now. The server may still be waking up.',
      );
    }
    setLoadingOptions(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadOptions(() => cancelled);
    return () => { cancelled = true; };
  }, [loadOptions]);

  const roles = [
    { value: 'student', label: 'Student', icon: GraduationCap },
    { value: 'company', label: 'Company', icon: Building2 },
    { value: 'college', label: 'College', icon: GraduationCap },
  ];

  const passwordStrength = useMemo(() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return Math.min(s, 4);
  }, [form.password]);

  const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['var(--error-500)', 'var(--error-500)', 'var(--warning-500)', 'var(--primary-500)', 'var(--success-500)'];

  const validate = () => {
    const e = {};
    if (!form.name.trim()) {
      e.name = role === 'company' ? 'Company name is required' : role === 'college' ? 'College name is required' : 'Full name is required';
    }
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (role === 'student') {
      if (!form.collegeId) e.collegeId = 'Please select your college';
      if (form.yearOfStudy && (Number(form.yearOfStudy) < 1 || Number(form.yearOfStudy) > 8)) {
        e.yearOfStudy = 'Year of study must be between 1 and 8';
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  if (user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      const registeredUser = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role,
        phone: form.phone.trim() || undefined,
        collegeId: role === 'student' ? form.collegeId : undefined,
        departmentId: role === 'student' && form.departmentId ? form.departmentId : undefined,
        yearOfStudy: role === 'student' && form.yearOfStudy ? Number(form.yearOfStudy) : undefined,
      });
      toast.success('Account created! Welcome to SkillBridge.');
      navigate(getDashboardPath(registeredUser.role || role), { replace: true });
    } catch (error) {
      setErrors({
        ...(error.fieldErrors || {}),
        form: error.message || 'Unable to create your account. Please try again.',
      });
      toast.error(error.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const setField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const nameLabel =
    role === 'company' ? 'Company Name' : role === 'college' ? 'College / Institution Name' : 'Your Name';
  const namePlaceholder =
    role === 'company' ? 'e.g. Acme Systems Pvt Ltd' : role === 'college' ? 'e.g. NIT Trichy' : 'Enter your full name';

  return (
    <AuthShell
      headline={
        <>
          One skill profile,
          <br />
          built for opportunity
        </>
      }
      subtitle="Join students, hiring teams, and placement cells collaborating on transparent skill coverage and campus-wide gap insights."
    >
      <h1 className="font-display text-3xl font-bold tracking-tight text-[#141926]">
        Create your account
      </h1>
      <p className="mt-1.5 mb-5 text-sm text-[#5C6475]">
        Select your role to get started on SkillBridge.
      </p>

      {/* Segmented Role Tabs */}
      <div
        className="mb-5 grid grid-cols-3 gap-1 rounded-xl bg-[#F3F4F6] p-1"
        role="tablist"
        aria-label="Account role"
      >
        {roles.map((r) => {
          const selected = role === r.value;
          return (
            <button
              key={r.value}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setRole(r.value);
                setErrors({});
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5474] ${
                selected
                  ? 'bg-white text-[#141926] shadow-sm'
                  : 'text-[#5C6475] hover:text-[#141926]'
              }`}
            >
              <r.icon size={15} className={selected ? 'text-[#4A5474]' : 'text-slate-400'} />
              <span>{r.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {errors.form && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
            {errors.form}
          </div>
        )}

        <Input
          label={nameLabel}
          name="name"
          icon={role === 'company' ? Building2 : role === 'college' ? GraduationCap : User}
          placeholder={namePlaceholder}
          required
          value={form.name}
          onChange={setField('name')}
          error={errors.name}
        />

        <Input
          label="Your Email"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          required
          value={form.email}
          onChange={setField('email')}
          error={errors.email}
        />

        {role === 'student' && (
          <>
            {loadingOptions && slowOptions.isSlow && (
              <div className="mb-3">
                <ServerWakeNotice
                  compact
                  elapsedSeconds={slowOptions.elapsedSeconds}
                  isVerySlow={slowOptions.isVerySlow}
                />
              </div>
            )}

            {!loadingOptions && optionsError && (
              <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800" role="alert">
                <span>{optionsError}</span>
                <button
                  type="button"
                  onClick={() => loadOptions()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-300 bg-white px-2 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <RefreshCw size={12} aria-hidden="true" />
                  Retry
                </button>
              </div>
            )}

            <Input
              label="Select College"
              name="collegeId"
              type="select"
              required
              disabled={loadingOptions || colleges.length === 0}
              placeholder={loadingOptions ? 'Loading colleges...' : 'Select College'}
              value={form.collegeId}
              onChange={setField('collegeId')}
              error={errors.collegeId}
              options={colleges.map((c) => ({ value: String(c.id), label: c.name }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Department"
                name="departmentId"
                type="select"
                disabled={loadingOptions && departments.length === 0}
                placeholder={loadingOptions ? 'Loading...' : 'Select Department'}
                value={form.departmentId}
                onChange={setField('departmentId')}
                options={departments.map((d) => ({ value: String(d.id), label: `${d.name} (${d.code})` }))}
              />
              <Input
                label="Year of Study"
                name="yearOfStudy"
                type="select"
                value={form.yearOfStudy}
                onChange={setField('yearOfStudy')}
                error={errors.yearOfStudy}
                options={[
                  { value: '1', label: 'Year 1' },
                  { value: '2', label: 'Year 2' },
                  { value: '3', label: 'Year 3' },
                  { value: '4', label: 'Year 4' },
                  { value: '5', label: 'Year 5' },
                ]}
              />
            </div>

            <Input
              label="Phone Number"
              name="phone"
              icon={Phone}
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={setField('phone')}
            />
          </>
        )}

        <div className="relative">
          <Input
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            placeholder="Minimum 8 characters"
            required
            value={form.password}
            onChange={setField('password')}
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

        {form.password && (
          <div className="mb-3">
            <div className="flex gap-1 mb-1">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex-1 h-1 rounded-full"
                  style={{
                    background: i < passwordStrength ? strengthColors[passwordStrength] : '#E5E7EB',
                  }}
                />
              ))}
            </div>
            <span className="text-[11px] font-semibold" style={{ color: strengthColors[passwordStrength] }}>
              {strengthLabels[passwordStrength]}
            </span>
          </div>
        )}

        <Input
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          icon={Lock}
          placeholder="Re-enter password"
          required
          value={form.confirmPassword}
          onChange={setField('confirmPassword')}
          error={errors.confirmPassword}
        />

        {loading && slowRegister.isSlow && (
          <div className="mb-4">
            <ServerWakeNotice
              elapsedSeconds={slowRegister.elapsedSeconds}
              isVerySlow={slowRegister.isVerySlow}
              context="sign-up"
            />
          </div>
        )}

        <div className="mt-5">
          <Button type="submit" fullWidth size="lg" loading={loading} iconRight={ArrowRight}>
            {loading
              ? slowRegister.isSlow
                ? 'Waking up server...'
                : 'Creating account...'
              : 'Get Started'}
          </Button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-[#5C6475]">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[#1E2638] hover:text-[#4A5474] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
