import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useWeatherStore } from '../../../stores/weather';
import { getWeatherIcon, getWeatherLabel, calculateIrrigationNeed } from '../../../lib/weather';

const DEFAULT_LAT = 43.51;
const DEFAULT_LNG = 16.44;

function ForecastCard({ day, index }: { day: any; index: number }) {
  const dayName = index === 0 ? 'Danas' : new Date(day.date).toLocaleDateString('hr-HR', { weekday: 'short' });
  return (
    <View style={[styles.forecastCard, day.frostRisk && styles.frostCard]}>
      <Text style={styles.forecastDay}>{dayName}</Text>
      <Ionicons name={getWeatherIcon(day.weatherCode) as any} size={24} color={Colors.text} />
      <Text style={styles.forecastTemp}>
        {Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°
      </Text>
      <View style={styles.forecastDetail}>
        <Ionicons name="rainy" size={12} color={Colors.rain} />
        <Text style={styles.forecastDetailText}>{day.precipitation.toFixed(1)}</Text>
      </View>
      {day.frostRisk && (
        <View style={styles.frostBadge}>
          <Text style={styles.frostText}>MRAZ</Text>
        </View>
      )}
    </View>
  );
}

export default function WeatherScreen() {
  const { current, daily, loading, loadWeather } = useWeatherStore();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await loadWeather(DEFAULT_LAT, DEFAULT_LNG);
      if (!cancelled) setLoaded(true);
    })();
    return () => { cancelled = true; };
  }, [loadWeather]);

  if (!loaded && loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!current) {
    return (
      <View style={styles.center}>
        <Ionicons name="cloud-offline" size={48} color={Colors.textLight} />
        <Text style={styles.errorText}>Nije moguće dohvatiti vremenske podatke</Text>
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.currentCard}>
        <Ionicons name={today ? getWeatherIcon(today.weatherCode) as any : 'cloud'} size={48} color={Colors.text} />
        <Text style={styles.currentTemp}>{Math.round(current.temperature)}°C</Text>
        <Text style={styles.currentLabel}>
          {today ? getWeatherLabel(today.weatherCode) : ''}
        </Text>
        <View style={styles.currentMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="water" size={16} color={Colors.rain} />
            <Text style={styles.metaText}>{current.humidity}%</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="speedometer" size={16} color={Colors.textSecondary} />
            <Text style={styles.metaText}>{current.windSpeed} m/s</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="rainy" size={16} color={Colors.rain} />
            <Text style={styles.metaText}>{current.precipitation} mm</Text>
          </View>
        </View>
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

      <Text style={styles.sectionTitle}>Prognoza 7 dana</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.forecastScroll}>
        {daily.map((day, i) => (
          <ForecastCard key={day.date} day={day} index={i} />
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>Sažetak tjedna</Text>
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Ukupna kiša (7 dana)</Text>
          <Text style={styles.summaryValue}>{totalPrecip7d.toFixed(1)} mm</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Prosječno ET₀</Text>
          <Text style={styles.summaryValue}>{avgEt0.toFixed(1)} mm/dan</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Rizik od mraza</Text>
          <Text style={[styles.summaryValue, daily.some((d) => d.frostRisk) && { color: Colors.frost }]}>
            {daily.some((d) => d.frostRisk) ? 'DA — pripremi zaštitu' : 'Ne'}
          </Text>
        </View>
        {today && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Izlazak / zalazak sunca</Text>
            <Text style={styles.summaryValue}>
              {today.sunrise.split('T')[1]?.slice(0, 5)} / {today.sunset.split('T')[1]?.slice(0, 5)}
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.sourceText}>Izvor: Open-Meteo API · Lokacija: {DEFAULT_LAT}°N, {DEFAULT_LNG}°E</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  errorText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  currentCard: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: Spacing.xl,
    alignItems: 'center', gap: Spacing.xs, marginBottom: Spacing.md,
  },
  currentTemp: { fontSize: 56, fontWeight: '700', color: Colors.text },
  currentLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  currentMeta: { flexDirection: 'row', gap: Spacing.lg, marginTop: Spacing.sm },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  metaText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  irrigationCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: '#E8F5E9', borderRadius: 12, padding: Spacing.md, marginBottom: Spacing.md,
  },
  irrigationNeeded: { backgroundColor: '#FFF3E0' },
  irrigationTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  irrigationReason: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  sectionTitle: {
    fontSize: FontSize.lg, fontWeight: '600', color: Colors.text,
    marginTop: Spacing.sm, marginBottom: Spacing.sm,
  },
  forecastScroll: { marginBottom: Spacing.md },
  forecastCard: {
    width: 90, backgroundColor: Colors.surface, borderRadius: 12,
    padding: Spacing.sm, marginRight: Spacing.sm, alignItems: 'center', gap: Spacing.xs,
  },
  frostCard: { borderWidth: 2, borderColor: Colors.frost },
  forecastDay: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.textSecondary },
  forecastTemp: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  forecastDetail: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  forecastDetailText: { fontSize: FontSize.xs, color: Colors.rain },
  frostBadge: { backgroundColor: Colors.frost, borderRadius: 4, paddingHorizontal: 4, paddingVertical: 1 },
  frostText: { fontSize: 9, fontWeight: '700', color: '#FFFFFF' },
  summaryCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: Spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  summaryLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  summaryValue: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  sourceText: { fontSize: FontSize.xs, color: Colors.textLight, textAlign: 'center', marginTop: Spacing.sm },
});
