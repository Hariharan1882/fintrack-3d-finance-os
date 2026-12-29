import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Modal } from './Modal';
import { categoriesApi, transactionsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage, PAYMENT_METHODS, todayIso } from '../utils/format';
import type { Category, PaymentMethod, Transaction, TransactionType } from '../types';

interface FormValues {
  type: TransactionType;
  amount: string;
  categoryId: string;
  transactionDate: string;
  paymentMethod: PaymentMethod;
  description: string;
  notes: string;
}

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  defaultType?: TransactionType;
  editing?: Transaction | null;
}

export function TransactionModal({
  open,
  onClose,
  onSaved,
  defaultType = 'EXPENSE',
  editing = null,
}: TransactionModalProps) {
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      type: defaultType,
      amount: '',
      categoryId: '',
      transactionDate: todayIso(),
      paymentMethod: 'UPI',
      description: '',
      notes: '',
    },
  });

  const activeType = watch('type');

  useEffect(() => {
    if (!open) return;
    categoriesApi
      .list()
      .then((cats) => setCategories(cats))
      .catch((err) => toast.error(extractErrorMessage(err)));

    if (editing) {
      reset({
        type: editing.type,
        amount: String(editing.amount),
        categoryId: editing.categoryId,
        transactionDate: editing.transactionDate,
        paymentMethod: editing.paymentMethod,
        description: editing.description,
        notes: editing.notes ?? '',
      });
    } else {
      reset({
        type: defaultType,
        amount: '',
        categoryId: '',
        transactionDate: todayIso(),
        paymentMethod: 'UPI',
        description: '',
        notes: '',
      });
    }
  }, [open, editing, defaultType, reset, toast]);

  const filteredCats = categories.filter((c) => c.type === activeType);

  useEffect(() => {
    if (!open || filteredCats.length === 0) return;
    const current = watch('categoryId');
    if (!current || !filteredCats.some((c) => c.id === current)) {
      setValue('categoryId', filteredCats[0].id);
    }
  }, [activeType, filteredCats, open, setValue, watch]);

  const onSubmit = async (vals: FormValues) => {
    setSubmitting(true);
    try {
      const payload = {
        type: vals.type,
        amount: Number(vals.amount),
        categoryId: vals.categoryId,
        transactionDate: vals.transactionDate,
        paymentMethod: vals.paymentMethod,
        description: vals.description.trim(),
        notes: vals.notes?.trim() || undefined,
      };
      if (editing) {
        await transactionsApi.update(editing.id, payload);
        toast.success('Transaction updated.');
      } else {
        await transactionsApi.create(payload);
        toast.success(vals.type === 'INCOME' ? 'Income recorded.' : 'Expense recorded.');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Transaction' : 'New Transaction'}
      subtitle="Every entry updates your live balance, budgets, and reports immediately."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Type switcher */}
        <div className="grid grid-cols-2 gap-2.5 p-1 rounded-2xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
          {(['EXPENSE', 'INCOME'] as TransactionType[]).map((t) => {
            const active = activeType === t;
            const isIncome = t === 'INCOME';
            return (
              <button
                key={t}
                type="button"
                onClick={() => setValue('type', t)}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                  active
                    ? isIncome
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                    : 'border border-transparent hover:bg-white/5'
                }`}
                style={!active ? { color: 'var(--text-secondary)' } : undefined}
              >
                {isIncome ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                {isIncome ? 'Income' : 'Expense'}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tx-amount" className="ft-label">
              Amount <span className="text-rose-400">*</span>
            </label>
            <input
              id="tx-amount"
              type="number"
              step="0.01"
              min="0.01"
              inputMode="decimal"
              placeholder="0.00"
              aria-invalid={!!errors.amount}
              className="ft-input font-money text-lg font-bold"
              {...register('amount', {
                required: 'Amount is required',
                validate: (v) => (Number(v) > 0 ? true : 'Amount must be greater than zero'),
              })}
            />
            {errors.amount && <p className="text-xs text-rose-400 mt-1">{errors.amount.message}</p>}
          </div>

          <div>
            <label htmlFor="tx-date" className="ft-label">
              Date <span className="text-rose-400">*</span>
            </label>
            <input
              id="tx-date"
              type="date"
              aria-invalid={!!errors.transactionDate}
              className="ft-input"
              {...register('transactionDate', { required: 'Date is required' })}
            />
            {errors.transactionDate && <p className="text-xs text-rose-400 mt-1">{errors.transactionDate.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="tx-desc" className="ft-label">
            Description <span className="text-rose-400">*</span>
          </label>
          <input
            id="tx-desc"
            type="text"
            placeholder={activeType === 'INCOME' ? 'e.g., Monthly Salary, Client Invoice' : 'e.g., Groceries, Rent, Coffee'}
            aria-invalid={!!errors.description}
            className="ft-input"
            {...register('description', { required: 'Description is required', maxLength: 200 })}
          />
          {errors.description && <p className="text-xs text-rose-400 mt-1">{errors.description.message}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tx-category" className="ft-label">
              Category <span className="text-rose-400">*</span>
            </label>
            <select
              id="tx-category"
              className="ft-select"
              aria-invalid={!!errors.categoryId}
              {...register('categoryId', { required: 'Category is required' })}
            >
              {filteredCats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="text-xs text-rose-400 mt-1">{errors.categoryId.message}</p>}
          </div>

          <div>
            <label htmlFor="tx-method" className="ft-label">
              Payment Method
            </label>
            <select id="tx-method" className="ft-select" {...register('paymentMethod')}>
              {PAYMENT_METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="tx-notes" className="ft-label">
            Notes (optional)
          </label>
          <textarea
            id="tx-notes"
            rows={2}
            placeholder="Add any extra details or receipt reference..."
            className="ft-textarea resize-none"
            {...register('notes')}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary min-w-36">
            {submitting ? 'Saving...' : editing ? 'Save Changes' : `Add ${activeType === 'INCOME' ? 'Income' : 'Expense'}`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
