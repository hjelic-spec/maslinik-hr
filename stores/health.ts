import { create } from 'zustand';
import type { TreeObservation, DiseaseDetection, TreeGrowthSeries, TreePhoto } from '../lib/api-health';
import {
  fetchTreeObservations, createTreeObservation,
  fetchDiseaseDetections, createDiseaseDetection,
  fetchGrowthSeries, createGrowthSeries,
  fetchTreePhotos, createTreePhoto,
} from '../lib/api-health';

interface HealthStore {
  observations: TreeObservation[];
  detections: DiseaseDetection[];
  growthSeries: TreeGrowthSeries[];
  photos: TreePhoto[];
  loading: boolean;
  error: string | null;

  loadObservations: (treeId: string) => Promise<void>;
  addObservation: (obs: Partial<TreeObservation>) => Promise<TreeObservation>;

  loadDetections: (treeId: string) => Promise<void>;
  addDetection: (detection: Partial<DiseaseDetection>) => Promise<DiseaseDetection>;

  loadGrowthSeries: (treeId: string) => Promise<void>;
  addGrowthSeries: (series: Partial<TreeGrowthSeries>) => Promise<TreeGrowthSeries>;

  loadPhotos: (treeId: string, photoType?: string) => Promise<void>;
  addPhoto: (photo: Partial<TreePhoto>) => Promise<TreePhoto>;
}

export const useHealthStore = create<HealthStore>((set) => ({
  observations: [],
  detections: [],
  growthSeries: [],
  photos: [],
  loading: false,
  error: null,

  loadObservations: async (treeId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchTreeObservations(treeId);
      set({ observations: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addObservation: async (obs) => {
    const result = await createTreeObservation(obs);
    set((s) => ({ observations: [result, ...s.observations] }));
    return result;
  },

  loadDetections: async (treeId) => {
    try {
      const data = await fetchDiseaseDetections(treeId);
      set({ detections: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addDetection: async (detection) => {
    const result = await createDiseaseDetection(detection);
    set((s) => ({ detections: [result, ...s.detections] }));
    return result;
  },

  loadGrowthSeries: async (treeId) => {
    try {
      const data = await fetchGrowthSeries(treeId);
      set({ growthSeries: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addGrowthSeries: async (series) => {
    const result = await createGrowthSeries(series);
    set((s) => ({ growthSeries: [result, ...s.growthSeries] }));
    return result;
  },

  loadPhotos: async (treeId, photoType) => {
    try {
      const data = await fetchTreePhotos(treeId, photoType);
      set({ photos: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addPhoto: async (photo) => {
    const result = await createTreePhoto(photo);
    set((s) => ({ photos: [result, ...s.photos] }));
    return result;
  },
}));
