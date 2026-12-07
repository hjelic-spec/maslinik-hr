import { create } from 'zustand';
import type { CurrentWeather, DailyForecast } from '../lib/weather';
import type { IrrigationSystem, IrrigationLog } from '../lib/api-irrigation';
import type { WeatherDataRow } from '../lib/api-weather-data';
import { fetchWeather } from '../lib/weather';
import {
  fetchIrrigationSystems, createIrrigationSystem,
  fetchIrrigationLogs, createIrrigationLog,
} from '../lib/api-irrigation';
import {
  fetchStoredWeatherData,
  syncWeatherDataForGrove,
  syncAllGrovesWeather,
} from '../lib/api-weather-data';

interface WeatherStore {
  current: CurrentWeather | null;
  daily: DailyForecast[];
  storedData: WeatherDataRow[];
  systems: IrrigationSystem[];
  irrigationLogs: IrrigationLog[];
  loading: boolean;
  syncing: boolean;
  error: string | null;

  loadWeather: (lat: number, lng: number) => Promise<void>;

  loadStoredData: (groveId: string, startDate: string, endDate: string) => Promise<void>;
  syncGroveWeather: (groveId: string, lat: number, lng: number) => Promise<{ synced: number }>;
  syncAllWeather: () => Promise<{ grove: string; synced: number }[]>;

  loadSystems: (groveId: string) => Promise<void>;
  addSystem: (system: Partial<IrrigationSystem>) => Promise<IrrigationSystem>;

  loadIrrigationLogs: (groveId: string) => Promise<void>;
  addIrrigationLog: (log: Partial<IrrigationLog>) => Promise<IrrigationLog>;
}

export const useWeatherStore = create<WeatherStore>((set) => ({
  current: null,
  daily: [],
  storedData: [],
  systems: [],
  irrigationLogs: [],
  loading: false,
  syncing: false,
  error: null,

  loadWeather: async (lat, lng) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchWeather(lat, lng);
      set({ current: data.current, daily: data.daily, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  loadStoredData: async (groveId, startDate, endDate) => {
    try {
      const data = await fetchStoredWeatherData(groveId, startDate, endDate);
      set({ storedData: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  syncGroveWeather: async (groveId, lat, lng) => {
    set({ syncing: true });
    try {
      const result = await syncWeatherDataForGrove(groveId, lat, lng);
      set({ syncing: false });
      return result;
    } catch (e: any) {
      set({ syncing: false, error: e.message });
      return { synced: 0 };
    }
  },

  syncAllWeather: async () => {
    set({ syncing: true });
    try {
      const results = await syncAllGrovesWeather();
      set({ syncing: false });
      return results;
    } catch (e: any) {
      set({ syncing: false, error: e.message });
      return [];
    }
  },

  loadSystems: async (groveId) => {
    try {
      const data = await fetchIrrigationSystems(groveId);
      set({ systems: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addSystem: async (system) => {
    const result = await createIrrigationSystem(system);
    set((s) => ({ systems: [result, ...s.systems] }));
    return result;
  },

  loadIrrigationLogs: async (groveId) => {
    try {
      const data = await fetchIrrigationLogs(groveId);
      set({ irrigationLogs: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addIrrigationLog: async (log) => {
    const result = await createIrrigationLog(log);
    set((s) => ({ irrigationLogs: [result, ...s.irrigationLogs] }));
    return result;
  },
}));
