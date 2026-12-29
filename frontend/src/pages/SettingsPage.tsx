import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Lock, Monitor, Moon, Server, Settings, Sparkles, Sun, User as UserIcon } from 'lucide-react';
import { API_URL_KEY, authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { CURRENCIES, extractErrorMessage } from '../utils/format';
import type { ThemeMode } from '../types';

export function SettingsPage() {
  const { user, setUser } = useAuth();
  const { mode, setMode } = useTheme();
  const toast = useToast();

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [apiUrl, setApiUrl] = useState(() => {
    try {
      return localStorage.getItem(API_URL_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const profileForm = useForm({
    defaultValues: {
      fullName: user?.fullName ?? '',
      currency: user?.currency ?? 'INR',
      monthlyIncomeTarget: String(user?.monthlyIncomeTarget ?? 0),
    },
  });

  const pwdForm = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const saveProfile = async (vals: { fullName: string; currency: string; monthlyIncomeTarget: string }) => {
    setSavingProfile(true);
    try {
      const updated = await authApi.updateProfile({
        fullName: vals.fullName.trim(),
        currency: vals.currency,
        monthlyIncomeTarget: Number(vals.monthlyIncomeTarget || 0),
        themePreference: mode,
      });
      setUser(updated);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const changePwd = async (vals: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
    if (vals.newPassword !== vals.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      await authApi.changePassword({ currentPassword: vals.currentPassword, newPassword: vals.newPassword });
      pwdForm.reset();
      toast.success('Password changed successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingPwd(false);
    }
  };

  const saveApiUrl = () => {
    try {
      if (apiUrl.trim()) localStorage.setItem(API_URL_KEY, apiUrl.trim());
      else localStorage.removeItem(API_URL_KEY);
      toast.success('API endpoint saved. Future requests will use this server.');
    } catch {
      toast.error('Unable to save setting.');
    }
  };

  const seedSample = async () => {
    setSeeding(true);
    try {
      const res = await authApi.seedSample();
      if (res.seeded) toast.success(`Inserted ${res.transactionsCreated} sample records into PostgreSQL.`);
      else toast.info(res.message);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">Preferences</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5 flex items-center gap-2.5">
          <Settings className="w-7 h-7 text-emerald-400" /> Profile & Settings
        </h1>
      </div>

      {/* Profile */}
      <section className="glass-card p-6">
        <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
          <UserIcon className="w-5 h-5 text-emerald-400" /> Profile Information
        </h2>
        <form onSubmit={profileForm.handleSubmit(saveProfile)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="ft-label">Full Name</label>
            <input id="prof-name" className="ft-input" {...profileForm.register('fullName', { required: true })} />
          </div>
          <div>
            <label htmlFor="prof-email" className="ft-label">Email Address</label>
            <input id="prof-email" className="ft-input opacity-70" value={user?.email ?? ''} readOnly />
          </div>
          <div>
            <label htmlFor="prof-curr" className="ft-label">Currency</label>
            <select id="prof-curr" className="ft-select" {...profileForm.register('currency')}>
              {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code} — {c.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="prof-target" className="ft-label">Monthly Income Target</label>
            <input id="prof-target" type="number" min="0" step="0.01" className="ft-input font-money" {...profileForm.register('monthlyIncomeTarget')} />
          </div>
          <div className="sm:col-span-2 flex justify-end pt-2">
            <button type="submit" disabled={savingProfile} className="btn-primary">
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </section>

      {/* Appearance */}
      <section className="glass-card p-6">
        <h2 className="text-lg font-bold mb-1">Appearance</h2>
        <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
          Choose your preferred interface theme.
        </p>
        <div className="grid grid-cols-3 gap-3 max-w-md">
          {([
            { id: 'dark', label: 'Dark Navy', icon: Moon },
            { id: 'light', label: 'Light', icon: Sun },
            { id: 'system', label: 'System', icon: Monitor },
          ] as { id: ThemeMode; label: string; icon: typeof Moon }[]).map(({ id, label, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`p-3.5 rounded-2xl border flex flex-col items-center gap-2 text-xs font-bold cursor-pointer transition ${
                  active ? 'bg-emerald-500/18 border-emerald-500/45 text-emerald-400' : 'hover:bg-emerald-500/6'
                }`}
                style={!active ? { borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' } : undefined}
              >
                <Icon className="w-5 h-5" />
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Password */}
      <section className="glass-card p-6">
        <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
          <Lock className="w-5 h-5 text-emerald-400" /> Security & Password
        </h2>
        <form onSubmit={pwdForm.handleSubmit(changePwd)} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pwd-curr" className="ft-label">Current Password</label>
            <input id="pwd-curr" type="password" autoComplete="current-password" className="ft-input" {...pwdForm.register('currentPassword', { required: true })} />
          </div>
          <div>
            <label htmlFor="pwd-new" className="ft-label">New Password</label>
            <input id="pwd-new" type="password" autoComplete="new-password" className="ft-input" {...pwdForm.register('newPassword', { required: true, minLength: 8 })} />
          </div>
          <div>
            <label htmlFor="pwd-conf" className="ft-label">Confirm Password</label>
            <input id="pwd-conf" type="password" autoComplete="new-password" className="ft-input" {...pwdForm.register('confirmPassword', { required: true })} />
          </div>
          <div className="sm:col-span-3 flex justify-end pt-1">
            <button type="submit" disabled={savingPwd} className="btn-secondary">
              {savingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>

      {/* Android / Backend Connectivity & Sample Data */}
      <section className="glass-card p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Server className="w-5 h-5 text-emerald-400" /> Server Connection (Mobile / Custom)
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Leave blank for default web proxy. On Android APK, point to your LAN or deployed HTTPS backend (e.g., <code>http://192.168.1.10:8080/api</code>).
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-3">
            <input
              type="url"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="http://localhost:8080/api"
              className="ft-input flex-1"
            />
            <button type="button" onClick={saveApiUrl} className="btn-secondary shrink-0">Save URL</button>
          </div>
        </div>

        <div className="pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <p className="font-bold text-sm">Populate Sample Dataset</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Inserts 6 months of realistic records into PostgreSQL (only works if your account has no transactions yet).
            </p>
          </div>
          <button type="button" disabled={seeding} onClick={seedSample} className="btn-secondary shrink-0">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            {seeding ? 'Seeding...' : 'Load Sample Data'}
          </button>
        </div>
      </section>
    </div>
  );
}
