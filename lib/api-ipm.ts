import { supabase } from './supabase';
import type { Point } from './types';

export interface PestTrap {
  id: string;
  organization_id: string;
  grove_id: string;
  trap_type: 'mcphail' | 'yellow_sticky' | 'olipe' | 'delta' | 'other';
  location?: Point;
  installed_at: string;
  removed_at?: string;
  label?: string;
  notes?: string;
}

export interface TrapCount {
  id: string;
  organization_id: string;
  trap_id: string;
  counted_at: string;
  pest_species: string;
  count: number;
  notes?: string;
  trap?: PestTrap;
}

export interface PestThreshold {
  id: string;
  pest_species: string;
  trap_type: string;
  bbch_phase_start?: string;
  bbch_phase_end?: string;
  threshold_count: number;
  threshold_period_days: number;
  action_recommendation?: string;
  source?: string;
}

export interface PlantProtectionProduct {
  id: string;
  name: string;
  active_substance: string;
  registration_number?: string;
  withdrawal_days: number;
  mrl_ppm?: number;
  is_organic_allowed: boolean;
  target_pests?: string[];
  notes?: string;
}

export interface SprayLog {
  id: string;
  organization_id: string;
  grove_id?: string;
  tree_id?: string;
  product_id?: string;
  product_name: string;
  active_substance?: string;
  dose_per_ha?: string;
  water_volume_l?: number;
  sprayed_at: string;
  withdrawal_days?: number;
  withdrawal_until?: string;
  weather_conditions?: string;
  notes?: string;
  product?: PlantProtectionProduct;
}

// --- Pest Traps ---

export async function fetchPestTraps(groveId: string) {
  const { data, error } = await supabase
    .from('pest_traps')
    .select('*')
    .eq('grove_id', groveId)
    .is('removed_at', null)
    .order('installed_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as PestTrap[];
}

export async function createPestTrap(trap: Partial<PestTrap>) {
  const { data, error } = await supabase
    .from('pest_traps')
    .insert(trap)
    .select()
    .single();

  if (error) throw error;
  return data as PestTrap;
}

// --- Trap Counts ---

export async function fetchTrapCounts(trapId: string) {
  const { data, error } = await supabase
    .from('trap_counts')
    .select('*')
    .eq('trap_id', trapId)
    .order('counted_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as TrapCount[];
}

export async function fetchRecentTrapCounts(groveId: string, days: number = 7) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const { data, error } = await supabase
    .from('trap_counts')
    .select('*, trap:pest_traps!inner(*)')
    .eq('trap.grove_id', groveId)
    .gte('counted_at', since.toISOString())
    .order('counted_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as TrapCount[];
}

export async function createTrapCount(count: Partial<TrapCount>) {
  const { data, error } = await supabase
    .from('trap_counts')
    .insert(count)
    .select()
    .single();

  if (error) throw error;
  return data as TrapCount;
}

// --- Thresholds ---

export async function fetchPestThresholds() {
  const { data, error } = await supabase
    .from('pest_thresholds')
    .select('*')
    .order('pest_species');

  if (error) throw error;
  return (data ?? []) as PestThreshold[];
}

// --- Plant Protection Products ---

export async function fetchProducts() {
  const { data, error } = await supabase
    .from('plant_protection_products')
    .select('*')
    .order('name');

  if (error) throw error;
  return (data ?? []) as PlantProtectionProduct[];
}

// --- Spray Logs ---

export async function fetchSprayLogs(groveId: string) {
  const { data, error } = await supabase
    .from('spray_logs')
    .select('*, product:plant_protection_products(*)')
    .eq('grove_id', groveId)
    .order('sprayed_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as SprayLog[];
}

export async function createSprayLog(log: Partial<SprayLog>) {
  const { data, error } = await supabase
    .from('spray_logs')
    .insert(log)
    .select()
    .single();

  if (error) throw error;
  return data as SprayLog;
}

// --- Karenca calculator ---

export function calculateWithdrawalDate(sprayDate: string, withdrawalDays: number): Date {
  const d = new Date(sprayDate);
  d.setDate(d.getDate() + withdrawalDays);
  return d;
}

export function isHarvestSafe(sprayDate: string, withdrawalDays: number): boolean {
  return new Date() >= calculateWithdrawalDate(sprayDate, withdrawalDays);
}

export function daysUntilHarvestSafe(sprayDate: string, withdrawalDays: number): number {
  const target = calculateWithdrawalDate(sprayDate, withdrawalDays);
  const diff = target.getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
