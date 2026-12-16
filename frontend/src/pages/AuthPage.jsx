import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
  Wallet,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import HeroDashboardPreview from '../components/HeroDashboardPreview';
import LandingSections from '../components/LandingSections';
import {
  getGoogleOAuthUrl,
  loginUser,
  registerUser,
  requestPasswordReset,
} from '../services/authService';

const CURRENCY_OPTIONS = [
  { code: 'INR', symbol: '₹', label: 'INR (₹) — Indian Rupee' },
  { code: 'USD', symbol: '$', label: 'USD ($) — US Dollar' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) — Euro' },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Evaluates password strength across length, case mix, digits, and special chars.
 */
function evaluatePasswordStrength(password) {
  if (!password) {
    return {
      score: 0,
      label: '',
      colorClass: 'bg-slate-800',
      textClass: 'text-slate-400',
      checks: {
        length: false,
        uppercase: false,
        number: false,
        special: false,
      },
    };
  }

  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password) && /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  if (password.length < 6 || passedCount <= 1) {
    return {
      score: 1,
      label: 'Weak',
      colorClass: 'bg-rose-500',
      textClass: 'text-rose-400',
      checks,
    };
  }

  if (passedCount <= 3) {
    return {
      score: 2,
      label: 'Medium',
      colorClass: 'bg-amber-400',
      textClass: 'text-amber-300',
      checks,
    };
  }

  return {
    score: 3,
    label: 'Strong',
    colorClass: 'bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500',
    textClass: 'text-cyan-300',
    checks,
  };
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

/**
 * Forgot Password Modal Triggered from Login View
 */
function ForgotPasswordModal({ isOpen, onClose, initialEmail = '' }) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSentMessage('');

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSending(true);
    try {
      const res = await requestPasswordReset(email);
      setSentMessage(
        res.message ||
          'If an account exists for that email, a password reset link has been sent.'
      );
    } catch (err) {
      setError(err.message || 'Could not send reset link. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-password-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-blue-500/30 bg-slate-900/95 p-6 shadow-[0_0_40px_-10px_rgba(56,189,248,0.4)] backdrop-blur-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="forgot-password-title"
              className="text-lg font-semibold text-white"
            >
              Reset your password
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Enter your account email and we&apos;ll send secure reset
              instructions.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close password reset modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {sentMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-sm text-emerald-300"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{sentMessage}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="reset-email"
              className="mb-1.5 block text-sm font-medium text-slate-300"
            >
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="you@domain.com"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/75 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
                autoComplete="email"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSending}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-4 py-2 text-sm font-bold text-slate-950 drop-shadow-[0_0_12px_rgba(56,189,248,0.4)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSending ? 'Sending...' : 'Send reset link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Budgetify SaaS Landing + 60/40 Hero Authentication Page
 * @param {Object} props
 * @param {Function} [props.onAuthSuccess] - Optional callback invoked with API response after login/signup.
 * @param {'login'|'signup'} [props.defaultMode='login'] - Initial active tab.
 */
export default function AuthPage({ onAuthSuccess, defaultMode = 'login' }) {
  const [mode, setMode] = useState(defaultMode);

  // Login state
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });

  // Sign-Up state
  const [signupData, setSignupData] = useState({
    fullName: '',
    email: '',
    primaryCurrency: 'INR',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });

  // UI & feedback state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [authCardHighlighted, setAuthCardHighlighted] = useState(false);

  const authCardRef = useRef(null);
  const emailInputRef = useRef(null);
  const fullNameInputRef = useRef(null);

  const isLogin = mode === 'login';

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(signupData.password),
    [signupData.password]
  );

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setErrors({});
    setTouched({});
    setAlert(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  /**
   * Called by Navbar "Log in" / "Get Started" or CTA buttons to scroll to,
   * highlight, and focus the right-side auth card.
   */
  const handleFocusAuth = (targetMode = 'login') => {
    switchMode(targetMode);
    if (authCardRef.current) {
      authCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setAuthCardHighlighted(true);
    setTimeout(() => setAuthCardHighlighted(false), 1400);
    setTimeout(() => {
      if (targetMode === 'signup' && fullNameInputRef.current) {
        fullNameInputRef.current.focus({ preventScroll: true });
      } else if (emailInputRef.current) {
        emailInputRef.current.focus({ preventScroll: true });
      }
    }, 350);
  };

  // Field-level validators
  const validateLogin = (data) => {
    const nextErrors = {};
    if (!EMAIL_REGEX.test(data.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!data.password) {
      nextErrors.password = 'Password is required.';
    }
    return nextErrors;
  };

  const validateSignup = (data) => {
    const nextErrors = {};
    if (data.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!EMAIL_REGEX.test(data.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const strength = evaluatePasswordStrength(data.password);
    if (data.password.length < 8 || strength.score < 2) {
      nextErrors.password =
        'Use at least 8 characters with a mix of letters, numbers, or symbols.';
    }
    if (data.confirmPassword !== data.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!data.acceptedTerms) {
      nextErrors.acceptedTerms =
        'You must accept the Terms of Service & Privacy Policy.';
    }
    return nextErrors;
  };

  const handleFieldBlur = (fieldName) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    const validationErrors = isLogin
      ? validateLogin(loginData)
      : validateSignup(signupData);
    setErrors(validationErrors);
  };

  const handleLoginChange = (field, value) => {
    const updated = { ...loginData, [field]: value };
    setLoginData(updated);
    if (touched[field] || errors[field]) {
      setErrors(validateLogin(updated));
    }
  };

  const handleSignupChange = (field, value) => {
    const updated = { ...signupData, [field]: value };
    setSignupData(updated);
    if (touched[field] || errors[field] || field === 'password') {
      setErrors(validateSignup(updated));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    const validationErrors = isLogin
      ? validateLogin(loginData)
      : validateSignup(signupData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const allTouched = Object.keys(validationErrors).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {}
      );
      setTouched((prev) => ({ ...prev, ...allTouched }));
      return;
    }

    setIsSubmitting(true);
    try {
      const response = isLogin
        ? await loginUser(loginData)
        : await registerUser(signupData);

      setAlert({
        type: 'success',
        message: isLogin
          ? 'Signed in successfully. Redirecting to your Budgetify dashboard...'
          : 'Account created successfully! Initializing your Budgetify workspace...',
      });

      if (typeof onAuthSuccess === 'function') {
        onAuthSuccess(response, mode);
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message:
          err.message ||
          (isLogin
            ? 'Invalid credentials. Please check your email and password.'
            : 'Unable to create account. Please review your details.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleContinue = () => {
    window.location.assign(getGoogleOAuthUrl());
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#050505] text-slate-100">
      {/* Deep Rich Black & Glowing Blue Ambient Background */}
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_#0A0F1C_0%,_#050505_65%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -top-32 left-1/4 h-[460px] w-[520px] rounded-full bg-blue-600/20 blur-[140px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-1/3 right-[-8%] h-[420px] w-[420px] rounded-full bg-cyan-400/15 blur-[140px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed bottom-[-12%] left-[-6%] h-[360px] w-[360px] rounded-full bg-blue-700/15 blur-[130px]"
        aria-hidden="true"
      />

      {/* Sticky Top SaaS Navigation Bar */}
      <Navbar onFocusAuth={handleFocusAuth} />

      {/* Hero Section: 60% Left Showcase / 40% Right Auth Card */}
      <section
        id="hero-top"
        className="relative z-10 mx-auto max-w-7xl px-4 pt-10 pb-14 sm:px-6 lg:px-8 lg:pt-14 lg:pb-20"
      >
        <div className="grid items-center gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
          {/* Left Side (~60%): Brand Headline, Quote & Animated Live Dashboard Visual */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
                <Wallet className="h-3.5 w-3.5" />
                <span>Smart Personal Finance OS</span>
              </div>

              <h1 className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_22px_rgba(34,211,238,0.45)] sm:text-5xl lg:text-6xl">
                Budgetify
              </h1>

              <p className="max-w-2xl text-base leading-relaxed font-medium text-slate-200 sm:text-xl">
                &ldquo;Master your money, shape your future &mdash; every rupee saved
                is freedom earned.&rdquo;
              </p>

              <p className="max-w-xl text-sm leading-relaxed text-slate-400">
                Track cash, bank accounts, UPI spends, and goal vaults in one real-time
                command center designed to turn everyday habits into lasting wealth.
              </p>
            </div>

            {/* Animated Live Money-Management Visual */}
            <HeroDashboardPreview
              currencyCode={isLogin ? 'INR' : signupData.primaryCurrency}
            />
          </div>

          {/* Right Side (~40%): Glassmorphism Login / Sign-Up Card */}
          <div
            ref={authCardRef}
            id="auth-card"
            className={`w-full rounded-2xl border bg-slate-900/85 p-6 backdrop-blur-md transition-all duration-500 sm:p-8 ${
              authCardHighlighted
                ? 'border-cyan-300 shadow-[0_0_45px_rgba(34,211,238,0.45)] ring-2 ring-cyan-400/40'
                : 'border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.2)]'
            }`}
          >
            {/* Smooth Mode Switcher Tabs */}
            <div
              className="relative grid grid-cols-2 rounded-xl border border-blue-500/20 bg-slate-950/85 p-1"
              role="tablist"
              aria-label="Authentication mode"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 shadow-[0_0_18px_rgba(56,189,248,0.45)] transition-transform duration-200 ease-out ${
                  isLogin ? 'translate-x-0' : 'translate-x-full'
                }`}
              />
              <button
                type="button"
                role="tab"
                aria-selected={isLogin}
                onClick={() => switchMode('login')}
                className={`relative z-10 rounded-lg py-2 text-sm font-bold transition-colors ${
                  isLogin
                    ? 'text-slate-950'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isLogin}
                onClick={() => switchMode('signup')}
                className={`relative z-10 rounded-lg py-2 text-sm font-bold transition-colors ${
                  !isLogin
                    ? 'text-slate-950'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Card Heading */}
            <div className="mt-5">
              <h2 className="text-xl font-bold tracking-tight text-white">
                {isLogin ? 'Welcome back' : 'Create your Budgetify account'}
              </h2>
              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                {isLogin
                  ? 'Sign in to track cash flow, budgets, and savings goals.'
                  : 'Start building smarter wealth habits in under a minute.'}
              </p>
            </div>

            {/* Toast / Banner Alert */}
            {alert && (
              <div
                role="alert"
                className={`mt-4 flex items-start justify-between gap-3 rounded-xl border p-3.5 text-sm ${
                  alert.type === 'success'
                    ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-rose-400/30 bg-rose-500/10 text-rose-300'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {alert.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <span>{alert.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAlert(null)}
                  className="rounded p-0.5 opacity-75 transition hover:opacity-100"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Google OAuth Button */}
            <div className="mt-5">
              <button
                type="button"
                onClick={handleGoogleContinue}
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-700/90 bg-slate-950/70 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-blue-400/50 hover:bg-slate-800/80 focus:ring-2 focus:ring-cyan-400/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                <GoogleIcon />
                <span>Continue with Google</span>
              </button>

              <div className="relative my-5 flex items-center">
                <div className="flex-grow border-t border-slate-800" />
                <span className="mx-3 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
                  or with email
                </span>
                <div className="flex-grow border-t border-slate-800" />
              </div>
            </div>

            {/* Authentication Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Sign Up: Full Name */}
              {!isLogin && (
                <div>
                  <label
                    htmlFor="signup-fullname"
                    className="mb-1.5 block text-sm font-medium text-slate-300"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      ref={fullNameInputRef}
                      id="signup-fullname"
                      type="text"
                      value={signupData.fullName}
                      onChange={(e) => handleSignupChange('fullName', e.target.value)}
                      onBlur={() => handleFieldBlur('fullName')}
                      placeholder="Aarav Mehta"
                      autoComplete="name"
                      aria-invalid={Boolean(touched.fullName && errors.fullName)}
                      className={`w-full rounded-xl border bg-slate-950/75 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition focus:ring-2 focus:outline-none ${
                        touched.fullName && errors.fullName
                          ? 'border-rose-500/80 focus:border-rose-400 focus:ring-rose-500/20'
                          : 'border-slate-700/80 focus:border-cyan-400 focus:ring-cyan-400/20'
                      }`}
                    />
                  </div>
                  {touched.fullName && errors.fullName && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.fullName}</p>
                  )}
                </div>
              )}

              {/* Email Address */}
              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-sm font-medium text-slate-300"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    ref={emailInputRef}
                    id="auth-email"
                    type="email"
                    value={isLogin ? loginData.email : signupData.email}
                    onChange={(e) =>
                      isLogin
                        ? handleLoginChange('email', e.target.value)
                        : handleSignupChange('email', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('email')}
                    placeholder="name@example.com"
                    autoComplete="email"
                    aria-invalid={Boolean(touched.email && errors.email)}
                    className={`w-full rounded-xl border bg-slate-950/75 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition focus:ring-2 focus:outline-none ${
                      touched.email && errors.email
                        ? 'border-rose-500/80 focus:border-rose-400 focus:ring-rose-500/20'
                        : 'border-slate-700/80 focus:border-cyan-400 focus:ring-cyan-400/20'
                    }`}
                  />
                </div>
                {touched.email && errors.email && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
                )}
              </div>

              {/* Sign Up: Primary Currency Selector */}
              {!isLogin && (
                <div>
                  <label
                    htmlFor="signup-currency"
                    className="mb-1.5 block text-sm font-medium text-slate-300"
                  >
                    Primary Currency
                  </label>
                  <div className="relative">
                    <Globe className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <select
                      id="signup-currency"
                      value={signupData.primaryCurrency}
                      onChange={(e) =>
                        handleSignupChange('primaryCurrency', e.target.value)
                      }
                      className="w-full appearance-none rounded-xl border border-slate-700/80 bg-slate-950/75 py-2.5 pr-9 pl-10 text-sm text-white transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
                    >
                      {CURRENCY_OPTIONS.map((currency) => (
                        <option
                          key={currency.code}
                          value={currency.code}
                          className="bg-slate-900 text-white"
                        >
                          {currency.label}
                        </option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-slate-400">
                      ▼
                    </span>
                  </div>
                </div>
              )}

              {/* Password Input + Eye Toggle */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block text-sm font-medium text-slate-300"
                  >
                    Password
                  </label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => setIsForgotOpen(true)}
                      className="text-xs font-semibold text-cyan-300 transition hover:text-cyan-200 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>

                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={isLogin ? loginData.password : signupData.password}
                    onChange={(e) =>
                      isLogin
                        ? handleLoginChange('password', e.target.value)
                        : handleSignupChange('password', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('password')}
                    placeholder={isLogin ? 'Enter your password' : 'Create a strong password'}
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                    aria-invalid={Boolean(touched.password && errors.password)}
                    className={`w-full rounded-xl border bg-slate-950/75 py-2.5 pr-11 pl-10 text-sm text-white placeholder-slate-500 transition focus:ring-2 focus:outline-none ${
                      touched.password && errors.password
                        ? 'border-rose-500/80 focus:border-rose-400 focus:ring-rose-500/20'
                        : 'border-slate-700/80 focus:border-cyan-400 focus:ring-cyan-400/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-800 hover:text-cyan-300"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {touched.password && errors.password && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.password}</p>
                )}

                {/* Sign Up: Real-Time Password Strength Meter */}
                {!isLogin && signupData.password && (
                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Password strength</span>
                      <span className={`font-semibold ${passwordStrength.textClass}`}>
                        {passwordStrength.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[1, 2, 3].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full transition-all duration-200 ${
                            passwordStrength.score >= step
                              ? passwordStrength.colorClass
                              : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Include 8+ characters, upper &amp; lowercase letters, a number,
                      and a symbol.
                    </p>
                  </div>
                )}
              </div>

              {/* Sign Up: Confirm Password */}
              {!isLogin && (
                <div>
                  <label
                    htmlFor="signup-confirm-password"
                    className="mb-1.5 block text-sm font-medium text-slate-300"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      id="signup-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={signupData.confirmPassword}
                      onChange={(e) =>
                        handleSignupChange('confirmPassword', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('confirmPassword')}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      aria-invalid={Boolean(
                        touched.confirmPassword && errors.confirmPassword
                      )}
                      className={`w-full rounded-xl border bg-slate-950/75 py-2.5 pr-11 pl-10 text-sm text-white placeholder-slate-500 transition focus:ring-2 focus:outline-none ${
                        touched.confirmPassword && errors.confirmPassword
                          ? 'border-rose-500/80 focus:border-rose-400 focus:ring-rose-500/20'
                          : 'border-slate-700/80 focus:border-cyan-400 focus:ring-cyan-400/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-800 hover:text-cyan-300"
                      aria-label={
                        showConfirmPassword
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {touched.confirmPassword && errors.confirmPassword && (
                    <p className="mt-1.5 text-xs text-rose-400">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
              )}

              {/* Login: Remember me | Sign Up: Terms & Privacy Checkbox */}
              {isLogin ? (
                <div className="flex items-center justify-between pt-0.5">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
                    <input
                      type="checkbox"
                      checked={loginData.rememberMe}
                      onChange={(e) =>
                        handleLoginChange('rememberMe', e.target.checked)
                      }
                      className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-cyan-400 focus:ring-cyan-400/40"
                    />
                    <span>Remember me on this device</span>
                  </label>
                </div>
              ) : (
                <div className="pt-0.5">
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-300">
                    <input
                      type="checkbox"
                      checked={signupData.acceptedTerms}
                      onChange={(e) =>
                        handleSignupChange('acceptedTerms', e.target.checked)
                      }
                      onBlur={() => handleFieldBlur('acceptedTerms')}
                      className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-950 text-cyan-400 focus:ring-cyan-400/40"
                    />
                    <span>
                      I agree to the{' '}
                      <a
                        href="/terms"
                        className="font-semibold text-cyan-300 hover:underline"
                      >
                        Terms of Service
                      </a>{' '}
                      and{' '}
                      <a
                        href="/privacy"
                        className="font-semibold text-cyan-300 hover:underline"
                      >
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </label>
                  {touched.acceptedTerms && errors.acceptedTerms && (
                    <p className="mt-1 text-xs text-rose-400">
                      {errors.acceptedTerms}
                    </p>
                  )}
                </div>
              )}

              {/* Primary Shiny Blue & Cyan Gradient Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 px-4 py-3 text-sm font-bold text-slate-950 drop-shadow-[0_0_16px_rgba(56,189,248,0.45)] transition hover:brightness-110 focus:ring-2 focus:ring-cyan-300/60 focus:ring-offset-2 focus:ring-offset-slate-900 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
                    <span>
                      {isLogin ? 'Authenticating...' : 'Creating your account...'}
                    </span>
                  </>
                ) : (
                  <>
                    <span>{isLogin ? 'Sign In to Budgetify' : 'Create Free Account'}</span>
                    <ArrowRight className="h-4 w-4 text-slate-950" />
                  </>
                )}
              </button>
            </form>

            {/* Subtle Security Footer */}
            <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-800/80 pt-4 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
              <span>256-bit TLS &amp; bcrypt-hardened authentication</span>
            </div>
          </div>
        </div>
      </section>

      {/* Scroll-Down SaaS Sections (#features, #wallet, #finance-hub, #help + Footer) */}
      <LandingSections onFocusAuth={handleFocusAuth} />

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        initialEmail={loginData.email}
      />
    </div>
  );
}
