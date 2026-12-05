import { supabase } from './supabase';
import type { PhenologyObservation } from './types';

export async function fetchPhenologyObservations(
  organizationId: string,
  filters?: { groveId?: string; treeId?: string },
) {
  let query = supabase
    .from('phenology_observations')
    .select('*')
    .eq('organization_id', organizationId)
    .order('observed_at', { ascending: false });

  if (filters?.groveId) query = query.eq('grove_id', filters.groveId);
  if (filters?.treeId) query = query.eq('tree_id', filters.treeId);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as PhenologyObservation[];
}

export async function createPhenologyObservation(obs: Partial<PhenologyObservation>) {
  const { data, error } = await supabase
    .from('phenology_observations')
    .insert(obs)
    .select()
    .single();

  if (error) throw error;
  return data as PhenologyObservation;
}

export interface SoilAnalysis {
  id: string;
  organization_id: string;
  grove_id: string;
  sampled_at: string;
  lab_name?: string;
  ph?: number;
  nitrogen_pct?: number;
  p2o5_ppm?: number;
  k2o_ppm?: number;
  cao_pct?: number;
  mgo_pct?: number;
  organic_matter_pct?: number;
  ec_ms_cm?: number;
  texture?: string;
  notes?: string;
}

export async function fetchSoilAnalyses(groveId: string) {
  const { data, error } = await supabase
    .from('soil_analyses')
    .select('*')
    .eq('grove_id', groveId)
    .order('sampled_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as SoilAnalysis[];
}

export async function createSoilAnalysis(analysis: Partial<SoilAnalysis>) {
  const { data, error } = await supabase
    .from('soil_analyses')
    .insert(analysis)
    .select()
    .single();

  if (error) throw error;
  return data as SoilAnalysis;
}

export interface LeafAnalysis {
  id: string;
  organization_id: string;
  grove_id?: string;
  tree_id?: string;
  sampled_at: string;
  lab_name?: string;
  n_pct?: number;
  p_pct?: number;
  k_pct?: number;
  ca_pct?: number;
  mg_pct?: number;
  fe_ppm?: number;
  b_ppm?: number;
  zn_ppm?: number;
  mn_ppm?: number;
  notes?: string;
}

export async function fetchLeafAnalyses(groveId: string) {
  const { data, error } = await supabase
    .from('leaf_analyses')
    .select('*')
    .eq('grove_id', groveId)
    .order('sampled_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as LeafAnalysis[];
}

export async function createLeafAnalysis(analysis: Partial<LeafAnalysis>) {
  const { data, error } = await supabase
    .from('leaf_analyses')
    .insert(analysis)
    .select()
    .single();

  if (error) throw error;
  return data as LeafAnalysis;
}

export interface FertilizationLog {
  id: string;
  organization_id: string;
  grove_id?: string;
  tree_id?: string;
  fertilizer_name: string;
  fertilizer_type?: string;
  dose_kg?: number;
  dose_per_tree_kg?: number;
  applied_at: string;
  notes?: string;
}

export async function fetchFertilizationLogs(groveId: string) {
  const { data, error } = await supabase
    .from('fertilization_logs')
    .select('*')
    .eq('grove_id', groveId)
    .order('applied_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as FertilizationLog[];
}

export async function createFertilizationLog(log: Partial<FertilizationLog>) {
  const { data, error } = await supabase
    .from('fertilization_logs')
    .insert(log)
    .select()
    .single();

  if (error) throw error;
  return data as FertilizationLog;
}
