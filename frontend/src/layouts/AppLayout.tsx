import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Target,
  BarChart3,
  Repeat,
  Tag,
  Settings,
  Plus,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  TrendingUp,
} from 'lucide-react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { TransactionModal } from '../components/TransactionModal';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/income', label: 'Income', icon: ArrowDownLeft },
  { to: '/expenses', label: 'Expenses', icon: ArrowUpRight },
  { to: '/budgets', label: 'Budgets', icon: Wallet },
  { to: '/savings', label: 'Savings Goals', icon: Target },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/recurring', label: 'Recurring', icon: Repeat },
  { to: '/categories', label: 'Categories', icon: Tag },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const MOBILE_TABS = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/expenses', label: 'Expenses', icon: ArrowUpRight },
  { to: '/budgets', label: 'Budgets', icon: Wallet },
  { to: '/savings', label: 'Goals', icon: Target },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const { resolved, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  // Android Capacitor hardware back button support
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listenerPromise = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (quickAddOpen) {
        setQuickAddOpen(false);
      } else if (moreOpen) {
        setMoreOpen(false);
      } else if (location.pathname !== '/' && canGoBack) {
        navigate(-1);
      } else if (location.pathname !== '/') {
        navigate('/');
      } else {
        CapApp.exitApp();
      }
    });
    return () => {
      listenerPromise.then((h) => h.remove());
    };
  }, [quickAddOpen, moreOpen, location.pathname, navigate]);

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  const initials = (user?.fullName ?? 'FT')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const currentPageTitle =
    NAV_ITEMS.find((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to)))?.label ?? 'FinTrack';

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex flex-col w-68 shrink-0 sticky top-0 h-screen border-r px-4 py-6 z-30"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', backdropFilter: 'blur(20px)' }}
      >
        <div className="flex items-center gap-3 px-2 mb-7">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-700 flex items-center justify-center shadow-[0_10px_25px_-6px_rgba(16,185,129,0.65)]">
            <TrendingUp className="w-5 h-5 text-slate-950" strokeWidth={2.6} />
          </div>
          <div>
            <p className="font-display font-extrabold text-lg leading-none tracking-tight">FinTrack</p>
            <p className="text-[11px] font-medium text-emerald-400 mt-1">Smart Finance OS</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setQuickAddOpen(true)}
          className="btn-primary w-full mb-6"
        >
          <Plus className="w-4 h-4" strokeWidth={2.6} />
          Quick Add
        </button>

        <nav className="flex-1 space-y-1 overflow-y-auto pr-1" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition relative ${
                  isActive
                    ? 'text-emerald-400 bg-emerald-500/12 border border-emerald-500/25 shadow-[0_0_20px_-10px_rgba(16,185,129,0.6)]'
                    : 'border border-transparent hover:bg-emerald-500/6'
                }`
              }
              style={({ isActive }) => (!isActive ? { color: 'var(--text-secondary)' } : undefined)}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-4 mt-4 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500/30 to-cyan-500/20 border border-emerald-400/30 flex items-center justify-center text-xs font-bold text-emerald-300 shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{user?.fullName}</p>
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                {user?.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header
          className="sticky top-0 z-20 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-3.5 border-b safe-top"
          style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', backdropFilter: 'blur(18px)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border hover:bg-emerald-500/10 cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-700 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4 text-slate-950" strokeWidth={2.6} />
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl tracking-tight truncate">
              {currentPageTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggle}
              aria-label={`Switch to ${resolved === 'dark' ? 'light' : 'dark'} theme`}
              className="w-10 h-10 rounded-xl border flex items-center justify-center hover:bg-emerald-500/10 transition cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              {resolved === 'dark' ? <Sun className="w-4.5 h-4.5 text-amber-300" /> : <Moon className="w-4.5 h-4.5 text-slate-700" />}
            </button>
            <button
              type="button"
              onClick={() => setQuickAddOpen(true)}
              className="hidden md:inline-flex btn-primary !min-h-[40px] !py-2 !px-4 !text-sm whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Entry
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10 max-w-[1440px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <Outlet context={{ refreshTick, openQuickAdd: () => setQuickAddOpen(true) }} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t safe-bottom px-2 pt-2"
        style={{ background: 'var(--bg-surface-solid)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="grid grid-cols-5 items-end max-w-lg mx-auto">
          {MOBILE_TABS.slice(0, 2).map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-1.5 text-[11px] font-semibold ${isActive ? 'text-emerald-400' : ''}`
              }
              style={({ isActive }) => (!isActive ? { color: 'var(--text-muted)' } : undefined)}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </NavLink>
          ))}

          {/* Center Floating 3D Add Button */}
          <div className="flex justify-center -mt-6 mb-1">
            <button
              type="button"
              onClick={() => setQuickAddOpen(true)}
              aria-label="Add transaction"
              className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-300 via-emerald-500 to-teal-600 text-slate-950 flex items-center justify-center shadow-[0_12px_30px_-4px_rgba(16,185,129,0.75)] border-2 border-emerald-200/40 active:scale-95 transition cursor-pointer"
            >
              <Plus className="w-7 h-7" strokeWidth={2.8} />
            </button>
          </div>

          {MOBILE_TABS.slice(2).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-1.5 text-[11px] font-semibold ${isActive ? 'text-emerald-400' : ''}`
              }
              style={({ isActive }) => (!isActive ? { color: 'var(--text-muted)' } : undefined)}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Mobile Slide-Over Drawer for All Pages */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="lg:hidden fixed inset-y-0 left-0 z-50 w-72 border-r flex flex-col p-5 safe-top safe-bottom"
              style={{ background: 'var(--bg-surface-solid)', borderColor: 'var(--border-emerald)' }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-700 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-slate-950" strokeWidth={2.5} />
                  </div>
                  <span className="font-display font-extrabold text-lg">FinTrack</span>
                </div>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMoreOpen(false)}
                  className="p-2 rounded-xl hover:bg-emerald-500/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold ${
                        isActive ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : ''
                      }`
                    }
                    style={({ isActive }) => (!isActive ? { color: 'var(--text-secondary)' } : undefined)}
                  >
                    <Icon className="w-5 h-5" />
                    {label}
                  </NavLink>
                ))}
              </nav>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="flex items-center gap-2.5 px-3.5 py-3 mt-4 rounded-xl text-sm font-semibold text-rose-400 bg-rose-500/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <TransactionModal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onSaved={() => setRefreshTick((t) => t + 1)}
      />
    </div>
  );
}

export interface LayoutOutletContext {
  refreshTick: number;
  openQuickAdd: () => void;
}
