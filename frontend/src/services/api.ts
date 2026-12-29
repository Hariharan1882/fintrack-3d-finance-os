import axios from 'axios';
import type {
  AuthResponse,
  Budget,
  Category,
  DashboardData,
  PageResponse,
  PaymentMethod,
  RecurrenceFrequency,
  RecurringTransaction,
  ReportData,
  SavingsGoal,
  Transaction,
  TransactionType,
  User,
} from '../types';

export const TOKEN_KEY = 'fintrack_token';
export const API_URL_KEY = 'fintrack_api_base_url';

function resolveBaseUrl(): string {
  try {
    const custom = localStorage.getItem(API_URL_KEY);
    if (custom && custom.trim()) return custom.trim().replace(/\/$/, '');
  } catch {
    // ignore
  }
  const envUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (envUrl && envUrl.trim()) return envUrl.trim().replace(/\/$/, '');
  return '/api';
}

export const api = axios.create({
  baseURL: resolveBaseUrl(),
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  config.baseURL = resolveBaseUrl();
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore
  }
  return config;
});

let unauthorizedHandler: (() => void) | null = null;
export function setUnauthorizedHandler(fn: () => void) {
  unauthorizedHandler = fn;
}

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url ?? '';
    if (err.response?.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
      unauthorizedHandler?.();
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (data: { fullName: string; email: string; password: string; currency: string }) =>
    api.post<AuthResponse>('/auth/register', data).then((r) => r.data),
  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data).then((r) => r.data),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
  updateProfile: (data: { fullName: string; currency: string; monthlyIncomeTarget: number; themePreference: string }) =>
    api.put<User>('/profile', data).then((r) => r.data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put<{ message: string }>('/profile/password', data).then((r) => r.data),
  seedSample: () => api.post<{ seeded: boolean; message: string; transactionsCreated?: number }>('/profile/seed-sample').then((r) => r.data),
};

export const dashboardApi = {
  get: (month: number, year: number) =>
    api.get<DashboardData>('/dashboard', { params: { month, year } }).then((r) => r.data),
};

export const categoriesApi = {
  list: (type?: TransactionType) =>
    api.get<Category[]>('/categories', { params: type ? { type } : undefined }).then((r) => r.data),
  create: (data: { name: string; type: TransactionType; icon: string; color: string }) =>
    api.post<Category>('/categories', data).then((r) => r.data),
  update: (id: string, data: { name: string; type: TransactionType; icon: string; color: string }) =>
    api.put<Category>(`/categories/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/categories/${id}`),
};

export interface TransactionQuery {
  type?: TransactionType;
  categoryId?: string;
  paymentMethod?: PaymentMethod;
  fromDate?: string;
  toDate?: string;
  q?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export interface TransactionPayload {
  categoryId: string;
  type: TransactionType;
  amount: number;
  transactionDate: string;
  paymentMethod: PaymentMethod;
  description: string;
  notes?: string;
}

export const transactionsApi = {
  list: (params: TransactionQuery) =>
    api.get<PageResponse<Transaction>>('/transactions', { params }).then((r) => r.data),
  create: (data: TransactionPayload) =>
    api.post<Transaction>('/transactions', data).then((r) => r.data),
  update: (id: string, data: TransactionPayload) =>
    api.put<Transaction>(`/transactions/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/transactions/${id}`),
};

export const budgetsApi = {
  list: (month: number, year: number) =>
    api.get<Budget[]>('/budgets', { params: { month, year } }).then((r) => r.data),
  create: (data: { categoryId: string; month: number; year: number; limitAmount: number }) =>
    api.post<Budget>('/budgets', data).then((r) => r.data),
  update: (id: string, data: { categoryId: string; month: number; year: number; limitAmount: number }) =>
    api.put<Budget>(`/budgets/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/budgets/${id}`),
};

export const savingsApi = {
  list: () => api.get<SavingsGoal[]>('/savings').then((r) => r.data),
  create: (data: {
    title: string;
    description?: string;
    targetAmount: number;
    deadline?: string | null;
    icon: string;
    color: string;
    allowOverContribution: boolean;
  }) => api.post<SavingsGoal>('/savings', data).then((r) => r.data),
  update: (
    id: string,
    data: {
      title: string;
      description?: string;
      targetAmount: number;
      deadline?: string | null;
      icon: string;
      color: string;
      allowOverContribution: boolean;
    }
  ) => api.put<SavingsGoal>(`/savings/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/savings/${id}`),
  addContribution: (goalId: string, data: { amount: number; contributionDate: string; note?: string }) =>
    api.post<SavingsGoal>(`/savings/${goalId}/contributions`, data).then((r) => r.data),
  removeContribution: (contributionId: string) =>
    api.delete<SavingsGoal>(`/savings/contributions/${contributionId}`).then((r) => r.data),
};

export const recurringApi = {
  list: () => api.get<RecurringTransaction[]>('/recurring').then((r) => r.data),
  create: (data: {
    categoryId: string;
    title: string;
    type: TransactionType;
    amount: number;
    paymentMethod: PaymentMethod;
    frequency: RecurrenceFrequency;
    startDate: string;
    endDate?: string | null;
    notes?: string;
    active: boolean;
  }) => api.post<RecurringTransaction>('/recurring', data).then((r) => r.data),
  update: (
    id: string,
    data: {
      categoryId: string;
      title: string;
      type: TransactionType;
      amount: number;
      paymentMethod: PaymentMethod;
      frequency: RecurrenceFrequency;
      startDate: string;
      endDate?: string | null;
      notes?: string;
      active: boolean;
    }
  ) => api.put<RecurringTransaction>(`/recurring/${id}`, data).then((r) => r.data),
  toggle: (id: string) => api.patch<RecurringTransaction>(`/recurring/${id}/toggle`).then((r) => r.data),
  remove: (id: string) => api.delete(`/recurring/${id}`),
  runDue: (upToDate?: string) =>
    api.post<{ generatedCount: number; skippedDuplicates: number }>('/recurring/run-due', null, {
      params: upToDate ? { upToDate } : undefined,
    }).then((r) => r.data),
};

export const reportsApi = {
  get: (year: number, month?: number | null) =>
    api.get<ReportData>('/reports', { params: month ? { year, month } : { year } }).then((r) => r.data),
  downloadCsv: async (year: number, month?: number | null) => {
    const res = await api.get('/reports/export/csv', {
      params: month ? { year, month } : { year },
      responseType: 'blob',
    });
    const filename = month ? `fintrack-report-${year}-${String(month).padStart(2, '0')}.csv` : `fintrack-report-${year}.csv`;
    triggerBlobDownload(res.data, filename);
  },
  downloadPdf: async (year: number, month?: number | null) => {
    const res = await api.get('/reports/export/pdf', {
      params: month ? { year, month } : { year },
      responseType: 'blob',
    });
    const filename = month ? `fintrack-report-${year}-${String(month).padStart(2, '0')}.pdf` : `fintrack-report-${year}.pdf`;
    triggerBlobDownload(res.data, filename);
  },
};

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
