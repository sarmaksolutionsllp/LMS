
import { useState, type FormEvent } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import type { FirebaseError } from 'firebase/app';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';

import SEO from './SEO';
import Logo from './components/Logo';
import { useAuth } from './lib/AuthContext';
import { auth, getConfiguredAuth } from './lib/firebase';
import {
  loginWithEmail,
  registerWithEmail,
  resetPassword,
  resendVerificationEmail,
} from './lib/firebaseAuth';

type AuthMode = 'login' | 'register' | 'forgot';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = (
    location.state as {
      from?: { pathname?: string; search?: string };
    } | null
  )?.from;

  const destination = from
    ? `${from.pathname || '/dashboard'}${from.search || ''}`
    : '/dashboard';

  function clearMessages() {
    setMessage('');
    setError('');
  }

  function getErrorMessage(err: unknown): string {
    const code = (err as FirebaseError)?.code;

    switch (code) {
      case 'auth/email-already-in-use':
        return 'An account already exists with this email. Please sign in.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Your password must contain at least 6 characters.';
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Incorrect email or password.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Check your internet connection.';
      case 'auth/operation-not-allowed':
        return 'Enable Email/Password sign-in in Firebase Authentication.';
      case 'auth/unauthorized-domain':
        return 'This domain is not authorized in Firebase Authentication.';
      case 'auth/invalid-action-code':
      case 'auth/expired-action-code':
        return 'This link is invalid or expired. Request a new email.';
      default:
        return err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.';
    }
  }

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    clearMessages();

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (password.length < 6) {
      setError('Your password must contain at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await registerWithEmail(name.trim(), email.trim(), password);

      setMessage(
        'Your account has been created. Check your inbox and click the verification link before signing in.'
      );

      setMode('login');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const signedInUser = await loginWithEmail(
        email.trim(),
        password
      );

      if (!signedInUser.emailVerified) {
        await signOut(getConfiguredAuth());
        setError('Please verify your email before signing in.');
        return;
      }

      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    clearMessages();

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);

    try {
      await resetPassword(email.trim());

      setMessage(
        'If an account exists for this email, a password reset email has been sent.'
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    clearMessages();

    if (!email.trim() || !password) {
      setError('Enter your email and password first.');
      return;
    }

    setLoading(true);

    try {
      const credential = await signInWithEmailAndPassword(
        getConfiguredAuth(),
        email.trim(),
        password
      );

      if (credential.user.emailVerified) {
        await signOut(getConfiguredAuth());
        setMessage('Your email is already verified. You can sign in.');
        return;
      }

      await resendVerificationEmail(credential.user);
      await signOut(getConfiguredAuth());

      setMessage(
        'A new verification email has been sent. Check your inbox and spam folder.'
      );
    } catch (err) {
      setError(getErrorMessage(err));

      if (auth?.currentUser) {
        await signOut(auth).catch(() => undefined);
      }
    } finally {
      setLoading(false);
    }
  }

  // Wait until Firebase has finished checking the existing session.
  if (authLoading) {
    return (
      <div className="brand-page flex min-h-screen items-center justify-center text-white">
        <p className="text-white/70">Checking your sign-in status...</p>
      </div>
    );
  }

  // Redirect already verified users without an effect or hidden button.
  if (user?.emailVerified) {
    return <Navigate to={destination} replace />;
  }

  return (
    <div className="brand-page min-h-screen text-white">
      <SEO
        title="Learner Login - SARMAK Learning Portal"
        description="Register or sign in to the SARMAK Learning Portal using email verification."
        keywords="SARMAK login, email verification, learning dashboard"
      />

      <div className="mx-auto max-w-4xl px-6 py-24">
        <header className="relative mb-6">
          <div className="flex items-center justify-center gap-3">
            <Logo className="h-12 w-auto" />

            <div className="hidden sm:block">
              <span className="text-xl font-bold tracking-wider">
                SARMAK{' '}
                <span className="bg-gradient-to-r from-emerald-400 via-lime-300 to-emerald-500 bg-clip-text text-transparent">
                  Learning Portal
                </span>
              </span>

              <span className="block text-xs tracking-wide text-[#f5a044]">
                Learn what industry needs
              </span>
            </div>
          </div>

          <Link
            to="/"
            className="btn-outline absolute right-0 top-0 hidden items-center gap-2 sm:inline-flex"
          >
            HOME
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            to="/"
            aria-label="Return home"
            className="absolute right-2 top-2 inline-flex items-center justify-center rounded-md bg-white/5 p-2 text-white/80 hover:bg-white/10 sm:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </header>

        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-10 shadow-2xl backdrop-blur-xl">
          <div className="mb-6">
            <span className="text-gold text-sm uppercase tracking-widest">
              Learner Account
            </span>

            <h1 className="mt-2 text-3xl font-black">
              {mode === 'register'
                ? 'Create your account'
                : mode === 'forgot'
                  ? 'Reset your password'
                  : 'Sign in with your email'}
            </h1>

            <p className="mt-2 max-w-2xl text-white/70">
              {mode === 'register'
                ? 'Register with your email and verify it to access the learning portal.'
                : mode === 'forgot'
                  ? 'Receive an email with a link to reset your password.'
                  : 'Sign in with your registered email and password after verifying your email address.'}
            </p>
          </div>

          {message && (
            <div
              role="status"
              className="mb-6 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-emerald-100"
            >
              {message}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-red-100"
            >
              {error}
            </div>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-6">
              <div>
                <label htmlFor="register-name" className="block text-sm text-white/70">
                  Full Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className="mt-3 w-full rounded-3xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-gold"
                />
              </div>

              <div>
                <label htmlFor="register-email" className="block text-sm text-white/70">
                  Email Address
                </label>
                <input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="mt-3 w-full rounded-3xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-gold"
                />
              </div>

              <div>
                <label htmlFor="register-password" className="block text-sm text-white/70">
                  Password
                </label>
                <input
                  id="register-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  className="mt-3 w-full rounded-3xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-gold"
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm text-white/70">
                  Confirm Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                  className="mt-3 w-full rounded-3xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-gold"
                />
              </div>

              <button
                className="btn-primary inline-flex w-full items-center justify-center gap-2 disabled:opacity-50"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Creating account...' : 'Create Account'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label htmlFor="login-email" className="block text-sm text-white/70">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="mt-3 w-full rounded-3xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-gold"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm text-white/70">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="mt-3 w-full rounded-3xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-gold"
                />
              </div>

              <button
                className="btn-primary inline-flex w-full items-center justify-center gap-2 disabled:opacity-50"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={handleResendVerification}
                disabled={loading}
                className="btn-outline w-full disabled:opacity-50"
              >
                Resend verification email
              </button>

              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setMode('forgot');
                }}
                className="w-full text-sm text-gold hover:text-white"
              >
                Forgot password?
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-6">
              <div>
                <label htmlFor="forgot-email" className="block text-sm text-white/70">
                  Email Address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="mt-3 w-full rounded-3xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-gold"
                />
              </div>

              <button
                className="btn-primary w-full disabled:opacity-50"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Sending email...' : 'Send Password Reset Email'}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-white/10 pt-6 text-center text-sm text-white/60">
            {mode === 'register' ? (
              <>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => {
                    clearMessages();
                    setMode('login');
                  }}
                  className="text-gold hover:text-white"
                >
                  Sign in
                </button>
              </>
            ) : mode === 'forgot' ? (
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setMode('login');
                }}
                className="text-gold hover:text-white"
              >
                Back to sign in
              </button>
            ) : (
              <>
                New learner?{' '}
                <button
                  type="button"
                  onClick={() => {
                    clearMessages();
                    setMode('register');
                  }}
                  className="text-gold hover:text-white"
                >
                  Create an account
                </button>
              </>
            )}
          </div>

          <p className="mt-4 text-center text-sm text-white/60">
            Email verification is required before accessing protected learning
            pages.
          </p>

          <p className="mt-4 text-center text-sm text-white/60">
            <Link to="/" className="text-gold hover:text-white">
              Return to Home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
