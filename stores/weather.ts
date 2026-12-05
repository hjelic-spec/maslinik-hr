import { create } from 'zustand';
import type { CurrentWeather, DailyForecast } from '../lib/weather';
import type { IrrigationSystem, IrrigationLog } from '../lib/api-irrigation';
import { fetchWeather } from '../lib/weather';
import {
  fetchIrrigationSystems, createIrrigationSystem,
  fetchIrrigationLogs, createIrrigationLog,
} from '../lib/api-irrigation';

interface WeatherStore {
  current: CurrentWeather | null;
  daily: DailyForecast[];
  systems: IrrigationSystem[];
  irrigationLogs: IrrigationLog[];
  loading: boolean;
  error: string | null;

  loadWeather: (lat: number, lng: number) => Promise<void>;

  loadSystems: (groveId: string) => Promise<void>;
  addSystem: (system: Partial<IrrigationSystem>) => Promise<IrrigationSystem>;

  loadIrrigationLogs: (groveId: string) => Promise<void>;
  addIrrigationLog: (log: Partial<IrrigationLog>) => Promise<IrrigationLog>;
}

export const useWeatherStore = create<WeatherStore>((set) => ({
  current: null,
  daily: [],
  systems: [],
  irrigationLogs: [],
  loading: false,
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
