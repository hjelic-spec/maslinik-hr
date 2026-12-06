import { create } from 'zustand';
import type { KnowledgeCategory, KnowledgeArticle, SourceAlert, Certification, OliveRegister } from '../lib/api-knowledge';
import {
  fetchCategories, fetchArticles,
  fetchSourceAlerts,
  fetchCertifications, createCertification,
  fetchOliveRegister, createOliveRegister,
} from '../lib/api-knowledge';

interface KnowledgeStore {
  categories: KnowledgeCategory[];
  articles: KnowledgeArticle[];
  alerts: SourceAlert[];
  certifications: Certification[];
  oliveRegister: OliveRegister[];
  loading: boolean;
  error: string | null;

  loadCategories: () => Promise<void>;
  loadArticles: (filters?: { categoryId?: string; search?: string }) => Promise<void>;
  loadAlerts: () => Promise<void>;

  loadCertifications: (organizationId: string) => Promise<void>;
  addCertification: (cert: Partial<Certification>) => Promise<Certification>;

  loadOliveRegister: (organizationId: string) => Promise<void>;
  addOliveRegister: (entry: Partial<OliveRegister>) => Promise<OliveRegister>;
}

export const useKnowledgeStore = create<KnowledgeStore>((set) => ({
  categories: [],
  articles: [],
  alerts: [],
  certifications: [],
  oliveRegister: [],
  loading: false,
  error: null,

  loadCategories: async () => {
    try {
      const data = await fetchCategories();
      set({ categories: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  loadArticles: async (filters) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchArticles(filters);
      set({ articles: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  loadAlerts: async () => {
    try {
      const data = await fetchSourceAlerts();
      set({ alerts: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  loadCertifications: async (organizationId) => {
    try {
      const data = await fetchCertifications(organizationId);
      set({ certifications: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addCertification: async (cert) => {
    const result = await createCertification(cert);
    set((s) => ({ certifications: [result, ...s.certifications] }));
    return result;
  },

  loadOliveRegister: async (organizationId) => {
    try {
      const data = await fetchOliveRegister(organizationId);
      set({ oliveRegister: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  addOliveRegister: async (entry) => {
    const result = await createOliveRegister(entry);
    set((s) => ({ oliveRegister: [result, ...s.oliveRegister] }));
    return result;
  },
}));
