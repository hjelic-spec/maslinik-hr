import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useWeatherStore } from '../../../stores/weather';
import { useGroveStore } from '../../../stores/grove';
import { useAuthStore } from '../../../stores/auth';
import {
  getWeatherIcon, getWeatherLabel, calculateIrrigationNeed,
  fetchHistoricalWeather, type HistoricalDay,
} from '../../../lib/weather';
import { getUserOrganizationId } from '../../../lib/api';

const DEFAULT_LAT = 43.51;
const DEFAULT_LNG = 16.44;

function SVGChart({ data, width, height, color, label, unit }: {
  data: { date: string; value: number }[];
  width: number; height: number; color: string; label: string; unit: string;
}) {
  if (data.length === 0) return null;
  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const padding = 40;
  const chartW = width - padding * 2;
  const chartH = height - padding * 2;

  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * chartW;
    const y = padding + chartH - ((d.value - min) / range) * chartH;
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = `${padding},${padding + chartH} ${points} ${padding + chartW},${padding + chartH}`;

  const avg = values.reduce((a, b) => a + b, 0) / values.length;

  return (
    <View style={chartStyles.container}>
      <Text style={chartStyles.label}>{label}</Text>
      <View style={chartStyles.stats}>
        <Text style={chartStyles.stat}>Min: {min.toFixed(1)}{unit}</Text>
        <Text style={chartStyles.stat}>Prosjek: {avg.toFixed(1)}{unit}</Text>
        <Text style={chartStyles.stat}>Max: {max.toFixed(1)}{unit}</Text>
      </View>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padding + chartH * (1 - frac);
          const val = min + range * frac;
          return (
            <g key={frac}>
              <line x1={padding} y1={y} x2={padding + chartW} y2={y} stroke="#E0E0E0" strokeWidth="1" />
              <text x={padding - 4} y={y + 4} textAnchor="end" fontSize="10" fill="#999">{val.toFixed(0)}</text>
            </g>
          );
        })}
        <polygon points={areaPoints} fill={`url(#grad-${label})`} />
        <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        {data.length <= 31 && data.map((d, i) => {
          const x = padding + (i / (data.length - 1)) * chartW;
          const y = padding + chartH - ((d.value - min) / range) * chartH;
          return <circle key={i} cx={x} cy={y} r="3" fill={color} />;
        })}
        {data.filter((_, i) => i % 7 === 0 || i === data.length - 1).map((d, _, arr) => {
          const idx = data.indexOf(d);
          const x = padding + (idx / (data.length - 1)) * chartW;
          return (
            <text key={d.date} x={x} y={height - 4} textAnchor="middle" fontSize="9" fill="#999">
              {d.date.slice(5)}
            </text>
          );
        })}
      </svg>
    </View>
  );
}

const chartStyles = StyleSheet.create({
  container: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 16 },
  label: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  stats: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  stat: { fontSize: 12, color: Colors.textSecondary },
});

