import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Plus,
  Search,
  Trash2,
  SlidersHorizontal,
  Repeat,
} from 'lucide-react';
import { categoriesApi, transactionsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CategoryIcon } from '../components/IconResolver';
import { TransactionModal } from '../components/TransactionModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import type { LayoutOutletContext } from '../layouts/AppLayout';
import type { Category, PageResponse, PaymentMethod, Transaction, TransactionType } from '../types';
import { extractErrorMessage, formatDate, formatMoney, PAYMENT_METHODS, paymentMethodLabel } from '../utils/format';

export function TransactionsPage({ fixedType }: { fixedType: TransactionType }) {
  const { user } = useAuth();
  const toast = useToast();
  const { refreshTick } = useOutletContext<LayoutOutletContext>();
  const currency = user?.currency ?? 'INR';

  const [data, setData] = useState<PageResponse<Transaction> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState('transactionDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await transactionsApi.list({
        type: fixedType,
        categoryId: categoryId || undefined,
        paymentMethod: (paymentMethod || undefined) as PaymentMethod | undefined,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        q: q.trim() || undefined,
        page,
        size: 12,
        sortBy,
        sortDir,
      });
      setData(res);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [fixedType, categoryId, paymentMethod, fromDate, toDate, q, page, sortBy, sortDir, toast]);

  useEffect(() => {
    categoriesApi.list(fixedType).then(setCategories).catch(() => {});
  }, [fixedType]);

  useEffect(() => {
    setPage(0);
  }, [fixedType, categoryId, paymentMethod, fromDate, toDate, q, sortBy, sortDir]);

  useEffect(() => {
    load();
  }, [load, refreshTick]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await transactionsApi.remove(deleting.id);
      toast.success('Transaction deleted.');
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  const resetFilters = () => {
    setQ('');
    setCategoryId('');
    setPaymentMethod('');
    setFromDate('');
    setToDate('');
    setSortBy('transactionDate');
    setSortDir('desc');
  };

  const isIncome = fixedType === 'INCOME';
  const totalOnPage = (data?.content ?? []).reduce((sum, tx) => sum + Number(tx.amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${isIncome ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isIncome ? 'Inflows' : 'Outflows'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5 flex items-center gap-2.5">
            {isIncome ? <ArrowDownLeft className="w-7 h-7 text-emerald-400" /> : <ArrowUpRight className="w-7 h-7 text-rose-400" />}
            {isIncome ? 'Income Manager' : 'Expense Manager'}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {data ? `${data.totalElements} record(s) · Page subtotal ${formatMoney(totalOnPage, currency)}` : 'Loading entries...'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="btn-primary self-start"
        >
          <Plus className="w-4 h-4" />
          Add {isIncome ? 'Income' : 'Expense'}
        </button>
      </div>

      {/* Filters Toolbar */}
      <search className="glass-card p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${isIncome ? 'income' : 'expense'} description or notes...`}
              aria-label="Search transactions"
              className="ft-input pl-10"
            />
          </div>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label="Filter by category" className="ft-select">
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} aria-label="Filter by payment method" className="ft-select">
            <option value="">All Methods</option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} aria-label="From date" className="ft-input" />
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} aria-label="To date" className="ft-input" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
            <span style={{ color: 'var(--text-muted)' }}>Sort:</span>
            <select
              value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [field, dir] = e.target.value.split(':');
                setSortBy(field);
                setSortDir(dir as 'asc' | 'desc');
              }}
              aria-label="Sort transactions"
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold border cursor-pointer"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              <option value="transactionDate:desc">Newest first</option>
              <option value="transactionDate:asc">Oldest first</option>
              <option value="amount:desc">Highest amount</option>
              <option value="amount:asc">Lowest amount</option>
              <option value="description:asc">Description (A–Z)</option>
            </select>
          </div>
          {(q || categoryId || paymentMethod || fromDate || toDate) && (
            <button type="button" onClick={resetFilters} className="text-xs font-bold text-emerald-400 hover:underline cursor-pointer">
              Clear filters
            </button>
          )}
        </div>
      </search>

      {/* Responsive Table */}
      <div className="glass-card p-3 sm:p-5">
        {loading && !data ? (
          <div className="space-y-3 p-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 skeleton" />
            ))}
          </div>
        ) : !data || data.content.length === 0 ? (
          <EmptyState
            title={`No ${isIncome ? 'income' : 'expense'} records found`}
            description="Try adjusting your filters or record a new transaction."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" /> Add {isIncome ? 'Income' : 'Expense'}
              </button>
            }
          />
        ) : (
          <div tabIndex={0} role="region" aria-label={`${isIncome ? 'Income' : 'Expense'} table`} className="ft-table-wrapper">
            <table className="ft-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((tx) => (
                  <tr key={tx.id}>
                    <td data-label="Description">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
                          style={{ background: `${tx.categoryColor}1A`, borderColor: `${tx.categoryColor}40` }}
                        >
                          <CategoryIcon name={tx.categoryIcon} color={tx.categoryColor} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold flex items-center gap-1.5">
                            <span className="truncate">{tx.description}</span>
                            {tx.recurringId && (
                              <span title="Generated from recurring schedule" className="text-cyan-400">
                                <Repeat className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </p>
                          {tx.notes && (
                            <p className="text-xs truncate max-w-[260px]" style={{ color: 'var(--text-muted)' }}>
                              {tx.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td data-label="Category">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border"
                        style={{ background: `${tx.categoryColor}14`, borderColor: `${tx.categoryColor}35`, color: tx.categoryColor }}
                      >
                        {tx.categoryName}
                      </span>
                    </td>
                    <td data-label="Date" className="whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                      {formatDate(tx.transactionDate)}
                    </td>
                    <td data-label="Method" className="whitespace-nowrap text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {paymentMethodLabel(tx.paymentMethod)}
                    </td>
                    <td data-label="Amount" className={`font-money font-bold text-right whitespace-nowrap ${isIncome ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isIncome ? '+' : '-'}{formatMoney(tx.amount, currency)}
                    </td>
                    <td data-label="Actions">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          aria-label={`Edit ${tx.description}`}
                          onClick={() => {
                            setEditing(tx);
                            setModalOpen(true);
                          }}
                          className="p-2 rounded-lg hover:bg-emerald-500/12 text-emerald-400 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${tx.description}`}
                          onClick={() => setDeleting(tx)}
                          className="p-2 rounded-lg hover:bg-rose-500/12 text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between gap-4 pt-4 mt-2 border-t px-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Page {data.page + 1} of {data.totalPages} ({data.totalElements} total)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={data.page <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="btn-secondary !min-h-[36px] !py-1.5 !px-3 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <button
                type="button"
                disabled={data.page + 1 >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary !min-h-[36px] !py-1.5 !px-3 disabled:opacity-40"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <TransactionModal
        open={modalOpen}
        defaultType={fixedType}
        editing={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSaved={load}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Delete Transaction?"
        message={`This will permanently remove "${deleting?.description}" (${deleting ? formatMoney(deleting.amount, currency) : ''}) and recalculate your dashboard and budgets.`}
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
