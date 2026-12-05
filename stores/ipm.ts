import { create } from 'zustand';
import type {
  PestTrap, TrapCount, PestThreshold, PlantProtectionProduct, SprayLog,
} from '../lib/api-ipm';
import {
  fetchPestTraps, createPestTrap,
  fetchTrapCounts, fetchRecentTrapCounts, createTrapCount,
  fetchPestThresholds,
  fetchProducts,
  fetchSprayLogs, createSprayLog,
} from '../lib/api-ipm';

interface IPMStore {
  traps: PestTrap[];
  trapCounts: TrapCount[];
  recentCounts: TrapCount[];
  thresholds: PestThreshold[];
  products: PlantProtectionProduct[];
  sprayLogs: SprayLog[];
  loading: boolean;
  error: string | null;

  loadTraps: (groveId: string) => Promise<void>;
  addTrap: (trap: Partial<PestTrap>) => Promise<PestTrap>;

  loadTrapCounts: (trapId: string) => Promise<void>;
  loadRecentCounts: (groveId: string, days?: number) => Promise<void>;
  addTrapCount: (count: Partial<TrapCount>) => Promise<TrapCount>;

  loadThresholds: () => Promise<void>;
  loadProducts: () => Promise<void>;

  loadSprayLogs: (groveId: string) => Promise<void>;
  addSprayLog: (log: Partial<SprayLog>) => Promise<SprayLog>;
}

export const useIPMStore = create<IPMStore>((set) => ({
  traps: [],
  trapCounts: [],
  recentCounts: [],
  thresholds: [],
  products: [],
  sprayLogs: [],
  loading: false,
  error: null,

  loadTraps: async (groveId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchPestTraps(groveId);
      set({ traps: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addTrap: async (trap) => {
    const result = await createPestTrap(trap);
    set((s) => ({ traps: [result, ...s.traps] }));
    return result;
  },

  loadTrapCounts: async (trapId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchTrapCounts(trapId);
      set({ trapCounts: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  loadRecentCounts: async (groveId, days) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchRecentTrapCounts(groveId, days);
      set({ recentCounts: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addTrapCount: async (count) => {
    const result = await createTrapCount(count);
    set((s) => ({ trapCounts: [result, ...s.trapCounts], recentCounts: [result, ...s.recentCounts] }));
    return result;
  },

  loadThresholds: async () => {
    try {
      const data = await fetchPestThresholds();
      set({ thresholds: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  loadProducts: async () => {
    try {
      const data = await fetchProducts();
      set({ products: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  loadSprayLogs: async (groveId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchSprayLogs(groveId);
      set({ sprayLogs: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addSprayLog: async (log) => {
    const result = await createSprayLog(log);
    set((s) => ({ sprayLogs: [result, ...s.sprayLogs] }));
    return result;
  },
}));
