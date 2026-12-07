const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1';

export interface CurrentWeather {
  temperature: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  weatherCode: number;
}

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number;
  windSpeedMax: number;
  weatherCode: number;
  sunrise: string;
  sunset: string;
  et0: number;
  frostRisk: boolean;
}

export interface WeatherResponse {
  current: CurrentWeather;
  daily: DailyForecast[];
}

export async function fetchWeather(lat: number, lng: number): Promise<WeatherResponse> {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lng.toString(),
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,weather_code,sunrise,sunset,et0_fao_evapotranspiration',
    timezone: 'Europe/Zagreb',
    forecast_days: '7',
  });

  const res = await fetch(`${OPEN_METEO_BASE}/forecast?${params}`);
  if (!res.ok) throw new Error(`Open-Meteo error: ${res.status}`);
  const data = await res.json();

  const current: CurrentWeather = {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    windSpeed: data.current.wind_speed_10m,
    precipitation: data.current.precipitation,
    weatherCode: 0,
  };

  const daily: DailyForecast[] = data.daily.time.map((date: string, i: number) => ({
    date,
    tempMax: data.daily.temperature_2m_max[i],
    tempMin: data.daily.temperature_2m_min[i],
    precipitation: data.daily.precipitation_sum[i],
    windSpeedMax: data.daily.wind_speed_10m_max[i],
    weatherCode: data.daily.weather_code[i],
    sunrise: data.daily.sunrise[i],
    sunset: data.daily.sunset[i],
    et0: data.daily.et0_fao_evapotranspiration[i],
    frostRisk: data.daily.temperature_2m_min[i] < 2,
  }));

  return { current, daily };
}

export interface HistoricalDay {
  date: string;
  tempMax: number;
  tempMin: number;
  tempMean: number;
  precipitation: number;
  humidity: number;
  windSpeedMax: number;
  et0: number;
  sunshineDuration: number;
  weatherCode: number;
}

export async function fetchHistoricalWeather(
  lat: number, lng: number, startDate: string, endDate: string,
): Promise<HistoricalDay[]> {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lng.toString(),
    start_date: startDate,
    end_date: endDate,
    daily: 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,wind_speed_10m_max,weather_code,et0_fao_evapotranspiration,sunshine_duration',
    timezone: 'Europe/Zagreb',
  });

  const res = await fetch(`https://archive-api.open-meteo.com/v1/archive?${params}`);
  if (!res.ok) throw new Error(`Open-Meteo archive error: ${res.status}`);
  const data = await res.json();

  return data.daily.time.map((date: string, i: number) => ({
    date,
    tempMax: data.daily.temperature_2m_max[i],
    tempMin: data.daily.temperature_2m_min[i],
    tempMean: data.daily.temperature_2m_mean[i],
    precipitation: data.daily.precipitation_sum[i],
    humidity: 0,
    windSpeedMax: data.daily.wind_speed_10m_max[i],
    et0: data.daily.et0_fao_evapotranspiration[i],
    sunshineDuration: (data.daily.sunshine_duration?.[i] ?? 0) / 3600,
    weatherCode: data.daily.weather_code[i],
  }));
}

export function getWeatherIcon(code: number): string {
  if (code <= 1) return 'sunny';
  if (code <= 3) return 'partly-sunny';
  if (code <= 48) return 'cloud';
  if (code <= 67) return 'rainy';
  if (code <= 77) return 'snow';
  if (code <= 82) return 'rainy';
  if (code <= 86) return 'snow';
  return 'thunderstorm';
}

export function getWeatherLabel(code: number): string {
  if (code === 0) return 'Vedro';
  if (code <= 3) return 'Djelomično oblačno';
  if (code <= 48) return 'Oblačno/magla';
  if (code <= 55) return 'Sitna kiša';
  if (code <= 57) return 'Ledena kiša';
  if (code <= 65) return 'Kiša';
  if (code <= 67) return 'Ledena kiša';
  if (code <= 75) return 'Snijeg';
  if (code <= 77) return 'Snježna zrna';
  if (code <= 82) return 'Pljuskovi';
  if (code <= 86) return 'Snježni pljuskovi';
  if (code <= 99) return 'Grmljavina';
  return 'Nepoznato';
}

export function calculateIrrigationNeed(
  et0: number,
  precipitationMm: number,
  daysSinceRain: number,
  tempMax: number,
): { needed: boolean; reason: string; urgency: 'low' | 'medium' | 'high' } {
  const deficit = et0 - precipitationMm;

  if (daysSinceRain >= 10 && tempMax > 30) {
    return { needed: true, reason: `Nema kiše ${daysSinceRain} dana, temp >30°C`, urgency: 'high' };
  }
  if (daysSinceRain >= 7 && deficit > 3) {
    return { needed: true, reason: `Nema kiše ${daysSinceRain} dana, deficit ${deficit.toFixed(1)} mm`, urgency: 'medium' };
  }
  if (deficit > 5) {
    return { needed: true, reason: `Visok deficit ET₀: ${deficit.toFixed(1)} mm`, urgency: 'medium' };
  }
  return { needed: false, reason: 'Dovoljno vlage u tlu', urgency: 'low' };
}
