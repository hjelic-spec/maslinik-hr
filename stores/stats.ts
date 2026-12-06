import { create } from 'zustand';
import type { Expense, Report, DashboardStats } from '../lib/api-stats';
import {
  fetchExpenses, createExpense,
  fetchReports,
  fetchDashboardStats,
} from '../lib/api-stats';

interface StatsStore {
  stats: DashboardStats | null;
  expenses: Expense[];
  reports: Report[];
  loading: boolean;
  error: string | null;

  loadStats: (organizationId: string) => Promise<void>;
  loadExpenses: (organizationId: string, filters?: { groveId?: string; year?: number }) => Promise<void>;
  addExpense: (expense: Partial<Expense>) => Promise<Expense>;
  loadReports: (organizationId: string) => Promise<void>;
}

export const useStatsStore = create<StatsStore>((set) => ({
  stats: null,
  expenses: [],
  reports: [],
  loading: false,
  error: null,

  loadStats: async (organizationId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchDashboardStats(organizationId);
      set({ stats: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  loadExpenses: async (organizationId, filters) => {
    try {
      const data = await fetchExpenses(organizationId, filters);
      set({ expenses: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addExpense: async (expense) => {
    const result = await createExpense(expense);
    set((s) => ({ expenses: [result, ...s.expenses] }));
    return result;
  },

  loadReports: async (organizationId) => {
    try {
      const data = await fetchReports(organizationId);
      set({ reports: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },
}));
