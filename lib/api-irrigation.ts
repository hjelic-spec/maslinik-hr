import { supabase } from './supabase';

export interface IrrigationSystem {
  id: string;
  organization_id: string;
  grove_id: string;
  system_type: 'drip' | 'micro_sprinkler' | 'manual' | 'flood' | 'other';
  zone_name?: string;
  capacity_lph?: number;
  emitters_count?: number;
  emitter_flow_lph?: number;
  notes?: string;
}

export interface IrrigationLog {
  id: string;
  organization_id: string;
  system_id?: string;
  grove_id: string;
  irrigated_at: string;
  duration_minutes: number;
  water_liters?: number;
  water_per_m2_l?: number;
  source?: 'automatic' | 'manual' | 'schedule';
  notes?: string;
}

export async function fetchIrrigationSystems(groveId: string) {
  const { data, error } = await supabase
    .from('irrigation_systems')
    .select('*')
    .eq('grove_id', groveId)
    .order('zone_name');

  if (error) throw error;
  return (data ?? []) as IrrigationSystem[];
}

export async function createIrrigationSystem(system: Partial<IrrigationSystem>) {
  const { data, error } = await supabase
    .from('irrigation_systems')
    .insert(system)
    .select()
    .single();

  if (error) throw error;
  return data as IrrigationSystem;
}

export async function fetchIrrigationLogs(groveId: string) {
  const { data, error } = await supabase
    .from('irrigation_logs')
    .select('*')
    .eq('grove_id', groveId)
    .order('irrigated_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as IrrigationLog[];
}

export async function createIrrigationLog(log: Partial<IrrigationLog>) {
  const { data, error } = await supabase
    .from('irrigation_logs')
    .insert(log)
    .select()
    .single();

  if (error) throw error;
  return data as IrrigationLog;
}

const SYSTEM_TYPE_LABELS: Record<string, string> = {
  drip: 'Kap po kap',
  micro_sprinkler: 'Mikroraspršivači',
  manual: 'Ručno',
  flood: 'Gravitacijski',
  other: 'Ostalo',
};

export function getSystemTypeLabel(type: string): string {
  return SYSTEM_TYPE_LABELS[type] ?? type;
}
