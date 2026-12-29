import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  PiggyBank,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { authApi, dashboardApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { WealthCard3D } from '../components/WealthCard3D';
import { TiltCard3D } from '../components/TiltCard3D';
import { VaultScene3D } from '../components/VaultScene3D';
import { CategoryIcon } from '../components/IconResolver';
import { DashboardSkeleton, EmptyState } from '../components/EmptyState';
import { TransactionModal } from '../components/TransactionModal';
import type { LayoutOutletContext } from '../layouts/AppLayout';
import type { DashboardData, Transaction } from '../types';
import {
  extractErrorMessage,
  formatCompactMoney,
  formatDate,
  formatMoney,
  MONTH_NAMES,
} from '../utils/format';

export function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const { refreshTick, openQuickAdd } = useOutletContext<LayoutOutletContext>();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const currency = user?.currency ?? 'INR';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await dashboardApi.get(month, year);
      setData(res);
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

  const handleSeedSample = async () => {
    setSeeding(true);
    try {
      const res = await authApi.seedSample();
      if (res.seeded) toast.success(`Loaded ${res.transactionsCreated} sample records into PostgreSQL!`);
      else toast.info(res.message);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  if (loading && !data) return <DashboardSkeleton />;

  const isEmpty =
    data &&
    data.totalIncome === 0 &&
    data.totalExpenses === 0 &&
    data.recentTransactions.length === 0 &&
    data.savingsGoals.length === 0;

  return (
    <div className="space-y-6">
      {/* Header row with Month Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
            Financial Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">
            Good day, {user?.fullName?.split(' ')[0]}
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-2xl border self-start" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-emerald-500/12 cursor-pointer"
          >
            <ChevronLeft className="w-4.5 h-4.5" />
          </button>
          <span className="px-3 text-sm font-bold min-w-[136px] text-center">
            {MONTH_NAMES[month - 1]} {year}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-emerald-500/12 cursor-pointer"
          >
            <ChevronRight className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Empty Account Onboarding Banner */}
      {isEmpty && (
        <div className="glass-card-strong p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6">
          <div className="w-44 h-36 shrink-0">
            <VaultScene3D compact className="w-full h-full" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-xl font-extrabold">Your FinTrack vault is ready</h2>
            <p className="text-sm mt-1.5 max-w-xl" style={{ color: 'var(--text-secondary)' }}>
              Start by adding your first real income or expense transaction, or populate realistic sample records into your PostgreSQL database to explore every chart, budget, and savings vault immediately.
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-5">
              <button type="button" onClick={openQuickAdd} className="btn-primary">
                <Plus className="w-4 h-4" /> Add First Transaction
              </button>
              <button type="button" disabled={seeding} onClick={handleSeedSample} className="btn-secondary">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                {seeding ? 'Populating PostgreSQL...' : 'Load Sample Data'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Row: 3D Wealth Card + 4 KPI Tilt Cards */}
      {data && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-5">
              <WealthCard3D
                holderName={user?.fullName ?? 'Account Holder'}
                balance={data.availableBalance}
                monthlyIncome={data.monthlyIncome}
                monthlyExpenses={data.monthlyExpenses}
                savingsRate={data.savingsRate}
                currency={currency}
              />
            </div>

            <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <KpiCard
                label="Total Income"
                value={formatMoney(data.totalIncome, currency)}
                sub={`${formatMoney(data.monthlyIncome, currency)} in ${MONTH_NAMES[month - 1].slice(0, 3)}`}
                icon={ArrowDownLeft}
                accent="emerald"
              />
              <KpiCard
                label="Total Expenses"
                value={formatMoney(data.totalExpenses, currency)}
                sub={`${formatMoney(data.monthlyExpenses, currency)} in ${MONTH_NAMES[month - 1].slice(0, 3)}`}
                icon={ArrowUpRight}
                accent="rose"
              />
              <KpiCard
                label="Monthly Savings"
                value={formatMoney(data.monthlySavings, currency)}
                sub={`${data.savingsRate.toFixed(1)}% savings rate`}
                icon={PiggyBank}
                accent="cyan"
              />
              <KpiCard
                label="Budget Usage"
                value={data.totalBudgetLimit > 0 ? `${data.budgetUsagePercentage.toFixed(0)}%` : 'No Budget'}
                sub={
                  data.totalBudgetLimit > 0
                    ? `${formatMoney(data.totalBudgetSpent, currency)} of ${formatMoney(data.totalBudgetLimit, currency)}`
                    : 'Set monthly category limits'
                }
                icon={Wallet}
                accent={data.budgetUsagePercentage > 100 ? 'rose' : data.budgetUsagePercentage >= 80 ? 'amber' : 'emerald'}
                progress={data.totalBudgetLimit > 0 ? Math.min(100, data.budgetUsagePercentage) : undefined}
              />
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 glass-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                    Income vs Expense
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    6-month cash flow performance from PostgreSQL
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Income
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-rose-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> Expense
                  </span>
                </div>
              </div>
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyTrend} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.42} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.34} />
                        <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(v) => formatCompactMoney(v, currency)}
                      tick={{ fill: '#94A3B8', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={62}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#0C1730',
                        border: '1px solid rgba(16,185,129,0.3)',
                        borderRadius: '14px',
                        color: '#F1F5F9',
                      }}
                      formatter={(val: number) => formatMoney(val, currency)}
                    />
                    <Area type="monotone" dataKey="income" name="Income" stroke="#10B981" strokeWidth={2.5} fill="url(#incGrad)" />
                    <Area type="monotone" dataKey="expense" name="Expense" stroke="#F43F5E" strokeWidth={2.5} fill="url(#expGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 glass-card p-5 sm:p-6 flex flex-col">
              <h2 className="text-lg font-bold mb-1">Expense Breakdown</h2>
              <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
                {MONTH_NAMES[month - 1]} {year} by category
              </p>
              {data.expenseByCategory.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-sm" style={{ color: 'var(--text-muted)' }}>
                  No expenses in this month yet.
                </div>
              ) : (
                <>
                  <div className="h-[190px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.expenseByCategory}
                          dataKey="totalAmount"
                          nameKey="categoryName"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {data.expenseByCategory.map((c) => (
                            <Cell key={c.categoryId} fill={c.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: '#0C1730',
                            border: '1px solid rgba(16,185,129,0.3)',
                            borderRadius: '12px',
                            color: '#F1F5F9',
                          }}
                          formatter={(val: number) => formatMoney(val, currency)}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 mt-2 max-h-36 overflow-y-auto pr-1">
                    {data.expenseByCategory.slice(0, 5).map((cat) => (
                      <div key={cat.categoryId} className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: cat.color }} />
                          <span className="truncate font-medium">{cat.categoryName}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 font-money">
                          <span style={{ color: 'var(--text-muted)' }}>{cat.percentage}%</span>
                          <span className="font-semibold">{formatMoney(cat.totalAmount, currency)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Bottom Row: Recent Transactions + Budgets & Savings Progress */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 glass-card p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Recent Transactions</h2>
                <Link to="/expenses" className="text-xs font-bold text-emerald-400 hover:underline">
                  View all
                </Link>
              </div>
              {data.recentTransactions.length === 0 ? (
                <EmptyState
                  title="No transactions yet"
                  description="Record your income or daily expenses to see them here."
                  action={
                    <button type="button" onClick={openQuickAdd} className="btn-primary">
                      <Plus className="w-4 h-4" /> Add Entry
                    </button>
                  }
                />
              ) : (
                <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {data.recentTransactions.map((tx) => {
                    const isInc = tx.type === 'INCOME';
                    return (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => setEditingTx(tx)}
                        className="w-full flex items-center justify-between gap-3 py-3.5 px-2 -mx-2 rounded-xl hover:bg-emerald-500/6 transition text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                            style={{ background: `${tx.categoryColor}1A`, borderColor: `${tx.categoryColor}40` }}
                          >
                            <CategoryIcon name={tx.categoryIcon} color={tx.categoryColor} className="w-4.5 h-4.5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{tx.description}</p>
                            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                              {tx.categoryName} · {formatDate(tx.transactionDate)}
                            </p>
                          </div>
                        </div>
                        <span className={`font-money text-sm font-bold shrink-0 ${isInc ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {isInc ? '+' : '-'}{formatMoney(tx.amount, currency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-5">
              {/* Budgets summary */}
              <div className="glass-card p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold">Monthly Budgets</h2>
                  <Link to="/budgets" className="text-xs font-bold text-emerald-400 hover:underline">
                    Manage
                  </Link>
                </div>
                {data.budgets.length === 0 ? (
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    No budgets set for {MONTH_NAMES[month - 1]}. Create category caps to track spending automatically.
                  </p>
                ) : (
                  <div className="space-y-3.5">
                    {data.budgets.slice(0, 4).map((b) => {
                      const barColor =
                        b.status === 'EXCEEDED' ? '#F43F5E' : b.status === 'WARNING' ? '#F59E0B' : '#10B981';
                      return (
                        <div key={b.id}>
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="font-semibold">{b.categoryName}</span>
                            <span className="font-money" style={{ color: 'var(--text-secondary)' }}>
                              {formatMoney(b.spentAmount, currency)} / {formatMoney(b.limitAmount, currency)}
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'rgba(148,163,184,0.14)' }}>
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(100, b.usagePercentage)}%`, background: barColor }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Savings progress */}
              <div className="glass-card p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Target className="w-5 h-5 text-emerald-400" />
                    Savings Vaults
                  </h2>
                  <Link to="/savings" className="text-xs font-bold text-emerald-400 hover:underline">
                    View all
                  </Link>
                </div>
                {data.savingsGoals.length === 0 ? (
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    No savings goals yet. Set a target to watch your vaults grow.
                  </p>
                ) : (
                  <div className="space-y-3.5">
                    {data.savingsGoals.slice(0, 3).map((g) => (
                      <div key={g.id}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-semibold truncate">{g.title}</span>
                          <span className="font-money text-emerald-400 font-bold">{g.progressPercentage.toFixed(0)}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'rgba(148,163,184,0.14)' }}>
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, g.progressPercentage)}%`, background: g.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <TransactionModal
        open={!!editingTx}
        editing={editingTx}
        onClose={() => setEditingTx(null)}
        onSaved={load}
      />
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
  progress,
}: {
  label: string;
  value: string;
  sub: string;
  icon: typeof Wallet;
  accent: 'emerald' | 'rose' | 'cyan' | 'amber';
  progress?: number;
}) {
  const styles = {
    emerald: { iconBg: 'bg-emerald-500/14 border-emerald-500/30 text-emerald-400', bar: '#10B981' },
    rose: { iconBg: 'bg-rose-500/14 border-rose-500/30 text-rose-400', bar: '#F43F5E' },
    cyan: { iconBg: 'bg-cyan-500/14 border-cyan-500/30 text-cyan-400', bar: '#22D3EE' },
    amber: { iconBg: 'bg-amber-500/14 border-amber-500/30 text-amber-400', bar: '#F59E0B' },
  }[accent];

  return (
    <TiltCard3D intensity={6} className="glass-card p-5 h-full flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          {label}
        </p>
        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${styles.iconBg}`}>
          <Icon className="w-4.5 h-4.5" />
        </div>
      </div>
      <div className="mt-4">
        <p className="font-money text-2xl font-bold tracking-tight">{value}</p>
        <p className="text-xs mt-1 truncate" style={{ color: 'var(--text-secondary)' }}>
          {sub}
        </p>
        {progress !== undefined && (
          <div className="h-1.5 w-full rounded-full mt-3 overflow-hidden" style={{ background: 'rgba(148,163,184,0.16)' }}>
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: styles.bar }} />
          </div>
        )}
      </div>
    </TiltCard3D>
  );
}
