import { create } from 'zustand';
import type { Harvest, OilPressing, OilLot, OilQuality } from '../lib/api-harvest';
import {
  fetchHarvests, createHarvest,
  fetchOilPressings, createOilPressing,
  fetchOilLots, createOilLot,
  fetchAllOilQuality, createOilQuality,
} from '../lib/api-harvest';

interface HarvestStore {
  harvests: Harvest[];
  pressings: OilPressing[];
  lots: OilLot[];
  qualities: OilQuality[];
  loading: boolean;
  error: string | null;

  loadHarvests: (organizationId: string) => Promise<void>;
  addHarvest: (harvest: Partial<Harvest>) => Promise<Harvest>;

  loadPressings: (organizationId: string) => Promise<void>;
  addPressing: (pressing: Partial<OilPressing>) => Promise<OilPressing>;

  loadLots: (organizationId: string) => Promise<void>;
  addLot: (lot: Partial<OilLot>) => Promise<OilLot>;

  loadQualities: (organizationId: string) => Promise<void>;
  addQuality: (quality: Partial<OilQuality>) => Promise<OilQuality>;
}

export const useHarvestStore = create<HarvestStore>((set) => ({
  harvests: [],
  pressings: [],
  lots: [],
  qualities: [],
  loading: false,
  error: null,

  loadHarvests: async (organizationId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchHarvests(organizationId);
      set({ harvests: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addHarvest: async (harvest) => {
    const result = await createHarvest(harvest);
    set((s) => ({ harvests: [result, ...s.harvests] }));
    return result;
  },

  loadPressings: async (organizationId) => {
    try {
      const data = await fetchOilPressings(organizationId);
      set({ pressings: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addPressing: async (pressing) => {
    const result = await createOilPressing(pressing);
    set((s) => ({ pressings: [result, ...s.pressings] }));
    return result;
  },

  loadLots: async (organizationId) => {
    try {
      const data = await fetchOilLots(organizationId);
      set({ lots: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addLot: async (lot) => {
    const result = await createOilLot(lot);
    set((s) => ({ lots: [result, ...s.lots] }));
    return result;
  },

  loadQualities: async (organizationId) => {
    try {
      const data = await fetchAllOilQuality(organizationId);
      set({ qualities: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addQuality: async (quality) => {
    const result = await createOilQuality(quality);
    set((s) => ({ qualities: [result, ...s.qualities] }));
    return result;
  },
}));
