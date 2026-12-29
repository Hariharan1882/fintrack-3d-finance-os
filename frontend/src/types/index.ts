export type TransactionType = 'INCOME' | 'EXPENSE';
export type PaymentMethod = 'CASH' | 'CARD' | 'BANK_TRANSFER' | 'UPI' | 'WALLET' | 'OTHER';
export type RecurrenceFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
export type ThemeMode = 'system' | 'light' | 'dark';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
  currency: string;
  monthlyIncomeTarget: number;
  themePreference: ThemeMode;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInMs: number;
  user: User;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  defaultCategory: boolean;
}

export interface Transaction {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  recurringId: string | null;
  type: TransactionType;
  amount: number;
  transactionDate: string;
  paymentMethod: PaymentMethod;
  description: string;
  notes: string | null;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Budget {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  month: number;
  year: number;
  limitAmount: number;
  spentAmount: number;
  remainingAmount: number;
  usagePercentage: number;
  status: 'ON_TRACK' | 'WARNING' | 'EXCEEDED';
}

export interface SavingsContribution {
  id: string;
  goalId: string;
  amount: number;
  contributionDate: string;
  note: string | null;
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  description: string | null;
  targetAmount: number;
  currentAmount: number;
  remainingAmount: number;
  progressPercentage: number;
  deadline: string | null;
  icon: string;
  color: string;
  allowOverContribution: boolean;
  completed: boolean;
  recentContributions: SavingsContribution[];
  createdAt: string;
}

export interface RecurringTransaction {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  title: string;
  type: TransactionType;
  amount: number;
  paymentMethod: PaymentMethod;
  frequency: RecurrenceFrequency;
  startDate: string;
  nextRunDate: string;
  endDate: string | null;
  lastGeneratedDate: string | null;
  notes: string | null;
  active: boolean;
}

export interface CategorySummary {
  categoryId: string;
  categoryName: string;
  color: string;
  icon: string;
  totalAmount: number;
  transactionCount: number;
  percentage: number;
}

export interface MonthlyTrendPoint {
  label: string;
  year: number;
  month: number;
  income: number;
  expense: number;
  netSavings: number;
}

export interface DashboardData {
  month: number;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  availableBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  savingsRate: number;
  totalBudgetLimit: number;
  totalBudgetSpent: number;
  budgetUsagePercentage: number;
  totalSavedInGoals: number;
  totalGoalTarget: number;
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  recentTransactions: Transaction[];
  expenseByCategory: CategorySummary[];
  monthlyTrend: MonthlyTrendPoint[];
}

export interface ReportData {
  periodType: 'MONTHLY' | 'YEARLY';
  year: number;
  month: number | null;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  transactionCount: number;
  expenseBreakdown: CategorySummary[];
  incomeBreakdown: CategorySummary[];
  timeline: MonthlyTrendPoint[];
  transactions: Transaction[];
}
