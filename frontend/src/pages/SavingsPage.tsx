import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Target, Trash2, Edit3, Coins, Calendar, CheckCircle2 } from 'lucide-react';
import { savingsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TiltCard3D } from '../components/TiltCard3D';
import { CategoryIcon } from '../components/IconResolver';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import type { SavingsGoal } from '../types';
import { CATEGORY_COLORS, extractErrorMessage, formatDate, formatMoney, todayIso } from '../utils/format';

interface GoalForm {
  title: string;
  description: string;
  targetAmount: string;
  deadline: string;
  icon: string;
  color: string;
  allowOverContribution: boolean;
}

interface ContribForm {
  amount: string;
  contributionDate: string;
  note: string;
}

export function SavingsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency ?? 'INR';

  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [goalModal, setGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [contribGoal, setContribGoal] = useState<SavingsGoal | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<SavingsGoal | null>(null);
  const [busy, setBusy] = useState(false);

  const goalForm = useForm<GoalForm>({
    defaultValues: { title: '', description: '', targetAmount: '', deadline: '', icon: 'shield-check', color: '#10B981', allowOverContribution: false },
  });
  const contribForm = useForm<ContribForm>({
    defaultValues: { amount: '', contributionDate: todayIso(), note: '' },
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setGoals(await savingsApi.list());
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openNewGoal = () => {
    setEditingGoal(null);
    goalForm.reset({ title: '', description: '', targetAmount: '', deadline: '', icon: 'shield-check', color: '#10B981', allowOverContribution: false });
    setGoalModal(true);
  };

  const openEditGoal = (g: SavingsGoal) => {
    setEditingGoal(g);
    goalForm.reset({
      title: g.title,
      description: g.description ?? '',
      targetAmount: String(g.targetAmount),
      deadline: g.deadline ?? '',
      icon: g.icon,
      color: g.color,
      allowOverContribution: g.allowOverContribution,
    });
    setGoalModal(true);
  };

  const submitGoal = async (vals: GoalForm) => {
    setBusy(true);
    try {
      const payload = {
        title: vals.title.trim(),
        description: vals.description?.trim() || undefined,
        targetAmount: Number(vals.targetAmount),
        deadline: vals.deadline || null,
        icon: vals.icon,
        color: vals.color,
        allowOverContribution: vals.allowOverContribution,
      };
      if (editingGoal) {
        await savingsApi.update(editingGoal.id, payload);
        toast.success('Savings goal updated.');
      } else {
        await savingsApi.create(payload);
        toast.success('Savings vault created!');
      }
      setGoalModal(false);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submitContrib = async (vals: ContribForm) => {
    if (!contribGoal) return;
    setBusy(true);
    try {
      await savingsApi.addContribution(contribGoal.id, {
        amount: Number(vals.amount),
        contributionDate: vals.contributionDate,
        note: vals.note?.trim() || undefined,
      });
      toast.success('Contribution added to vault!');
      setContribGoal(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteContrib = async (id: string) => {
    try {
      await savingsApi.removeContribution(id);
      toast.success('Contribution removed and vault balance updated.');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const confirmDeleteGoal = async () => {
    if (!deletingGoal) return;
    setBusy(true);
    try {
      await savingsApi.remove(deletingGoal.id);
      toast.success('Savings goal deleted.');
      setDeletingGoal(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const totalSaved = goals.reduce((s, g) => s + Number(g.currentAmount), 0);
  const totalTarget = goals.reduce((s, g) => s + Number(g.targetAmount), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">Wealth Milestones</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5 flex items-center gap-2.5">
            <Target className="w-7 h-7 text-emerald-400" /> Savings Vaults
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {goals.length > 0
              ? `${formatMoney(totalSaved, currency)} saved across ${goals.length} goal(s) (target ${formatMoney(totalTarget, currency)})`
              : 'Build dedicated vaults with target amounts and deadlines.'}
          </p>
        </div>
        <button type="button" onClick={openNewGoal} className="btn-primary self-start">
          <Plus className="w-4 h-4" /> New Vault
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => <div key={i} className="h-64 skeleton" />)}
        </div>
      ) : goals.length === 0 ? (
        <div className="glass-card">
          <EmptyState
            title="No savings goals yet"
            description="Create an emergency fund, laptop upgrade, or travel vault and track every deposit transactionally."
            action={
              <button type="button" onClick={openNewGoal} className="btn-primary">
                <Plus className="w-4 h-4" /> Create First Goal
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {goals.map((g) => {
            const pct = Math.min(100, g.progressPercentage);
            return (
              <TiltCard3D key={g.id} intensity={6} className="glass-card p-6 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0"
                      style={{ background: `${g.color}1F`, borderColor: `${g.color}50` }}
                    >
                      <CategoryIcon name={g.icon} color={g.color} className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-base leading-snug flex items-center gap-1.5">
                        <span>{g.title}</span>
                        {g.completed && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </h3>
                      {g.deadline && (
                        <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          <Calendar className="w-3.5 h-3.5" /> Due {formatDate(g.deadline)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button type="button" onClick={() => openEditGoal(g)} aria-label={`Edit ${g.title}`} className="p-1.5 rounded-lg hover:bg-emerald-500/12 text-emerald-400 cursor-pointer">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => setDeletingGoal(g)} aria-label={`Delete ${g.title}`} className="p-1.5 rounded-lg hover:bg-rose-500/12 text-rose-400 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {g.description && (
                  <p className="text-xs mt-3 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {g.description}
                  </p>
                )}

                {/* Liquid Vault Progress Meter */}
                <div className="mt-5 p-4 rounded-2xl border relative overflow-hidden" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-money text-2xl font-bold" style={{ color: g.color }}>
                      {formatMoney(g.currentAmount, currency)}
                    </span>
                    <span className="font-money text-xs font-bold">{g.progressPercentage.toFixed(1)}%</span>
                  </div>
                  <div className="h-3 rounded-full mt-2.5 overflow-hidden" style={{ background: 'rgba(148,163,184,0.16)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${g.color}, #6EE7B7)` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] mt-2 font-money" style={{ color: 'var(--text-muted)' }}>
                    <span>Target {formatMoney(g.targetAmount, currency)}</span>
                    <span>{formatMoney(g.remainingAmount, currency)} to go</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setContribGoal(g);
                    contribForm.reset({ amount: '', contributionDate: todayIso(), note: '' });
                  }}
                  className="btn-primary w-full mt-4 !min-h-[42px]"
                >
                  <Coins className="w-4 h-4" /> Add Contribution
                </button>

                {g.recentContributions.length > 0 && (
                  <div className="mt-4 pt-3 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
                    <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      Recent Deposits
                    </p>
                    {g.recentContributions.slice(0, 3).map((c) => (
                      <div key={c.id} className="flex items-center justify-between text-xs gap-2">
                        <span className="truncate" style={{ color: 'var(--text-secondary)' }}>
                          {formatDate(c.contributionDate)}{c.note ? ` · ${c.note}` : ''}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-money font-bold text-emerald-400">+{formatMoney(c.amount, currency)}</span>
                          <button
                            type="button"
                            aria-label="Remove contribution"
                            onClick={() => deleteContrib(c.id)}
                            className="p-1 opacity-55 hover:opacity-100 text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TiltCard3D>
            );
          })}
        </div>
      )}

      {/* Goal Create/Edit Modal */}
      <Modal open={goalModal} onClose={() => setGoalModal(false)} title={editingGoal ? 'Edit Savings Vault' : 'Create Savings Vault'}>
        <form onSubmit={goalForm.handleSubmit(submitGoal)} className="space-y-4">
          <div>
            <label htmlFor="goal-title" className="ft-label">Goal Title *</label>
            <input id="goal-title" className="ft-input" placeholder="Emergency Fund" {...goalForm.register('title', { required: 'Title is required' })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="goal-target" className="ft-label">Target Amount ({currency}) *</label>
              <input id="goal-target" type="number" step="0.01" min="0.01" inputMode="decimal" className="ft-input font-money font-bold" {...goalForm.register('targetAmount', { required: true, validate: (v) => Number(v) > 0 || 'Must be > 0' })} />
            </div>
            <div>
              <label htmlFor="goal-deadline" className="ft-label">Target Deadline</label>
              <input id="goal-deadline" type="date" className="ft-input" {...goalForm.register('deadline')} />
            </div>
          </div>
          <div>
            <label htmlFor="goal-desc" className="ft-label">Description</label>
            <input id="goal-desc" className="ft-input" placeholder="Why are you saving for this?" {...goalForm.register('description')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="goal-icon" className="ft-label">Icon</label>
              <select id="goal-icon" className="ft-select" {...goalForm.register('icon')}>
                <option value="shield-check">Shield (Emergency)</option>
                <option value="laptop">Laptop / Tech</option>
                <option value="plane">Travel</option>
                <option value="home">Home</option>
                <option value="car">Vehicle</option>
                <option value="graduation-cap">Education</option>
                <option value="piggy-bank">Savings</option>
                <option value="target">Target</option>
              </select>
            </div>
            <div>
              <label className="ft-label">Accent Color</label>
              <div className="flex flex-wrap gap-2 pt-1">
                {CATEGORY_COLORS.slice(0, 6).map((c) => {
                  const active = goalForm.watch('color') === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => goalForm.setValue('color', c)}
                      className={`w-7 h-7 rounded-full cursor-pointer transition ${active ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'}`}
                      style={{ background: c }}
                      aria-label={`Color ${c}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer pt-1">
            <input type="checkbox" className="accent-emerald-500 w-4 h-4" {...goalForm.register('allowOverContribution')} />
            <span style={{ color: 'var(--text-secondary)' }}>Allow contributions exceeding the remaining target</span>
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setGoalModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Saving...' : editingGoal ? 'Save Vault' : 'Create Vault'}</button>
          </div>
        </form>
      </Modal>

      {/* Add Contribution Modal */}
      <Modal
        open={!!contribGoal}
        onClose={() => setContribGoal(null)}
        title={`Deposit to ${contribGoal?.title ?? ''}`}
        subtitle={contribGoal ? `Remaining target: ${formatMoney(contribGoal.remainingAmount, currency)}` : undefined}
      >
        <form onSubmit={contribForm.handleSubmit(submitContrib)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contrib-amt" className="ft-label">Amount ({currency}) *</label>
              <input id="contrib-amt" type="number" step="0.01" min="0.01" inputMode="decimal" className="ft-input font-money font-bold" {...contribForm.register('amount', { required: true, validate: (v) => Number(v) > 0 || 'Must be > 0' })} />
            </div>
            <div>
              <label htmlFor="contrib-date" className="ft-label">Date *</label>
              <input id="contrib-date" type="date" className="ft-input" {...contribForm.register('contributionDate', { required: true })} />
            </div>
          </div>
          <div>
            <label htmlFor="contrib-note" className="ft-label">Note (optional)</label>
            <input id="contrib-note" className="ft-input" placeholder="Monthly transfer, bonus..." {...contribForm.register('note')} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setContribGoal(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Adding...' : 'Record Deposit'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deletingGoal}
        title="Delete Savings Vault?"
        message={`Delete "${deletingGoal?.title}" and its contribution history?`}
        loading={busy}
        onConfirm={confirmDeleteGoal}
        onCancel={() => setDeletingGoal(null)}
      />
    </div>
  );
}
