import { create } from 'zustand';
import type { PhenologyObservation } from '../lib/types';
import type { SoilAnalysis, LeafAnalysis, FertilizationLog } from '../lib/api-phenology';
import {
  fetchPhenologyObservations,
  createPhenologyObservation,
  fetchSoilAnalyses,
  createSoilAnalysis,
  fetchLeafAnalyses,
  createLeafAnalysis,
  fetchFertilizationLogs,
  createFertilizationLog,
} from '../lib/api-phenology';

interface PhenologyStore {
  observations: PhenologyObservation[];
  soilAnalyses: SoilAnalysis[];
  leafAnalyses: LeafAnalysis[];
  fertilizationLogs: FertilizationLog[];
  loading: boolean;
  error: string | null;

  loadObservations: (orgId: string, filters?: { groveId?: string; treeId?: string }) => Promise<void>;
  addObservation: (obs: Partial<PhenologyObservation>) => Promise<PhenologyObservation>;

  loadSoilAnalyses: (groveId: string) => Promise<void>;
  addSoilAnalysis: (analysis: Partial<SoilAnalysis>) => Promise<SoilAnalysis>;

  loadLeafAnalyses: (groveId: string) => Promise<void>;
  addLeafAnalysis: (analysis: Partial<LeafAnalysis>) => Promise<LeafAnalysis>;

  loadFertilizationLogs: (groveId: string) => Promise<void>;
  addFertilizationLog: (log: Partial<FertilizationLog>) => Promise<FertilizationLog>;
}

export const usePhenologyStore = create<PhenologyStore>((set) => ({
  observations: [],
  soilAnalyses: [],
  leafAnalyses: [],
  fertilizationLogs: [],
  loading: false,
  error: null,

  loadObservations: async (orgId, filters) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchPhenologyObservations(orgId, filters);
      set({ observations: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addObservation: async (obs) => {
    const result = await createPhenologyObservation(obs);
    set((s) => ({ observations: [result, ...s.observations] }));
    return result;
  },

  loadSoilAnalyses: async (groveId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchSoilAnalyses(groveId);
      set({ soilAnalyses: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addSoilAnalysis: async (analysis) => {
    const result = await createSoilAnalysis(analysis);
    set((s) => ({ soilAnalyses: [result, ...s.soilAnalyses] }));
    return result;
  },

  loadLeafAnalyses: async (groveId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchLeafAnalyses(groveId);
      set({ leafAnalyses: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addLeafAnalysis: async (analysis) => {
    const result = await createLeafAnalysis(analysis);
    set((s) => ({ leafAnalyses: [result, ...s.leafAnalyses] }));
    return result;
  },

  loadFertilizationLogs: async (groveId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchFertilizationLogs(groveId);
      set({ fertilizationLogs: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addFertilizationLog: async (log) => {
    const result = await createFertilizationLog(log);
    set((s) => ({ fertilizationLogs: [result, ...s.fertilizationLogs] }));
    return result;
  },
}));
