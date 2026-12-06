import { supabase } from './supabase';

// --- Interfaces ---

export interface Harvest {
  id: string;
  organization_id: string;
  grove_id?: string;
  tree_id?: string;
  harvested_at: string;
  quantity_kg: number;
  ripeness_index?: number;
  harvest_method?: 'manual' | 'mechanical' | 'combing' | 'netting' | 'mixed';
  workers_count?: number;
  hours_spent?: number;
  notes?: string;
  created_at: string;
}

export interface OilPressing {
  id: string;
  organization_id: string;
  mill_name: string;
  pressed_at: string;
  olives_kg: number;
  oil_liters?: number;
  oil_yield_pct?: number;
  pressing_method?: 'cold_press' | 'centrifugal_2phase' | 'centrifugal_3phase' | 'traditional';
  notes?: string;
  created_at: string;
}

export interface OilLot {
  id: string;
  organization_id: string;
  lot_number: string;
  pressing_id?: string;
  harvest_ids?: string[];
  grove_ids?: string[];
  oil_liters?: number;
  storage_location?: string;
  bottled_at?: string;
  bottled_liters?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface OilQuality {
  id: string;
  organization_id: string;
  lot_id: string;
  analyzed_at: string;
  lab_name?: string;
  acidity_pct?: number;
  peroxide_value?: number;
  k232?: number;
  k270?: number;
  delta_k?: number;
  polyphenols_mg_kg?: number;
  tocopherols_mg_kg?: number;
  sensory_score?: number;
  defects_median?: number;
  fruity_median?: number;
  category?: 'extra_virgin' | 'virgin' | 'lampante';
  notes?: string;
  created_at: string;
}

// --- Harvests ---

export async function fetchHarvests(organizationId: string) {
  const { data, error } = await supabase
    .from('harvests')
    .select('*')
    .eq('organization_id', organizationId)
    .order('harvested_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Harvest[];
}

export async function createHarvest(harvest: Partial<Harvest>) {
  const { data, error } = await supabase
    .from('harvests')
    .insert(harvest)
    .select()
    .single();

  if (error) throw error;
  return data as Harvest;
}

// --- Oil Pressings ---

export async function fetchOilPressings(organizationId: string) {
  const { data, error } = await supabase
    .from('oil_pressings')
    .select('*')
    .eq('organization_id', organizationId)
    .order('pressed_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as OilPressing[];
}

export async function createOilPressing(pressing: Partial<OilPressing>) {
  const { data, error } = await supabase
    .from('oil_pressings')
    .insert(pressing)
    .select()
    .single();

  if (error) throw error;
  return data as OilPressing;
}

// --- Oil Lots ---

export async function fetchOilLots(organizationId: string) {
  const { data, error } = await supabase
    .from('oil_lots')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as OilLot[];
}

export async function createOilLot(lot: Partial<OilLot>) {
  const { data, error } = await supabase
    .from('oil_lots')
    .insert(lot)
    .select()
    .single();

  if (error) throw error;
  return data as OilLot;
}

// --- Oil Quality ---

export async function fetchOilQuality(lotId: string) {
  const { data, error } = await supabase
    .from('oil_quality')
    .select('*')
    .eq('lot_id', lotId)
    .order('analyzed_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as OilQuality[];
}

export async function fetchAllOilQuality(organizationId: string) {
  const { data, error } = await supabase
    .from('oil_quality')
    .select('*')
    .eq('organization_id', organizationId)
    .order('analyzed_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as OilQuality[];
}

export async function createOilQuality(quality: Partial<OilQuality>) {
  const { data, error } = await supabase
    .from('oil_quality')
    .insert(quality)
    .select()
    .single();

  if (error) throw error;
  return data as OilQuality;
}

// --- Helpers ---

export function getHarvestMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    manual: 'Ručna berba',
    mechanical: 'Strojni tresač',
    combing: 'Češljanje',
    netting: 'Mreže',
    mixed: 'Kombinirano',
  };
  return labels[method] || method;
}

export function getPressingMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    cold_press: 'Hladno prešanje',
    centrifugal_2phase: 'Centrifuga (2-fazna)',
    centrifugal_3phase: 'Centrifuga (3-fazna)',
    traditional: 'Tradicionalno prešanje',
  };
  return labels[method] || method;
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    extra_virgin: 'Ekstra djevičansko',
    virgin: 'Djevičansko',
    lampante: 'Lampante',
  };
  return labels[category] || category;
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    extra_virgin: '#2E7D32',
    virgin: '#F9A825',
    lampante: '#C62828',
  };
  return colors[category] || '#757575';
}
