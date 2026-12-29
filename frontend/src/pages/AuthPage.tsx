import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, TrendingUp, ShieldCheck, Layers, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { VaultScene3D } from '../components/VaultScene3D';
import { CURRENCIES, extractErrorMessage } from '../utils/format';

interface LoginForm {
  email: string;
  password: string;
}

interface RegisterForm {
  fullName: string;
  email: string;
  password: string;
  currency: string;
}

export function AuthPage({ mode: initialMode = 'login' }: { mode?: 'login' | 'register' }) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const { login, register: signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const loginForm = useForm<LoginForm>({ defaultValues: { email: '', password: '' } });
  const regForm = useForm<RegisterForm>({
    defaultValues: { fullName: '', email: '', password: '', currency: 'INR' },
  });

  const handleLogin = async (vals: LoginForm) => {
    setBusy(true);
    try {
      await login(vals.email, vals.password);
      toast.success('Welcome back to FinTrack!');
      navigate('/');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (vals: RegisterForm) => {
    setBusy(true);
    try {
      await signup(vals.fullName, vals.email, vals.password, vals.currency);
      toast.success('Account created! Welcome to FinTrack.');
      navigate('/');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 relative overflow-hidden">
      {/* Left 3D Visual Showcase */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative flex-col justify-between p-12 border-r cyber-grid" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-3 z-10">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-300 via-emerald-500 to-teal-700 flex items-center justify-center shadow-[0_12px_30px_-6px_rgba(16,185,129,0.7)]">
            <TrendingUp className="w-6 h-6 text-slate-950" strokeWidth={2.6} />
          </div>
          <div>
            <p className="font-display font-extrabold text-2xl leading-none tracking-tight">FinTrack</p>
            <p className="text-xs font-semibold text-emerald-400 mt-1 tracking-wide">Smart Expense & Wealth OS</p>
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center my-auto py-4">
          <div className="w-full max-w-[460px] h-[340px] relative">
            <div className="absolute inset-0 rounded-full bg-emerald-500/12 blur-[90px] pointer-events-none" />
            <VaultScene3D className="w-full h-full" />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-center max-w-lg mt-2"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/12 border border-emerald-500/30 text-emerald-300 mb-4">
              <Sparkles className="w-3.5 h-3.5" /> Real-time PostgreSQL Finance Engine
            </span>
            <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight">
              Command your money with{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-cyan-300 bg-clip-text text-transparent">
                clarity & precision
              </span>
            </h1>
            <p className="mt-3 text-sm xl:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Track income, control monthly budgets, grow savings vaults, schedule duplicate-safe recurring entries, and export executive PDF & CSV reports from laptop or Android.
            </p>
          </motion.div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-4">
          {[
            { icon: ShieldCheck, title: 'JWT & BCrypt', desc: 'Bank-grade auth' },
            { icon: Layers, title: 'Web + Android', desc: 'Single live API' },
            { icon: TrendingUp, title: 'Live Analytics', desc: 'Real DB math' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-400 shrink-0">
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{title}</p>
                <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Auth Form Card */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center items-center p-6 sm:p-10 relative">
        <div className="lg:hidden w-full max-w-md mb-4 flex flex-col items-center">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-300 to-teal-700 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-slate-950" strokeWidth={2.6} />
            </div>
            <span className="font-display font-extrabold text-xl">FinTrack</span>
          </div>
          <div className="w-52 h-36">
            <VaultScene3D compact className="w-full h-full" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card-strong w-full max-w-md p-6 sm:p-8"
        >
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl border mb-6" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
            {(['login', 'register'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className={`py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                  mode === tab
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/35'
                    : 'border border-transparent hover:bg-white/5'
                }`}
                style={mode !== tab ? { color: 'var(--text-secondary)' } : undefined}
              >
                {tab === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {mode === 'login' ? (
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4" noValidate>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">Welcome back</h2>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Sign in to access your FinTrack vault.
                </p>
              </div>
              <div>
                <label htmlFor="login-email" className="ft-label">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="you@example.com"
                  className="ft-input"
                  aria-invalid={!!loginForm.formState.errors.email}
                  {...loginForm.register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                  })}
                />
                {loginForm.formState.errors.email && (
                  <p className="text-xs text-rose-400 mt-1">{loginForm.formState.errors.email.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="login-password" className="ft-label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="ft-input pr-12"
                    aria-invalid={!!loginForm.formState.errors.password}
                    {...loginForm.register('password', { required: 'Password is required' })}
                  />
                  <button
                    type="button"
                    aria-pressed={showPwd}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-emerald-500/10 cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {showPwd ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="text-xs text-rose-400 mt-1">{loginForm.formState.errors.password.message}</p>
                )}
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full mt-2">
                {busy ? 'Signing in...' : 'Sign In'}
                {!busy && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          ) : (
            <form onSubmit={regForm.handleSubmit(handleRegister)} className="space-y-4" noValidate>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">Create your vault</h2>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Default categories are automatically provisioned on signup.
                </p>
              </div>
              <div>
                <label htmlFor="reg-name" className="ft-label">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Hariharan"
                  className="ft-input"
                  aria-invalid={!!regForm.formState.errors.fullName}
                  {...regForm.register('fullName', {
                    required: 'Full name is required',
                    minLength: { value: 2, message: 'At least 2 characters' },
                  })}
                />
                {regForm.formState.errors.fullName && (
                  <p className="text-xs text-rose-400 mt-1">{regForm.formState.errors.fullName.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="reg-email" className="ft-label">
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="you@example.com"
                  className="ft-input"
                  aria-invalid={!!regForm.formState.errors.email}
                  {...regForm.register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                  })}
                />
                {regForm.formState.errors.email && (
                  <p className="text-xs text-rose-400 mt-1">{regForm.formState.errors.email.message}</p>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="reg-password" className="ft-label">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Min 8 chars"
                      className="ft-input pr-10"
                      aria-invalid={!!regForm.formState.errors.password}
                      {...regForm.register('password', {
                        required: 'Password is required',
                        minLength: { value: 8, message: 'Min 8 characters' },
                      })}
                    />
                    <button
                      type="button"
                      aria-pressed={showPwd}
                      aria-label={showPwd ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-emerald-500/10 cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {regForm.formState.errors.password && (
                    <p className="text-xs text-rose-400 mt-1">{regForm.formState.errors.password.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="reg-currency" className="ft-label">
                    Currency
                  </label>
                  <select id="reg-currency" className="ft-select" {...regForm.register('currency')}>
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.label.split(' ')[0]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full mt-2">
                {busy ? 'Creating account...' : 'Create Account'}
                {!busy && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
