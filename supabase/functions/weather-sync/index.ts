import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseKey);

const OPEN_METEO_ARCHIVE = "https://archive-api.open-meteo.com/v1/archive";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

function nextDay(dateStr: string): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

async function getLatestDate(groveId: string): Promise<string | null> {
  const { data } = await supabase
    .from("weather_data")
    .select("recorded_at")
    .eq("grove_id", groveId)
    .eq("granularity", "daily")
    .order("recorded_at", { ascending: false })
    .limit(1);
  return data?.[0]?.recorded_at?.split("T")[0] ?? null;
}

async function fetchHistorical(lat: number, lng: number, start: string, end: string) {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lng.toString(),
    start_date: start,
    end_date: end,
    daily: "temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,wind_speed_10m_max,weather_code,et0_fao_evapotranspiration,sunshine_duration",
    timezone: "Europe/Zagreb",
  });

  const res = await fetch(`${OPEN_METEO_ARCHIVE}?${params}`);
  if (!res.ok) throw new Error(`Open-Meteo: ${res.status}`);
  const data = await res.json();

  return data.daily.time.map((date: string, i: number) => ({
    date,
    tempMax: data.daily.temperature_2m_max[i],
    tempMin: data.daily.temperature_2m_min[i],
    tempMean: data.daily.temperature_2m_mean[i],
    precipitation: data.daily.precipitation_sum[i],
    windSpeedMax: data.daily.wind_speed_10m_max[i],
    et0: data.daily.et0_fao_evapotranspiration[i],
  }));
}

async function syncGrove(groveId: string, lat: number, lng: number) {
  const lastDate = await getLatestDate(groveId);
  const startDate = lastDate ? nextDay(lastDate) : daysAgo(90);
  const yesterday = daysAgo(1);

  if (startDate > yesterday) return { groveId, synced: 0 };

  const days = await fetchHistorical(lat, lng, startDate, yesterday);
  if (days.length === 0) return { groveId, synced: 0 };

  const rows = days.map((day: any) => ({
    grove_id: groveId,
    recorded_at: day.date + "T12:00:00+01:00",
    granularity: "daily",
    temp_max_c: day.tempMax,
    temp_min_c: day.tempMin,
    temp_avg_c: day.tempMean,
    precipitation_mm: day.precipitation,
    wind_speed_ms: day.windSpeedMax,
    et0_mm: day.et0,
    frost_risk: day.tempMin < 2,
    source: "open-meteo",
  }));

  const { error } = await supabase
    .from("weather_data")
    .upsert(rows, { onConflict: "grove_id,recorded_at,granularity" });

  if (error) throw new Error(error.message);
  return { groveId, synced: rows.length };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS" },
    });
  }

  try {
    const { data: groves, error } = await supabase
      .from("groves")
      .select("id, name, centroid")
      .not("centroid", "is", null);

    if (error) throw error;
    if (!groves?.length) {
      return new Response(JSON.stringify({ message: "No groves with coordinates", results: [] }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    const results = [];
    for (const grove of groves) {
      const coords = grove.centroid as any;
      if (!coords?.coordinates) continue;
      const [lng, lat] = coords.coordinates;
      try {
        const result = await syncGrove(grove.id, lat, lng);
        results.push({ grove: grove.name, ...result });
      } catch (err) {
        results.push({ grove: grove.name, groveId: grove.id, synced: -1, error: (err as Error).message });
      }
    }

    return new Response(JSON.stringify({ synced_at: new Date().toISOString(), results }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { "Content-Type": "application/json" },
    });
  }
});
