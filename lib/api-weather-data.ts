import { supabase } from './supabase';
import { fetchHistoricalWeather } from './weather';

export interface WeatherDataRow {
  id: string;
  grove_id: string;
  recorded_at: string;
  granularity: 'daily' | 'hourly';
  temp_max_c: number | null;
  temp_min_c: number | null;
  temp_avg_c: number | null;
  precipitation_mm: number | null;
  humidity_pct: number | null;
  wind_speed_ms: number | null;
  wind_gust_ms: number | null;
  dew_point_c: number | null;
  vpd_kpa: number | null;
  solar_radiation_wm2: number | null;
  et0_mm: number | null;
  frost_risk: boolean;
  source: string;
  created_at: string;
}

export async function fetchStoredWeatherData(
  groveId: string,
  startDate: string,
  endDate: string,
): Promise<WeatherDataRow[]> {
  const { data, error } = await supabase
    .from('weather_data')
    .select('*')
    .eq('grove_id', groveId)
    .eq('granularity', 'daily')
    .gte('recorded_at', startDate)
    .lte('recorded_at', endDate)
    .order('recorded_at', { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function fetchLatestWeatherDate(groveId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('weather_data')
    .select('recorded_at')
    .eq('grove_id', groveId)
    .eq('granularity', 'daily')
    .order('recorded_at', { ascending: false })
    .limit(1);

  if (error) throw new Error(error.message);
  return data?.[0]?.recorded_at?.split('T')[0] ?? null;
}

export async function syncWeatherDataForGrove(
  groveId: string,
  lat: number,
  lng: number,
): Promise<{ synced: number; from: string; to: string }> {
  const lastDate = await fetchLatestWeatherDate(groveId);

  const startDate = lastDate
    ? nextDay(lastDate)
    : daysAgo(90);

  const yesterday = daysAgo(1);

  if (startDate > yesterday) {
    return { synced: 0, from: startDate, to: yesterday };
  }

  const historical = await fetchHistoricalWeather(lat, lng, startDate, yesterday);

  if (historical.length === 0) {
    return { synced: 0, from: startDate, to: yesterday };
  }

  const rows = historical.map((day) => ({
    grove_id: groveId,
    recorded_at: day.date + 'T12:00:00+01:00',
    granularity: 'daily',
    temp_max_c: day.tempMax,
    temp_min_c: day.tempMin,
    temp_avg_c: day.tempMean,
    precipitation_mm: day.precipitation,
    wind_speed_ms: day.windSpeedMax,
    et0_mm: day.et0,
    frost_risk: day.tempMin < 2,
    source: 'open-meteo',
  }));

  const { error } = await supabase
    .from('weather_data')
    .upsert(rows, { onConflict: 'grove_id,recorded_at,granularity' });

  if (error) throw new Error(error.message);

  return { synced: rows.length, from: startDate, to: yesterday };
}

export async function syncAllGrovesWeather(): Promise<{ grove: string; synced: number }[]> {
  const { data: groves, error } = await supabase
    .from('groves')
    .select('id, name, centroid')
    .not('centroid', 'is', null);

  if (error) throw new Error(error.message);
  if (!groves?.length) return [];

  const results: { grove: string; synced: number }[] = [];

  for (const grove of groves) {
    const coords = grove.centroid as any;
    if (!coords?.coordinates) continue;
    const [lng, lat] = coords.coordinates;
    try {
      const result = await syncWeatherDataForGrove(grove.id, lat, lng);
      results.push({ grove: grove.name, synced: result.synced });
    } catch {
      results.push({ grove: grove.name, synced: -1 });
    }
  }

  return results;
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

function nextDay(dateStr: string): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}
