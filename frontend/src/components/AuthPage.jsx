import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Microscope,
  ShieldCheck,
  Stethoscope,
  User,
} from 'lucide-react';
import { apiFetch } from '../utils/api';
import { setAuthToken } from '../utils/authStorage';

const ROLES = [
  'Medical Researcher',
  'Medical Student',
  'Physician-Scientist',
  'Clinical Epidemiologist',
  'Healthcare Professional',
  'Pharmacologist / Biostatistician',
];

export default function AuthPage({
  initialMode = 'login',
  bannerMessage = '',
  hasPendingQuery = false,
  onAuthSuccess,
  onBackHome,
}) {
  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Medical Researcher');
  const [institution, setInstitution] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleConfig, setGoogleConfig] = useState({ googleEnabled: false, googleClientId: null });
  const [showGoogleSetupHint, setShowGoogleSetupHint] = useState(false);

  const googleBtnRef = useRef(null);

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  useEffect(() => {
    const envClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || null;
    fetchConfigAndInit();
    function fetchConfigAndInit() {
      apiFetch('/api/auth/config')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const resolvedId = data?.googleClientId || envClientId;
          setGoogleConfig({
            googleEnabled: Boolean(resolvedId),
            googleClientId: resolvedId,
          });
        })
        .catch(() => {
          if (envClientId) {
            setGoogleConfig({ googleEnabled: true, googleClientId: envClientId });
          }
        });
    }
  }, []);

  useEffect(() => {
    if (!googleConfig.googleEnabled || !googleConfig.googleClientId || !googleBtnRef.current) {
      return;
    }

    let cancelled = false;
    const initGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return false;
      window.google.accounts.id.initialize({
        client_id: googleConfig.googleClientId,
        callback: async (response) => {
          if (!response?.credential) return;
          setLoading(true);
          setError('');
          try {
            const resp = await apiFetch('/api/auth/google', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ credential: response.credential }),
            });
            const data = await resp.json();
            if (!resp.ok) {
              throw new Error(data?.error || 'Google authentication failed.');
            }
            setAuthToken(data.token);
            onAuthSuccess(data.user);
          } catch (err) {
            setError(err?.message || 'Google authentication failed.');
          } finally {
            setLoading(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: mode === 'signup' ? 'signup_with' : 'signin_with',
        shape: 'pill',
      });
      return true;
    };

    if (!initGoogleButton()) {
      const timer = setInterval(() => {
        if (initGoogleButton()) clearInterval(timer);
      }, 300);
      return () => {
        cancelled = true;
        clearInterval(timer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [googleConfig, mode, onAuthSuccess]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload =
        mode === 'signup'
          ? { fullName, email, password, role, institution, specialty }
          : { email, password };

      const resp = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Authentication failed.');
      }

      setAuthToken(data.token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F5F8FC] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card lg:grid-cols-12 animate-fade-up">
        {/* Left Branding Panel */}
        <div className="relative flex flex-col justify-between bg-[#073B60] p-8 text-white lg:col-span-5 lg:p-10">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-20"
            style={{ backgroundImage: "url('/images/hero-lab.jpg')" }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(160deg, rgba(7, 59, 96, 0.95) 0%, rgba(7, 59, 96, 0.88) 60%, rgba(8, 145, 178, 0.65) 100%)',
            }}
            aria-hidden="true"
          />

          <div className="relative">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-cyan-200 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </button>

            <div className="mt-8 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0891B2] text-white">
                <Microscope className="h-5 w-5" />
              </div>
              <span className="text-[20px] font-semibold tracking-tight">
                MediScope <span className="text-cyan-300">AI</span>
              </span>
            </div>

            <h1 className="mt-8 text-[26px] font-semibold leading-snug sm:text-[30px]">
              Researcher Portal for Evidence-Based Investigation
            </h1>
            <p className="mt-3 text-[15px] leading-[1.7] text-slate-200">
              Sign in or create an account to save your clinical profile, configure preferred
              research repositories, and bookmark studies from PubMed, WHO, NIH, and CDC.
            </p>
          </div>

          <div className="relative mt-10 space-y-3 border-t border-white/15 pt-6 text-[14px] text-slate-200">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" />
              <span>Dedicated researcher profile and source preferences</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" />
              <span>Bookmarked studies and local research history</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-300" />
              <span>Secure authentication with email or Google</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7">
          <div className="flex rounded-xl border border-slate-200 bg-[#F5F8FC] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 rounded-lg py-2.5 text-[14px] font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-white text-[#073B60] shadow-sm'
                  : 'text-[#4B677D] hover:text-[#073B60]'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`flex-1 rounded-lg py-2.5 text-[14px] font-semibold transition-all ${
                mode === 'signup'
                  ? 'bg-white text-[#073B60] shadow-sm'
                  : 'text-[#4B677D] hover:text-[#073B60]'
              }`}
            >
              Sign Up
            </button>
          </div>

          <div className="mt-6">
            <h2 className="text-[22px] font-semibold text-[#073B60]">
              {mode === 'signup' ? 'Create Researcher Account' : 'Sign In to MediScope AI'}
            </h2>
            <p className="mt-1 text-[14px] text-[#4B677D]">
              {mode === 'signup'
                ? 'Set up your credentials and clinical research details.'
                : 'Access your researcher profile, saved studies, and research workspace.'}
            </p>
          </div>

          {bannerMessage && (
            <div className="mt-4 rounded-xl border border-[#0891B2]/35 bg-[#0891B2]/10 p-3.5 text-[14px] text-[#073B60] animate-fade-in">
              <p className="font-medium">{bannerMessage}</p>
              {hasPendingQuery && (
                <p className="mt-1 text-[13px] text-[#4B677D]">
                  Your research question has been saved and will open in your workspace after you
                  sign in.
                </p>
              )}
              {mode === 'signup' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className="mt-1.5 text-[13px] font-semibold text-[#0891B2] hover:underline"
                >
                  Already have an account? Log in instead
                </button>
              )}
            </div>
          )}

          {/* Google Sign-Up / Sign-In */}
          <div className="mt-5">
            {googleConfig.googleEnabled ? (
              <div className="flex flex-col items-center">
                <div ref={googleBtnRef} className="flex min-h-[44px] justify-center" />
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => setShowGoogleSetupHint((v) => !v)}
                  className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[14px] font-medium text-[#102F46] shadow-sm transition-colors hover:border-[#0891B2] hover:bg-[#F5F8FC]"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>
                    {mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
                  </span>
                </button>
                {showGoogleSetupHint && (
                  <div className="mt-2.5 rounded-xl border border-[#0891B2]/30 bg-[#0891B2]/5 p-3 text-[13px] leading-relaxed text-[#073B60] animate-fade-in">
                    <strong>Google OAuth Configuration Required:</strong> Set{' '}
                    <code className="font-mono text-[12px]">GOOGLE_CLIENT_ID</code> and{' '}
                    <code className="font-mono text-[12px]">VITE_GOOGLE_CLIENT_ID</code> in{' '}
                    <code className="font-mono text-[12px]">.env</code> to enable live Google
                    sign-in. Email registration is ready immediately below.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[13px] text-[#4B677D]">or with email</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-[14px] text-red-700 animate-fade-in">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-[14px] font-medium text-[#073B60]">
                  Full Name *
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#4B677D]" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Dr. Aanya Sharma"
                    className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-10 pr-4 text-[15px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[14px] font-medium text-[#073B60]">
                Email Address *
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#4B677D]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="researcher@university.edu"
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-10 pr-4 text-[15px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-[14px] font-medium text-[#073B60]">
                Password *
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#4B677D]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'signup' ? 6 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter password'}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-10 pr-10 text-[15px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-2.5 text-[#4B677D] hover:text-[#073B60]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-[14px] font-medium text-[#073B60]">
                    Clinical / Research Role
                  </label>
                  <div className="relative mt-1.5">
                    <Stethoscope className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#4B677D]" />
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-10 pr-3 text-[14px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#073B60]">
                    Institution (Optional)
                  </label>
                  <div className="relative mt-1.5">
                    <Building2 className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#4B677D]" />
                    <input
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="University Hospital"
                      className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-10 pr-3 text-[14px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[14px] font-medium text-[#073B60]">
                    Medical Specialty (Optional)
                  </label>
                  <input
                    type="text"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="e.g., Cardiology, Infectious Disease, Oncology"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-[14px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#073B60] px-5 py-3 text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[#0891B2] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{mode === 'signup' ? 'Creating Account...' : 'Signing In...'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'signup' ? 'Create Account' : 'Log In'}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
