import type { Point, Polygon, FeatureCollection } from 'geojson';

export type { Point, Polygon, FeatureCollection };

export interface Organization {
  id: string;
  name: string;
  type: 'opg' | 'zadruga' | 'gospodarstvo' | 'ostalo';
  oib?: string;
  address?: string;
  region?: 'istra' | 'kvarner' | 'dalmacija' | 'ostalo';
  created_at: string;
  updated_at: string;
}

export interface Grove {
  id: string;
  organization_id: string;
  name: string;
  location?: Polygon;
  centroid?: Point;
  altitude_m?: number;
  soil_type?: string;
  area_m2?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  trees_count?: number;
}

export interface Tree {
  id: string;
  organization_id: string;
  grove_id: string;
  location: Point;
  variety: string;
  planted_year?: number;
  health_status: 'healthy' | 'warning' | 'diseased' | 'dead' | 'unknown';
  trunk_circumference_cm?: number;
  canopy_diameter_m?: number;
  row_number?: number;
  tree_number?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface TreePhoto {
  id: string;
  organization_id: string;
  tree_id: string;
  storage_path: string;
  photo_type: 'general' | 'growth' | 'disease' | 'phenology' | 'before_work' | 'after_work';
  taken_at: string;
  notes?: string;
}

export interface WorkType {
  id: string;
  name: string;
  category: string;
  description?: string;
  is_system: boolean;
}

export interface WorkLog {
  id: string;
  organization_id: string;
  grove_id?: string;
  tree_id?: string;
  work_type_id: string;
  performed_by?: string;
  performed_at: string;
  duration_minutes?: number;
  product_name?: string;
  product_dose?: string;
  notes?: string;
  work_type?: WorkType;
}

export interface WeatherData {
  id: string;
  grove_id?: string;
  recorded_at: string;
  temp_max_c?: number;
  temp_min_c?: number;
  temp_avg_c?: number;
  precipitation_mm?: number;
  humidity_pct?: number;
  wind_speed_ms?: number;
  dew_point_c?: number;
  frost_risk?: boolean;
}

export interface PhenologyObservation {
  id: string;
  organization_id: string;
  grove_id?: string;
  tree_id?: string;
  bbch_code: string;
  bbch_name?: string;
  observed_at: string;
  notes?: string;
}

export interface Harvest {
  id: string;
  organization_id: string;
  grove_id?: string;
  tree_id?: string;
  harvested_at: string;
  quantity_kg: number;
  ripeness_index?: number;
  harvest_method?: string;
  notes?: string;
}

export const OLIVE_VARIETIES = [
  'Oblica', 'Lastovka', 'Levantinka', 'Drobnica', 'Buža',
  'Istarska Bjelica', 'Rošinjola', 'Carbonazza', 'Črnica',
  'Pendolino', 'Leccino', 'Frantoio', 'Maurino', 'Coratina',
  'Arbequina', 'Koroneiki', 'Picholine', 'Cipressino',
  'Ascolana Tenera', 'Itrana', 'Moraiolo',
] as const;

export const HEALTH_STATUS_LABELS: Record<Tree['health_status'], string> = {
  healthy: 'Zdravo',
  warning: 'Upozorenje',
  diseased: 'Bolesno',
  dead: 'Mrtvo',
  unknown: 'Nepoznato',
};

export const HEALTH_STATUS_COLORS: Record<Tree['health_status'], string> = {
  healthy: '#388E3C',
  warning: '#F57C00',
  diseased: '#D32F2F',
  dead: '#616161',
  unknown: '#9E9E9E',
};