export default function WebWeatherScreen() {
  const { current, daily, loading, loadWeather, syncing, syncGroveWeather, storedData, loadStoredData } = useWeatherStore();
  const { groves, loadGroves } = useGroveStore();
  const { session } = useAuthStore();
  const [loaded, setLoaded] = useState(false);
  const [selectedGrove, setSelectedGrove] = useState<string | null>(null);
  const [lat, setLat] = useState(DEFAULT_LAT);
  const [lng, setLng] = useState(DEFAULT_LNG);
  const [history, setHistory] = useState<HistoricalDay[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const [syncResult, setSyncResult] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      getUserOrganizationId().then((orgId) => {
        if (orgId) loadGroves(orgId);
      });
    }
  }, [session]);

  useEffect(() => {
    if (groves.length > 0 && !selectedGrove) {
      const first = groves[0];
      const coords = first.centroid as any;
      if (coords?.coordinates) {
        const id = requestAnimationFrame(() => {
          setLat(coords.coordinates[1]);
          setLng(coords.coordinates[0]);
          setSelectedGrove(first.id);
        });
        return () => cancelAnimationFrame(id);
      }
    }
  }, [groves, selectedGrove]);

  useEffect(() => {
    loadWeather(lat, lng).then(() => setLoaded(true));
  }, [lat, lng]);

  useEffect(() => {
    let cancelled = false;
    const loadHistory = async () => {
      setHistoryLoading(true);
      const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
      const end = new Date();
      end.setDate(end.getDate() - 1);
      const start = new Date(end);
      start.setDate(start.getDate() - days);
      const fmt = (d: Date) => d.toISOString().split('T')[0];
      try {
        const data = await fetchHistoricalWeather(lat, lng, fmt(start), fmt(end));
        if (!cancelled) setHistory(data);
      } catch {
        if (!cancelled) setHistory([]);
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    };
    loadHistory();
    return () => { cancelled = true; };
  }, [lat, lng, period]);

  const handleGroveSelect = (groveId: string) => {
    const grove = groves.find((g) => g.id === groveId);
    if (!grove) return;
    const coords = grove.centroid as any;
    if (coords?.coordinates) {
      setLat(coords.coordinates[1]);
      setLng(coords.coordinates[0]);
    }
    setSelectedGrove(groveId);
    setSyncResult(null);
  };

  const handleSync = useCallback(async () => {
    if (!selectedGrove) return;
    setSyncResult(null);
    const result = await syncGroveWeather(selectedGrove, lat, lng);
    if (result.synced > 0) {
      setSyncResult(`Sinkronizirano ${result.synced} dana`);
      const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
      const end = new Date().toISOString().split('T')[0];
      const start = new Date();
      start.setDate(start.getDate() - days);
      loadStoredData(selectedGrove, start.toISOString().split('T')[0], end);
    } else {
      setSyncResult('Podaci su ažurni');
    }
  }, [selectedGrove, lat, lng, period, syncGroveWeather, loadStoredData]);

  useEffect(() => {
    if (selectedGrove && session) {
      const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
      const end = new Date().toISOString().split('T')[0];
      const start = new Date();
      start.setDate(start.getDate() - days);
      loadStoredData(selectedGrove, start.toISOString().split('T')[0], end);
    }
  }, [selectedGrove, session, period]);

  if (!loaded && loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const today = daily[0];
  const totalPrecip7d = daily.reduce((sum, d) => sum + d.precipitation, 0);
  const avgEt0 = daily.length > 0 ? daily.reduce((sum, d) => sum + d.et0, 0) / daily.length : 0;
  const daysSinceRain = daily.findIndex((d) => d.precipitation > 1);
  const irrigation = today ? calculateIrrigationNeed(
    today.et0, today.precipitation, daysSinceRain === -1 ? 7 : daysSinceRain, today.tempMax,
  ) : null;

  const locationName = selectedGrove
    ? groves.find((g) => g.id === selectedGrove)?.name ?? 'Maslinik'
    : `${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E`;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Vremenska prognoza</Text>
          <Text style={styles.subtitle}>{locationName}</Text>
        </View>
        {groves.length > 0 && (
          <View style={styles.groveSelect}>
            {groves.filter((g) => (g.centroid as any)?.coordinates).map((g) => (
              <Pressable
                key={g.id}
                style={[styles.groveChip, selectedGrove === g.id && styles.groveChipActive]}
                onPress={() => handleGroveSelect(g.id)}
              >
                <Ionicons name="leaf" size={14} color={selectedGrove === g.id ? '#FFF' : Colors.primary} />
                <Text style={[styles.groveChipText, selectedGrove === g.id && styles.groveChipTextActive]}>
                  {g.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {current && (
        <View style={styles.topGrid}>
          <View style={styles.currentCard}>
            <Ionicons name={today ? getWeatherIcon(today.weatherCode) as any : 'cloud'} size={56} color={Colors.text} />
            <Text style={styles.currentTemp}>{Math.round(current.temperature)}°C</Text>
            <Text style={styles.currentLabel}>{today ? getWeatherLabel(today.weatherCode) : ''}</Text>
            <View style={styles.currentMeta}>
              <View style={styles.metaItem}>
                <Ionicons name="water" size={16} color={Colors.rain} />
                <Text style={styles.metaText}>Vlaga {current.humidity}%</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="speedometer" size={16} color={Colors.textSecondary} />
                <Text style={styles.metaText}>Vjetar {current.windSpeed} m/s</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="rainy" size={16} color={Colors.rain} />
                <Text style={styles.metaText}>Kiša {current.precipitation} mm</Text>
              </View>
            </View>
          </View>

          <View style={styles.sideCards}>
            <View style={styles.summaryCard}>
              <Text style={styles.cardTitle}>Tjedni sažetak</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Ukupna kiša</Text>
                <Text style={styles.summaryValue}>{totalPrecip7d.toFixed(1)} mm</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Prosj. ET₀</Text>
                <Text style={styles.summaryValue}>{avgEt0.toFixed(1)} mm/dan</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Rizik od mraza</Text>
                <Text style={[styles.summaryValue, daily.some((d) => d.frostRisk) && { color: Colors.frost }]}>
                  {daily.some((d) => d.frostRisk) ? 'DA' : 'Ne'}
                </Text>
              </View>
              {today && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Sunce</Text>
                  <Text style={styles.summaryValue}>
                    {today.sunrise.split('T')[1]?.slice(0, 5)} – {today.sunset.split('T')[1]?.slice(0, 5)}
                  </Text>
                </View>
              )}
            </View>

            {irrigation && (
              <View style={[styles.irrigationCard, irrigation.needed && styles.irrigationNeeded]}>
                <Ionicons
                  name={irrigation.needed ? 'alert-circle' : 'checkmark-circle'}
                  size={22}
                  color={irrigation.needed ? Colors.warning : Colors.success}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.irrigationTitle}>
                    {irrigation.needed ? 'Preporučeno navodnjavanje' : 'Navodnjavanje nije potrebno'}
                  </Text>
                  <Text style={styles.irrigationReason}>{irrigation.reason}</Text>
                </View>
              </View>
            )}
          </View>
        </View>
      )}

      <Text style={styles.sectionTitle}>Prognoza 7 dana</Text>
      <View style={styles.forecastGrid}>
        {daily.map((day, i) => {
          const dayName = i === 0 ? 'Danas' : new Date(day.date).toLocaleDateString('hr-HR', { weekday: 'short', day: 'numeric', month: 'short' });
          return (
            <View key={day.date} style={[styles.forecastCard, day.frostRisk && styles.frostCard]}>
              <Text style={styles.forecastDay}>{dayName}</Text>
              <Ionicons name={getWeatherIcon(day.weatherCode) as any} size={28} color={Colors.text} />
              <Text style={styles.forecastTemp}>{Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°</Text>
              <View style={styles.forecastMeta}>
                <View style={styles.forecastMetaItem}>
                  <Ionicons name="rainy" size={12} color={Colors.rain} />
                  <Text style={styles.forecastMetaText}>{day.precipitation.toFixed(1)} mm</Text>
                </View>
                <View style={styles.forecastMetaItem}>
                  <Ionicons name="speedometer" size={12} color={Colors.textSecondary} />
                  <Text style={styles.forecastMetaText}>{day.windSpeedMax.toFixed(0)} m/s</Text>
                </View>
              </View>
              <Text style={styles.forecastEt0}>ET₀ {day.et0.toFixed(1)}</Text>
              {day.frostRisk && (
                <View style={styles.frostBadge}><Text style={styles.frostText}>MRAZ</Text></View>
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.historyHeader}>
        <Text style={styles.sectionTitle}>Povijesni podaci</Text>
        <View style={styles.periodTabs}>
          {(['7d', '30d', '90d'] as const).map((p) => (
            <Pressable key={p} style={[styles.periodTab, period === p && styles.periodTabActive]} onPress={() => setPeriod(p)}>
              <Text style={[styles.periodTabText, period === p && styles.periodTabTextActive]}>
                {p === '7d' ? '7 dana' : p === '30d' ? '30 dana' : '90 dana'}
              </Text>
            </Pressable>
          ))}
          {selectedGrove && (
            <Pressable
              style={[styles.syncButton, syncing && styles.syncButtonDisabled]}
              onPress={handleSync}
              disabled={syncing}
            >
              <Ionicons name={syncing ? 'sync' : 'cloud-download-outline'} size={16} color="#fff" />
              <Text style={styles.syncButtonText}>
                {syncing ? 'Sinkronizacija...' : 'Spremi u bazu'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
      {syncResult && (
        <View style={styles.syncResultBanner}>
          <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
          <Text style={styles.syncResultText}>{syncResult}</Text>
        </View>
      )}
      {storedData.length > 0 && (
        <Text style={styles.storedDataInfo}>
          {storedData.length} dana spremljeno u bazu za analizu
        </Text>
      )}

      {historyLoading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginVertical: 32 }} />
      ) : history.length > 0 ? (
        <View style={styles.chartsGrid}>
          <SVGChart
            data={history.map((d) => ({ date: d.date, value: d.tempMean }))}
            width={560} height={200} color="#E53935" label="Temperatura (srednja)" unit="°C"
          />
          <SVGChart
            data={history.map((d) => ({ date: d.date, value: d.precipitation }))}
            width={560} height={200} color="#1E88E5" label="Oborine" unit=" mm"
          />
          <SVGChart
            data={history.map((d) => ({ date: d.date, value: d.et0 }))}
            width={560} height={200} color="#43A047" label="Evapotranspiracija (ET₀)" unit=" mm"
          />
          <SVGChart
            data={history.map((d) => ({ date: d.date, value: d.windSpeedMax }))}
            width={560} height={200} color="#6D4C41" label="Max vjetar" unit=" m/s"
          />
          <SVGChart
            data={history.map((d) => ({ date: d.date, value: d.sunshineDuration }))}
            width={560} height={200} color="#FFA000" label="Sunčani sati" unit=" h"
          />
        </View>
      ) : (
        <Text style={styles.noData}>Nema povijesnih podataka za odabrano razdoblje</Text>
      )}

      {history.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Dnevni podaci — tablica</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { flex: 1.5 }]}>Datum</Text>
              <Text style={styles.th}>Max °C</Text>
              <Text style={styles.th}>Min °C</Text>
              <Text style={styles.th}>Sred °C</Text>
              <Text style={styles.th}>Kiša mm</Text>
              <Text style={styles.th}>ET₀ mm</Text>
              <Text style={styles.th}>Vjetar m/s</Text>
              <Text style={styles.th}>Sunce h</Text>
            </View>
            {history.slice().reverse().slice(0, 30).map((day) => (
              <View key={day.date} style={styles.tableRow}>
                <Text style={[styles.td, { flex: 1.5 }]}>
                  {new Date(day.date).toLocaleDateString('hr-HR', { day: 'numeric', month: 'short' })}
                </Text>
                <Text style={[styles.td, day.tempMax > 35 && { color: '#E53935', fontWeight: '600' }]}>
                  {day.tempMax.toFixed(1)}
                </Text>
                <Text style={[styles.td, day.tempMin < 2 && { color: Colors.frost, fontWeight: '600' }]}>
                  {day.tempMin.toFixed(1)}
                </Text>
                <Text style={styles.td}>{day.tempMean.toFixed(1)}</Text>
                <Text style={[styles.td, day.precipitation > 10 && { color: Colors.rain, fontWeight: '600' }]}>
                  {day.precipitation.toFixed(1)}
                </Text>
                <Text style={styles.td}>{day.et0.toFixed(1)}</Text>
                <Text style={styles.td}>{day.windSpeedMax.toFixed(1)}</Text>
                <Text style={styles.td}>{day.sunshineDuration.toFixed(1)}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      <Text style={styles.sourceText}>
        Izvor: Open-Meteo API · Lokacija: {lat.toFixed(4)}°N, {lng.toFixed(4)}°E
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 32, maxWidth: 1200 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  groveSelect: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  groveChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
    borderWidth: 1, borderColor: Colors.primary, backgroundColor: '#FFF',
  },
  groveChipActive: { backgroundColor: Colors.primary },
  groveChipText: { fontSize: 13, color: Colors.primary },
  groveChipTextActive: { color: '#FFF' },

  topGrid: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  currentCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: 16, padding: 24, alignItems: 'center', gap: 4,
  },
  currentTemp: { fontSize: 56, fontWeight: '700', color: Colors.text },
  currentLabel: { fontSize: 15, color: Colors.textSecondary },
  currentMeta: { flexDirection: 'row', gap: 20, marginTop: 8 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: Colors.textSecondary },

  sideCards: { flex: 1, gap: 16 },
  summaryCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 8 },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#F0F0F0',
  },
  summaryLabel: { fontSize: 13, color: Colors.textSecondary },
  summaryValue: { fontSize: 13, fontWeight: '600', color: Colors.text },

  irrigationCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#E8F5E9', borderRadius: 12, padding: 16,
  },
  irrigationNeeded: { backgroundColor: '#FFF3E0' },
  irrigationTitle: { fontSize: 14, fontWeight: '600', color: Colors.text },
  irrigationReason: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },

  sectionTitle: { fontSize: 18, fontWeight: '600', color: Colors.text, marginBottom: 12 },

  forecastGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  forecastCard: {
    flex: 1, minWidth: 130, backgroundColor: '#FFF', borderRadius: 12, padding: 12, alignItems: 'center', gap: 6,
  },
  frostCard: { borderWidth: 2, borderColor: Colors.frost },
  forecastDay: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  forecastTemp: { fontSize: 15, fontWeight: '600', color: Colors.text },
  forecastMeta: { gap: 4 },
  forecastMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  forecastMetaText: { fontSize: 11, color: Colors.textSecondary },
  forecastEt0: { fontSize: 11, color: Colors.textSecondary },
  frostBadge: { backgroundColor: Colors.frost, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  frostText: { fontSize: 10, fontWeight: '700', color: '#FFF' },

  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 8 },
  periodTabs: { flexDirection: 'row', gap: 4, alignItems: 'center', flexWrap: 'wrap' },
  periodTab: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#F0F0F0' },
  periodTabActive: { backgroundColor: Colors.primary },
  periodTabText: { fontSize: 13, color: Colors.textSecondary },
  periodTabTextActive: { color: '#FFF', fontWeight: '600' },

  syncButton: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: Colors.primary,
  },
  syncButtonDisabled: { opacity: 0.6 },
  syncButtonText: { fontSize: 13, color: '#FFF', fontWeight: '600' },
  syncResultBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#E8F5E9', paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 8, marginBottom: 8,
  },
  syncResultText: { fontSize: 13, color: Colors.success },
  storedDataInfo: { fontSize: 12, color: Colors.textSecondary, marginBottom: 8 },

  chartsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 24 },

  noData: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginVertical: 32 },

  table: { backgroundColor: '#FFF', borderRadius: 8, overflow: 'hidden', marginBottom: 24 },
  tableHeader: {
    flexDirection: 'row', backgroundColor: '#F5F5F5', paddingHorizontal: 12, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#E0E0E0',
  },
  th: { flex: 1, fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  tableRow: {
    flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: '#F5F5F5',
  },
  td: { flex: 1, fontSize: 13, color: Colors.text },

  sourceText: { fontSize: 12, color: Colors.textLight, textAlign: 'center', marginTop: 8, marginBottom: 32 },
});
