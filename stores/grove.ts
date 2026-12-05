import { create } from 'zustand';
import type { Grove, Tree } from '../lib/types';
import * as api from '../lib/api';

interface GroveState {
  groves: Grove[];
  currentGrove: Grove | null;
  trees: Tree[];
  loading: boolean;
  error: string | null;
  loadGroves: (organizationId: string) => Promise<void>;
  loadGrove: (groveId: string) => Promise<void>;
  loadTrees: (groveId: string) => Promise<void>;
  addGrove: (grove: Partial<Grove>) => Promise<Grove>;
  editGrove: (id: string, updates: Partial<Grove>) => Promise<void>;
  removeGrove: (id: string) => Promise<void>;
  addTree: (tree: Partial<Tree>) => Promise<Tree>;
  editTree: (id: string, updates: Partial<Tree>) => Promise<void>;
  removeTree: (id: string) => Promise<void>;
}

export const useGroveStore = create<GroveState>((set, get) => ({
  groves: [],
  currentGrove: null,
  trees: [],
  loading: false,
  error: null,

  loadGroves: async (organizationId) => {
    set({ loading: true, error: null });
    try {
      const groves = await api.fetchGroves(organizationId);
      set({ groves, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  loadGrove: async (groveId) => {
    set({ loading: true, error: null });
    try {
      const grove = await api.fetchGrove(groveId);
      set({ currentGrove: grove, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  loadTrees: async (groveId) => {
    set({ loading: true, error: null });
    try {
      const trees = await api.fetchTrees(groveId);
      set({ trees, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  addGrove: async (grove) => {
    const created = await api.createGrove(grove);
    set({ groves: [...get().groves, created] });
    return created;
  },

  editGrove: async (id, updates) => {
    const updated = await api.updateGrove(id, updates);
    set({
      groves: get().groves.map((g) => (g.id === id ? updated : g)),
      currentGrove: get().currentGrove?.id === id ? updated : get().currentGrove,
    });
  },

  removeGrove: async (id) => {
    await api.deleteGrove(id);
    set({ groves: get().groves.filter((g) => g.id !== id) });
  },

  addTree: async (tree) => {
    const created = await api.createTree(tree);
    set({ trees: [...get().trees, created] });
    return created;
  },

  editTree: async (id, updates) => {
    const updated = await api.updateTree(id, updates);
    set({ trees: get().trees.map((t) => (t.id === id ? updated : t)) });
  },

  removeTree: async (id) => {
    await api.deleteTree(id);
    set({ trees: get().trees.filter((t) => t.id !== id) });
  },
}));
