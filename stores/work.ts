import { create } from 'zustand';
import type { WorkType, WorkLog } from '../lib/types';
import type { CalendarEntry } from '../lib/api-work';
import {
  fetchWorkTypes, fetchWorkLogs, createWorkLog,
  fetchCalendarEntries,
} from '../lib/api-work';

interface WorkStore {
  workTypes: WorkType[];
  workLogs: WorkLog[];
  calendarEntries: CalendarEntry[];
  loading: boolean;
  error: string | null;

  loadWorkTypes: () => Promise<void>;
  loadWorkLogs: (filters: { organizationId?: string; groveId?: string; treeId?: string }) => Promise<void>;
  addWorkLog: (log: Partial<WorkLog>) => Promise<WorkLog>;
  loadCalendar: (region?: string) => Promise<void>;
}

export const useWorkStore = create<WorkStore>((set) => ({
  workTypes: [],
  workLogs: [],
  calendarEntries: [],
  loading: false,
  error: null,

  loadWorkTypes: async () => {
    try {
      const data = await fetchWorkTypes();
      set({ workTypes: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  loadWorkLogs: async (filters) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchWorkLogs(filters);
      set({ workLogs: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addWorkLog: async (log) => {
    const result = await createWorkLog(log);
    set((s) => ({ workLogs: [result, ...s.workLogs] }));
    return result;
  },

  loadCalendar: async (region) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchCalendarEntries(region);
      set({ calendarEntries: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },
}));
