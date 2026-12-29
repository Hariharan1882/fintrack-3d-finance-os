import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useOutletContext } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Edit3, Plus, Trash2, Wallet, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { budgetsApi, categoriesApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TiltCard3D } from '../components/TiltCard3D';
import { CategoryIcon } from '../components/IconResolver';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import type { LayoutOutletContext } from '../layouts/AppLayout';
import type { Budget, Category } from '../types';
import { extractErrorMessage, formatMoney, MONTH_NAMES } from '../utils/format';

interface BudgetForm {
  categoryId: string;
  limitAmount: string;
}

export function BudgetsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const { refreshTick } = useOutletContext<LayoutOutletContext>();
  const currency = user?.currency ?? 'INR';
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [expenseCats, setExpenseCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [deleting, setDeleting] = useState<Budget | null>(null);
  const [busy, setBusy] = useState(false);

  const form = useForm<BudgetForm>({ defaultValues: { categoryId: '', limitAmount: '' } });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [b, cats] = await Promise.all([budgetsApi.list(month, year), categoriesApi.list('EXPENSE')]);
      setBudgets(b);
      setExpenseCats(cats);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [month, year, toast]);

  useEffect(() => {
    load();
  }, [load, refreshTick]);

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month - 1 + delta, 1);
    setMonth(d.getMonth() + 1);
    setYear(d.getFullYear());
  };

  const openCreate = () => {
    setEditing(null);
    form.reset({ categoryId: expenseCats[0]?.id ?? '', limitAmount: '' });
    setModalOpen(true);
  };

  const openEdit = (b: Budget) => {
    setEditing(b);
    form.reset({ categoryId: b.categoryId, limitAmount: String(b.limitAmount) });
    setModalOpen(true);
  };

  const onSubmit = async (vals: BudgetForm) => {
    setBusy(true);
    try {
      const payload = { categoryId: vals.categoryId, month, year, limitAmount: Number(vals.limitAmount) };
      if (editing) {
        await budgetsApi.update(editing.id, payload);
        toast.success('Budget updated.');
      } else {
        await budgetsApi.create(payload);
        toast.success('Monthly budget created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await budgetsApi.remove(deleting.id);
      toast.success('Budget deleted.');
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const totalLimit = budgets.reduce((s, b) => s + Number(b.limitAmount), 0);
  const totalSpent = budgets.reduce((s, b) => s + Number(b.spentAmount), 0);
  const totalRem = totalLimit - totalSpent;
  const overallPct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">Spending Guardrails</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5 flex items-center gap-2.5">
            <Wallet className="w-7 h-7 text-emerald-400" /> Monthly Budgets
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl border" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month" className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-emerald-500/12 cursor-pointer">
              <ChevronLeft className="w-4.5 h-4.5" />
            </button>
            <span className="px-3 text-sm font-bold min-w-[130px] text-center">{MONTH_NAMES[month - 1]} {year}</span>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month" className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-emerald-500/12 cursor-pointer">
              <ChevronRight className="w-4.5 h-4.5" />
            </button>
          </div>
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" /> Set Budget
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      {budgets.length > 0 && (
        <div className="glass-card-strong p-6 grid grid-cols-1 md:grid-cols-4 gap-5 items-center">
          <div>
            <p className="text-xs uppercase tracking-wider font-bold" style={{ color: 'var(--text-muted)' }}>Total Budget</p>
            <p className="font-money text-2xl font-bold mt-1">{formatMoney(totalLimit, currency)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider font-bold" style={{ color: 'var(--text-muted)' }}>Actual Spent</p>
            <p className="font-money text-2xl font-bold text-rose-400 mt-1">{formatMoney(totalSpent, currency)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider font-bold" style={{ color: 'var(--text-muted)' }}>Remaining</p>
            <p className={`font-money text-2xl font-bold mt-1 ${totalRem >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatMoney(totalRem, currency)}
            </p>
          </div>
          <div>
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span>Usage</span>
              <span className="font-money">{overallPct.toFixed(1)}%</span>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ background: 'rgba(148,163,184,0.16)' }}>
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${Math.min(100, overallPct)}%`,
                  background: overallPct > 100 ? '#F43F5E' : overallPct >= 80 ? '#F59E0B' : '#10B981',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => <div key={i} className="h-44 skeleton" />)}
        </div>
      ) : budgets.length === 0 ? (
        <div className="glass-card">
          <EmptyState
            title={`No budgets for ${MONTH_NAMES[month - 1]} ${year}`}
            description="Create category spending limits and FinTrack will automatically compare them against your real recorded expenses."
            action={
              <button type="button" onClick={openCreate} className="btn-primary">
                <Plus className="w-4 h-4" /> Create First Budget
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {budgets.map((b) => {
            const isOver = b.status === 'EXCEEDED';
            const isWarn = b.status === 'WARNING';
            const statusColor = isOver ? 'text-rose-400' : isWarn ? 'text-amber-400' : 'text-emerald-400';
            const barColor = isOver ? '#F43F5E' : isWarn ? '#F59E0B' : '#10B981';
            return (
              <TiltCard3D key={b.id} intensity={6} className="glass-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
                      style={{ background: `${b.categoryColor}1A`, borderColor: `${b.categoryColor}40` }}
                    >
                      <CategoryIcon name={b.categoryIcon} color={b.categoryColor} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-base truncate">{b.categoryName}</h3>
                      <p className={`text-xs font-semibold flex items-center gap-1 mt-0.5 ${statusColor}`}>
                        {isOver || isWarn ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        {isOver ? 'Over budget' : isWarn ? 'Approaching limit' : 'On track'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => openEdit(b)} aria-label={`Edit ${b.categoryName} budget`} className="p-2 rounded-lg hover:bg-emerald-500/12 text-emerald-400 cursor-pointer">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => setDeleting(b)} aria-label={`Delete ${b.categoryName} budget`} className="p-2 rounded-lg hover:bg-rose-500/12 text-rose-400 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex items-baseline justify-between gap-2">
                  <span className="font-money text-xl font-bold">{formatMoney(b.spentAmount, currency)}</span>
                  <span className="font-money text-xs" style={{ color: 'var(--text-muted)' }}>
                    of {formatMoney(b.limitAmount, currency)}
                  </span>
                </div>

                <div className="h-2.5 w-full rounded-full mt-2.5 overflow-hidden" style={{ background: 'rgba(148,163,184,0.16)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(100, b.usagePercentage)}%`, background: barColor }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs font-medium">
                  <span className="font-money" style={{ color: 'var(--text-secondary)' }}>
                    {b.usagePercentage.toFixed(1)}% used
                  </span>
                  <span className={`font-money font-bold ${b.remainingAmount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {b.remainingAmount >= 0 ? `${formatMoney(b.remainingAmount, currency)} left` : `${formatMoney(Math.abs(b.remainingAmount), currency)} over`}
                  </span>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Budget' : `Set Budget — ${MONTH_NAMES[month - 1]} ${year}`}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="budget-cat" className="ft-label">Expense Category</label>
            <select id="budget-cat" className="ft-select" {...form.register('categoryId', { required: true })}>
              {expenseCats.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="budget-limit" className="ft-label">Monthly Limit ({currency})</label>
            <input
              id="budget-limit"
              type="number"
              step="0.01"
              min="0.01"
              inputMode="decimal"
              placeholder="5000.00"
              className="ft-input font-money text-lg font-bold"
              {...form.register('limitAmount', {
                required: 'Limit amount is required',
                validate: (v) => Number(v) > 0 || 'Must be greater than zero',
              })}
            />
            {form.formState.errors.limitAmount && <p className="text-xs text-rose-400 mt-1">{form.formState.errors.limitAmount.message}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Saving...' : editing ? 'Save Changes' : 'Create Budget'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Budget?"
        message={`Remove the ${MONTH_NAMES[month - 1]} ${year} budget for "${deleting?.categoryName}"? Your transactions will not be affected.`}
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
