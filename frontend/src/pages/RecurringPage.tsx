import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Play, Pause, Plus, Repeat, RefreshCw, Trash2, Edit3 } from 'lucide-react';
import { categoriesApi, recurringApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CategoryIcon } from '../components/IconResolver';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import type { Category, PaymentMethod, RecurrenceFrequency, RecurringTransaction, TransactionType } from '../types';
import { extractErrorMessage, formatDate, formatMoney, FREQUENCIES, PAYMENT_METHODS, todayIso } from '../utils/format';

interface RecurringForm {
  title: string;
  type: TransactionType;
  categoryId: string;
  amount: string;
  paymentMethod: PaymentMethod;
  frequency: RecurrenceFrequency;
  startDate: string;
  endDate: string;
  notes: string;
  active: boolean;
}

export function RecurringPage() {
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency ?? 'INR';

  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringTransaction | null>(null);
  const [deleting, setDeleting] = useState<RecurringTransaction | null>(null);
  const [busy, setBusy] = useState(false);

  const form = useForm<RecurringForm>({
    defaultValues: {
      title: '',
      type: 'EXPENSE',
      categoryId: '',
      amount: '',
      paymentMethod: 'BANK_TRANSFER',
      frequency: 'MONTHLY',
      startDate: todayIso(),
      endDate: '',
      notes: '',
      active: true,
    },
  });

  const activeType = form.watch('type');
  const filteredCats = categories.filter((c) => c.type === activeType);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [rec, cats] = await Promise.all([recurringApi.list(), categoriesApi.list()]);
      setItems(rec);
      setCategories(cats);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!modalOpen || filteredCats.length === 0) return;
    const cur = form.getValues('categoryId');
    if (!cur || !filteredCats.some((c) => c.id === cur)) {
      form.setValue('categoryId', filteredCats[0].id);
    }
  }, [activeType, filteredCats, modalOpen, form]);

  const openCreate = () => {
    setEditing(null);
    const defaultCat = categories.find((c) => c.type === 'EXPENSE')?.id ?? '';
    form.reset({
      title: '',
      type: 'EXPENSE',
      categoryId: defaultCat,
      amount: '',
      paymentMethod: 'BANK_TRANSFER',
      frequency: 'MONTHLY',
      startDate: todayIso(),
      endDate: '',
      notes: '',
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (r: RecurringTransaction) => {
    setEditing(r);
    form.reset({
      title: r.title,
      type: r.type,
      categoryId: r.categoryId,
      amount: String(r.amount),
      paymentMethod: r.paymentMethod,
      frequency: r.frequency,
      startDate: r.startDate,
      endDate: r.endDate ?? '',
      notes: r.notes ?? '',
      active: r.active,
    });
    setModalOpen(true);
  };

  const onSubmit = async (vals: RecurringForm) => {
    setBusy(true);
    try {
      const payload = {
        ...vals,
        title: vals.title.trim(),
        amount: Number(vals.amount),
        endDate: vals.endDate || null,
        notes: vals.notes?.trim() || undefined,
      };
      if (editing) {
        await recurringApi.update(editing.id, payload);
        toast.success('Schedule updated.');
      } else {
        await recurringApi.create(payload);
        toast.success('Recurring schedule created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (r: RecurringTransaction) => {
    try {
      await recurringApi.toggle(r.id);
      toast.info(r.active ? `"${r.title}" paused.` : `"${r.title}" resumed.`);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleRunDue = async () => {
    setRunning(true);
    try {
      const res = await recurringApi.runDue();
      toast.success(`Generated ${res.generatedCount} due transaction(s). Duplicates skipped: ${res.skippedDuplicates}.`);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setRunning(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await recurringApi.remove(deleting.id);
      toast.success('Schedule deleted.');
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">Duplicate-Safe Automation</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5 flex items-center gap-2.5">
            <Repeat className="w-7 h-7 text-emerald-400" /> Recurring Transactions
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Protected by a PostgreSQL unique constraint on schedule + occurrence date.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" disabled={running} onClick={handleRunDue} className="btn-secondary">
            <RefreshCw className={`w-4 h-4 ${running ? 'animate-spin' : ''}`} />
            {running ? 'Running...' : 'Run Due Now'}
          </button>
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" /> New Schedule
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 skeleton" />)}</div>
      ) : items.length === 0 ? (
        <div className="glass-card">
          <EmptyState
            title="No recurring schedules yet"
            description="Automate monthly salary, rent, subscriptions, or SIP investments with zero duplicate risk."
            action={<button type="button" onClick={openCreate} className="btn-primary"><Plus className="w-4 h-4" /> Add Schedule</button>}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((r) => (
            <div key={r.id} className={`glass-card p-5 transition ${!r.active ? 'opacity-65' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
                    style={{ background: `${r.categoryColor}1A`, borderColor: `${r.categoryColor}40` }}
                  >
                    <CategoryIcon name={r.categoryIcon} color={r.categoryColor} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold truncate">{r.title}</h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {r.categoryName} · {r.frequency}
                    </p>
                  </div>
                </div>
                <span className={`font-money text-lg font-bold shrink-0 ${r.type === 'INCOME' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {r.type === 'INCOME' ? '+' : '-'}{formatMoney(r.amount, currency)}
                </span>
              </div>

              <div className="mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="text-xs space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
                  <p>Next run: <strong style={{ color: 'var(--text-primary)' }}>{formatDate(r.nextRunDate)}</strong></p>
                  {r.lastGeneratedDate && <p>Last posted: {formatDate(r.lastGeneratedDate)}</p>}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggle(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                      r.active ? 'bg-amber-500/15 text-amber-400' : 'bg-emerald-500/15 text-emerald-400'
                    }`}
                  >
                    {r.active ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Resume</>}
                  </button>
                  <button type="button" onClick={() => openEdit(r)} aria-label={`Edit ${r.title}`} className="p-2 rounded-lg hover:bg-emerald-500/12 text-emerald-400 cursor-pointer">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => setDeleting(r)} aria-label={`Delete ${r.title}`} className="p-2 rounded-lg hover:bg-rose-500/12 text-rose-400 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Schedule' : 'New Recurring Schedule'}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {(['EXPENSE', 'INCOME'] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => form.setValue('type', t)}
                className={`py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                  activeType === t
                    ? t === 'INCOME' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                    : 'border-transparent'
                }`}
                style={activeType !== t ? { background: 'var(--bg-input)', color: 'var(--text-secondary)' } : undefined}
              >
                {t === 'INCOME' ? 'Income' : 'Expense'}
              </button>
            ))}
          </div>
          <div>
            <label htmlFor="rec-title" className="ft-label">Title *</label>
            <input id="rec-title" className="ft-input" placeholder="e.g., Apartment Rent, Netflix" {...form.register('title', { required: true })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rec-amt" className="ft-label">Amount ({currency}) *</label>
              <input id="rec-amt" type="number" step="0.01" min="0.01" inputMode="decimal" className="ft-input font-money font-bold" {...form.register('amount', { required: true, validate: (v) => Number(v) > 0 || 'Must be > 0' })} />
            </div>
            <div>
              <label htmlFor="rec-freq" className="ft-label">Frequency *</label>
              <select id="rec-freq" className="ft-select" {...form.register('frequency')}>
                {FREQUENCIES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rec-cat" className="ft-label">Category *</label>
              <select id="rec-cat" className="ft-select" {...form.register('categoryId', { required: true })}>
                {filteredCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="rec-method" className="ft-label">Payment Method</label>
              <select id="rec-method" className="ft-select" {...form.register('paymentMethod')}>
                {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rec-start" className="ft-label">Start Date *</label>
              <input id="rec-start" type="date" className="ft-input" {...form.register('startDate', { required: true })} />
            </div>
            <div>
              <label htmlFor="rec-end" className="ft-label">End Date (optional)</label>
              <input id="rec-end" type="date" className="ft-input" {...form.register('endDate')} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Saving...' : editing ? 'Save Schedule' : 'Create Schedule'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Schedule?"
        message={`Stop and remove "${deleting?.title}"? Already posted transactions remain safely in your ledger.`}
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
