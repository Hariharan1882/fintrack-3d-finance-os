import { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3, Download, FileSpreadsheet, FileText } from 'lucide-react';
import { reportsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TiltCard3D } from '../components/TiltCard3D';
import { EmptyState } from '../components/EmptyState';
import type { ReportData } from '../types';
import { extractErrorMessage, formatCompactMoney, formatDate, formatMoney, MONTH_NAMES } from '../utils/format';

export function ReportsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency ?? 'INR';
  const now = new Date();

  const [periodType, setPeriodType] = useState<'MONTHLY' | 'YEARLY'>('YEARLY');
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<'csv' | 'pdf' | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportsApi.get(year, periodType === 'MONTHLY' ? month : null);
      setReport(res);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [year, month, periodType, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async (kind: 'csv' | 'pdf') => {
    setExporting(kind);
    try {
      if (kind === 'csv') await reportsApi.downloadCsv(year, periodType === 'MONTHLY' ? month : null);
      else await reportsApi.downloadPdf(year, periodType === 'MONTHLY' ? month : null);
      toast.success(`Exported ${kind.toUpperCase()} report.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">Analytics & Exports</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5 flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-emerald-400" /> Financial Reports
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 rounded-xl border" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            {(['MONTHLY', 'YEARLY'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriodType(p)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition ${periodType === p ? 'bg-emerald-500/20 text-emerald-400' : ''}`}
                style={periodType !== p ? { color: 'var(--text-secondary)' } : undefined}
              >
                {p === 'MONTHLY' ? 'Monthly' : 'Yearly'}
              </button>
            ))}
          </div>

          {periodType === 'MONTHLY' && (
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))} aria-label="Report month" className="ft-select !w-auto !min-h-[40px] !py-1.5">
              {MONTH_NAMES.map((m, idx) => (
                <option key={m} value={idx + 1}>{m}</option>
              ))}
            </select>
          )}

          <select value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Report year" className="ft-select !w-auto !min-h-[40px] !py-1.5">
            {[now.getFullYear() - 2, now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          <button type="button" disabled={!!exporting} onClick={() => handleExport('csv')} className="btn-secondary !min-h-[40px] !py-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            {exporting === 'csv' ? 'Exporting...' : 'CSV'}
          </button>
          <button type="button" disabled={!!exporting} onClick={() => handleExport('pdf')} className="btn-primary !min-h-[40px] !py-2">
            <FileText className="w-4 h-4" />
            {exporting === 'pdf' ? 'Generating...' : 'PDF Report'}
          </button>
        </div>
      </div>

      {loading && !report ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <div key={i} className="h-28 skeleton" />)}</div>
          <div className="h-80 skeleton" />
        </div>
      ) : report && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Income', value: formatMoney(report.totalIncome, currency), color: 'text-emerald-400' },
              { label: 'Expenses', value: formatMoney(report.totalExpenses, currency), color: 'text-rose-400' },
              { label: 'Net Savings', value: formatMoney(report.netSavings, currency), color: report.netSavings >= 0 ? 'text-cyan-400' : 'text-rose-400' },
              { label: 'Savings Rate', value: `${report.savingsRate.toFixed(1)}%`, color: 'text-emerald-300' },
            ].map((k) => (
              <TiltCard3D key={k.label} intensity={5} className="glass-card p-5">
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{k.label}</p>
                <p className={`font-money text-2xl font-bold mt-2 ${k.color}`}>{k.value}</p>
                <p className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>{report.transactionCount} transactions</p>
              </TiltCard3D>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 glass-card p-5 sm:p-6">
              <h2 className="text-lg font-bold mb-4">
                {periodType === 'YEARLY' ? `${year} Monthly Cash Flow` : `${MONTH_NAMES[month - 1]} ${year} Summary`}
              </h2>
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.timeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(v) => formatCompactMoney(v, currency)} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={64} />
                    <Tooltip
                      contentStyle={{ background: '#0C1730', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '14px', color: '#F1F5F9' }}
                      formatter={(val: number) => formatMoney(val, currency)}
                    />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#10B981" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expense" name="Expense" fill="#F43F5E" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 glass-card p-5 sm:p-6">
              <h2 className="text-lg font-bold mb-4">Top Expense Categories</h2>
              {report.expenseBreakdown.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No expenses in this period.</p>
              ) : (
                <div className="space-y-3.5">
                  {report.expenseBreakdown.map((c) => (
                    <div key={c.categoryId}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-semibold truncate">{c.categoryName}</span>
                        <span className="font-money font-bold">{formatMoney(c.totalAmount, currency)} ({c.percentage}%)</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(148,163,184,0.16)' }}>
                        <div className="h-full rounded-full" style={{ width: `${Math.min(100, c.percentage)}%`, background: c.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="glass-card p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Period Ledger</h2>
              <button type="button" onClick={() => handleExport('csv')} className="text-xs font-bold text-emerald-400 inline-flex items-center gap-1 hover:underline cursor-pointer">
                <Download className="w-3.5 h-3.5" /> Download CSV
              </button>
            </div>
            {report.transactions.length === 0 ? (
              <EmptyState title="No transactions in this period" description="Try switching to another month or year." />
            ) : (
              <div tabIndex={0} role="region" aria-label="Report transactions ledger" className="ft-table-wrapper max-h-[420px]">
                <table className="ft-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Category</th>
                      <th>Description</th>
                      <th className="text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td data-label="Date">{formatDate(tx.transactionDate)}</td>
                        <td data-label="Type">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${tx.type === 'INCOME' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                            {tx.type}
                          </span>
                        </td>
                        <td data-label="Category">{tx.categoryName}</td>
                        <td data-label="Description" className="font-medium">{tx.description}</td>
                        <td data-label="Amount" className={`font-money font-bold text-right ${tx.type === 'INCOME' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {tx.type === 'INCOME' ? '+' : '-'}{formatMoney(tx.amount, currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
