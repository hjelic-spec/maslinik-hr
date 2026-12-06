import { supabase } from './supabase';

// --- Interfaces ---

export interface TreeObservation {
  id: string;
  organization_id: string;
  tree_id: string;
  observed_by?: string;
  observed_at: string;
  health_status?: 'healthy' | 'warning' | 'diseased' | 'dead' | 'unknown';
  fruit_load?: 'none' | 'low' | 'medium' | 'high' | 'very_high';
  pest_observed?: string;
  notes?: string;
  created_at: string;
}

export interface DiseaseDetection {
  id: string;
  organization_id: string;
  tree_id: string;
  photo_id?: string;
  disease_name: string;
  confidence: number;
  model_output?: Record<string, unknown>;
  recommendation?: string;
  detected_at: string;
  created_at: string;
}

export interface TreeGrowthSeries {
  id: string;
  organization_id: string;
  tree_id: string;
  name: string;
  interval_days: number;
  reference_angle?: string;
  started_at: string;
  ended_at?: string;
  notes?: string;
  created_at: string;
}

export interface TreePhoto {
  id: string;
  organization_id: string;
  tree_id: string;
  storage_path: string;
  photo_type: 'general' | 'growth' | 'disease' | 'phenology' | 'before_work' | 'after_work';
  taken_at: string;
  notes?: string;
  created_at: string;
}

// --- Tree Observations ---

export async function fetchTreeObservations(treeId: string) {
  const { data, error } = await supabase
    .from('tree_observations')
    .select('*')
    .eq('tree_id', treeId)
    .order('observed_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as TreeObservation[];
}

export async function createTreeObservation(obs: Partial<TreeObservation>) {
  const { data, error } = await supabase
    .from('tree_observations')
    .insert(obs)
    .select()
    .single();

  if (error) throw error;
  return data as TreeObservation;
}

// --- Disease Detections ---

export async function fetchDiseaseDetections(treeId: string) {
  const { data, error } = await supabase
    .from('disease_detections')
    .select('*')
    .eq('tree_id', treeId)
    .order('detected_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as DiseaseDetection[];
}

export async function createDiseaseDetection(detection: Partial<DiseaseDetection>) {
  const { data, error } = await supabase
    .from('disease_detections')
    .insert(detection)
    .select()
    .single();

  if (error) throw error;
  return data as DiseaseDetection;
}

// --- Growth Series ---

export async function fetchGrowthSeries(treeId: string) {
  const { data, error } = await supabase
    .from('tree_growth_series')
    .select('*')
    .eq('tree_id', treeId)
    .order('started_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as TreeGrowthSeries[];
}

export async function createGrowthSeries(series: Partial<TreeGrowthSeries>) {
  const { data, error } = await supabase
    .from('tree_growth_series')
    .insert(series)
    .select()
    .single();

  if (error) throw error;
  return data as TreeGrowthSeries;
}

// --- Tree Photos ---

export async function fetchTreePhotos(treeId: string, photoType?: string) {
  let query = supabase
    .from('tree_photos')
    .select('*')
    .eq('tree_id', treeId)
    .order('taken_at', { ascending: false });

  if (photoType) query = query.eq('photo_type', photoType);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as TreePhoto[];
}

export async function createTreePhoto(photo: Partial<TreePhoto>) {
  const { data, error } = await supabase
    .from('tree_photos')
    .insert(photo)
    .select()
    .single();

  if (error) throw error;
  return data as TreePhoto;
}

// --- Helpers ---

export function getHealthStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    healthy: 'Zdravo',
    warning: 'Upozorenje',
    diseased: 'Bolesno',
    dead: 'Mrtvo',
    unknown: 'Nepoznato',
  };
  return labels[status] || status;
}

export function getHealthStatusColor(status: string): string {
  const colors: Record<string, string> = {
    healthy: '#388E3C',
    warning: '#F57C00',
    diseased: '#D32F2F',
    dead: '#424242',
    unknown: '#9E9E9E',
  };
  return colors[status] || '#9E9E9E';
}

export function getHealthStatusIcon(status: string): string {
  const icons: Record<string, string> = {
    healthy: 'checkmark-circle',
    warning: 'alert-circle',
    diseased: 'close-circle',
    dead: 'skull',
    unknown: 'help-circle',
  };
  return icons[status] || 'help-circle';
}

export function getFruitLoadLabel(load: string): string {
  const labels: Record<string, string> = {
    none: 'Nema plodova',
    low: 'Malo',
    medium: 'Srednje',
    high: 'Puno',
    very_high: 'Vrlo puno',
  };
  return labels[load] || load;
}

export const OLIVE_DISEASES = [
  { key: 'peacock_eye', name: 'Paunovo oko', latin: 'Spilocaea oleagina' },
  { key: 'olive_moth', name: 'Maslinin moljac', latin: 'Prays oleae' },
  { key: 'verticillium', name: 'Verticilijsko venuće', latin: 'Verticillium dahliae' },
  { key: 'olive_scale', name: 'Maslinin medić', latin: 'Saissetia oleae' },
  { key: 'sooty_mold', name: 'Čađavica', latin: 'Capnodium spp.' },
  { key: 'olive_knot', name: 'Rak masline', latin: 'Pseudomonas savastanoi' },
  { key: 'anthracnose', name: 'Antracnoza', latin: 'Colletotrichum spp.' },
  { key: 'cercospora', name: 'Cercospora', latin: 'Cercospora cladosporioides' },
  { key: 'other', name: 'Ostalo', latin: '' },
] as const;
