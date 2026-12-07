import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useAuthStore } from '../../../stores/auth';
import { getUserOrganizationId, fetchGroves } from '../../../lib/api';
import { fetchWeather, getWeatherIcon, getWeatherLabel, calculateIrrigationNeed } from '../../../lib/weather';
import type { Grove } from '../../../lib/types';
import type { WeatherResponse } from '../../../lib/weather';

function StatCard({ icon, label, value, unit, color, onPress }: {
  icon: string; label: string; value: string | number; unit?: string; color: string; onPress?: () => void;
}) {
  return (
    <Pressable style={styles.statCard} onPress={onPress} disabled={!onPress}>
      <View style={[styles.statIcon, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon as any} size={22} color={color} />
      </View>
      <Text style={styles.statValue}>
        {value}<Text style={styles.statUnit}> {unit}</Text>
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

function WeatherWidget({ weather }: { weather: WeatherResponse | null }) {
  if (!weather) return null;

  const today = weather.daily[0];
  const daysSinceRain = weather.daily.findIndex((d) => d.precipitation > 1);
  const irrigation = today ? calculateIrrigationNeed(
    today.et0, today.precipitation, daysSinceRain === -1 ? 7 : daysSinceRain, today.tempMax,
  ) : null;

  return (
    <View style={styles.weatherCard}>
      <View style={styles.weatherHeader}>
        <Text style={styles.weatherTitle}>Vrijeme na lokaciji maslinika</Text>
      </View>
      <View style={styles.weatherCurrent}>
        <Ionicons name={getWeatherIcon(weather.current.weatherCode) as any} size={40} color={Colors.text} />
        <View>
          <Text style={styles.weatherTemp}>{Math.round(weather.current.temperature)}°C</Text>
          <Text style={styles.weatherDesc}>{getWeatherLabel(weather.current.weatherCode)}</Text>
        </View>
        <View style={styles.weatherDetails}>
          <Text style={styles.weatherDetailItem}>💧 {weather.current.humidity}%</Text>
          <Text style={styles.weatherDetailItem}>💨 {weather.current.windSpeed.toFixed(1)} m/s</Text>
          <Text style={styles.weatherDetailItem}>🌧️ {weather.current.precipitation} mm</Text>
        </View>
      </View>
      <View style={styles.forecastRow}>
        {weather.daily.slice(0, 7).map((day, i) => {
          const dayName = i === 0 ? 'Danas' : new Date(day.date).toLocaleDateString('hr-HR', { weekday: 'short' });
          return (
            <View key={day.date} style={[styles.forecastDay, day.frostRisk && styles.frostDay]}>
              <Text style={styles.forecastDayName}>{dayName}</Text>
              <Ionicons name={getWeatherIcon(day.weatherCode) as any} size={18} color={Colors.text} />
              <Text style={styles.forecastTemp}>{Math.round(day.tempMax)}°/{Math.round(day.tempMin)}°</Text>
              <Text style={styles.forecastRain}>{day.precipitation.toFixed(1)} mm</Text>
              {day.frostRisk && <Text style={styles.frostBadge}>❄️</Text>}
            </View>
          );
        })}
      </View>
      {irrigation?.needed && (
        <View style={styles.irrigationAlert}>
          <Ionicons name="water" size={16} color={Colors.info} />
          <Text style={styles.irrigationText}>{irrigation.reason}</Text>
        </View>
      )}
    </View>
  );
}

function GrovesList({ groves, onPress }: { groves: Grove[]; onPress: (g: Grove) => void }) {
  if (groves.length === 0) return null;

  return (
    <View style={styles.grovesCard}>
      <Text style={styles.cardTitle}>Vaši maslinici</Text>
      <View style={styles.grovesTable}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableCell, styles.tableCellHeader, { flex: 2 }]}>Naziv</Text>
          <Text style={[styles.tableCell, styles.tableCellHeader]}>Stabla</Text>
          <Text style={[styles.tableCell, styles.tableCellHeader]}>Površina</Text>
          <Text style={[styles.tableCell, styles.tableCellHeader]}>Tlo</Text>
        </View>
        {groves.map((g) => (
          <Pressable key={g.id} style={styles.tableRow} onPress={() => onPress(g)}>
            <Text style={[styles.tableCell, { flex: 2, fontWeight: '500' }]}>{g.name}</Text>
            <Text style={styles.tableCell}>{g.trees_count ?? '—'}</Text>
            <Text style={styles.tableCell}>
              {g.area_m2 ? (g.area_m2 / 10000).toFixed(2) + ' ha' : '—'}
            </Text>
            <Text style={styles.tableCell}>{g.soil_type ?? '—'}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function PublicDashboard() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroSection}>
        <View style={styles.heroText}>
          <Text style={styles.heroTitle}>Upravljajte maslinikom digitalno</Text>
          <Text style={styles.heroSubtitle}>
            Pratite stabla, radove, berbu i kvalitetu ulja. Dobijte vremensku prognozu za lokaciju vašeg maslinika i preporuke za rad.
          </Text>
          <View style={styles.heroCta}>
            <Pressable style={styles.ctaPrimary} onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.ctaPrimaryText}>Započnite besplatno</Text>
            </Pressable>
            <Pressable style={styles.ctaSecondary} onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.ctaSecondaryText}>Već imate račun? Prijava</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.featuresGrid}>
        <FeatureCard
          icon="book-outline"
          title="Baza znanja"
          desc="Stručni članci o maslinarstvu, bolestima, sortama i agrotehnici."
          color={Colors.primary}
          onPress={() => router.push('/knowledge')}
        />
        <FeatureCard
          icon="cloud-outline"
          title="Prognoza vremena"
          desc="7-dnevna prognoza, upozorenja na mraz, prijedlog navodnjavanja."
          color={Colors.info}
          onPress={() => router.push('/weather')}
        />
        <FeatureCard
          icon="calendar-outline"
          title="Kalendar radova"
          desc="Godišnji kalendar prema preporukama HAPIH i Agronomskog fakulteta."
          color={Colors.secondary}
          onPress={() => router.push('/calendar')}
        />
        <FeatureCard
          icon="leaf-outline"
          title="Evidencija maslinika"
          desc="Stabla, sorte, zdravlje, fotografije — sve na jednom mjestu."
          color={Colors.primaryLight}
          cta="Registracija"
          onPress={() => router.push('/(auth)/register')}
        />
        <FeatureCard
          icon="analytics-outline"
          title="Statistika i troškovi"
          desc="Prinosi, troškovi po stablu, usporedbe po godinama."
          color={Colors.warning}
          cta="Registracija"
          onPress={() => router.push('/(auth)/register')}
        />
        <FeatureCard
          icon="document-text-outline"
          title="Import podataka"
          desc="Učitajte popis stabala iz CSV datoteke — sortiment, lokacije, godine."
          color={Colors.accent}
          cta="Registracija"
          onPress={() => router.push('/(auth)/register')}
        />
      </View>
    </ScrollView>
  );
}

function FeatureCard({ icon, title, desc, color, cta, onPress }: {
  icon: string; title: string; desc: string; color: string; cta?: string; onPress?: () => void;
}) {
  return (
    <Pressable style={styles.featureCard} onPress={onPress}>
      <View style={[styles.featureIcon, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon as any} size={24} color={color} />
      </View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDesc}>{desc}</Text>
      {cta && (
        <Text style={[styles.featureCta, { color }]}>{cta} →</Text>
      )}
    </Pressable>
  );
}

export default function DashboardScreen() {
  const { session, user } = useAuthStore();
  const router = useRouter();
  const [groves, setGroves] = useState<Grove[]>([]);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(!!session);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    (async () => {
      try {
        const orgId = await getUserOrganizationId();
        if (!orgId || cancelled) return;

        const grovesData = await fetchGroves(orgId);
        if (cancelled) return;
        setGroves(grovesData);

        const firstGrove = grovesData.find((g) => g.centroid);
        if (firstGrove?.centroid) {
          const [lng, lat] = firstGrove.centroid.coordinates;
          const w = await fetchWeather(lat, lng);
          if (!cancelled) setWeather(w);
        } else if (grovesData.length > 0) {
          const w = await fetchWeather(43.51, 15.87);
          if (!cancelled) setWeather(w);
        }
      } catch {
        // silent
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [session]);

  if (!session) return <PublicDashboard />;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const totalTrees = groves.reduce((sum, g) => sum + (g.trees_count ?? 0), 0);
  const totalArea = groves.reduce((sum, g) => sum + (g.area_m2 ?? 0), 0) / 10000;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentAuth}>
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>Dobro došli, {user?.user_metadata?.full_name ?? 'Maslinaru'}</Text>
        <Text style={styles.pageSubtitle}>
          {new Date().toLocaleDateString('hr-HR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <StatCard icon="leaf" label="Maslinici" value={groves.length} color={Colors.primary} onPress={() => router.push('/groves')} />
        <StatCard icon="git-branch-outline" label="Stabla" value={totalTrees} color={Colors.primaryLight} />
        <StatCard icon="resize" label="Površina" value={totalArea.toFixed(1)} unit="ha" color={Colors.secondary} />
        <StatCard icon="thermometer-outline" label="Temperatura" value={weather ? Math.round(weather.current.temperature) + '°' : '—'} color={Colors.info} />
      </View>

      <WeatherWidget weather={weather} />

      <GrovesList groves={groves} onPress={(g) => router.push(`/groves/${g.id}`)} />

      {groves.length === 0 && (
        <View style={styles.emptyCard}>
          <Ionicons name="add-circle-outline" size={48} color={Colors.textLight} />
          <Text style={styles.emptyTitle}>Dodajte svoj prvi maslinik</Text>
          <Text style={styles.emptyDesc}>
            Unesite podatke ručno ili učitajte iz CSV datoteke.
          </Text>
          <View style={styles.emptyActions}>
            <Pressable style={styles.ctaPrimary} onPress={() => router.push('/groves/new')}>
              <Text style={styles.ctaPrimaryText}>Dodaj maslinik</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 32, maxWidth: 1100 },
  contentAuth: { padding: 32, maxWidth: 1100 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  pageHeader: { marginBottom: 24 },
  pageTitle: { fontSize: 26, fontWeight: '700', color: Colors.text },
  pageSubtitle: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },

  statsRow: { flexDirection: 'row', gap: 16, marginBottom: 24, flexWrap: 'wrap' },
  statCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    minWidth: 160,
    flex: 1,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  statIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  statValue: { fontSize: 24, fontWeight: '700', color: Colors.text },
  statUnit: { fontSize: 14, fontWeight: '400', color: Colors.textSecondary },
  statLabel: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },

  weatherCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  weatherHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  weatherTitle: { fontSize: 16, fontWeight: '600', color: Colors.text },
  weatherCurrent: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 20 },
  weatherTemp: { fontSize: 32, fontWeight: '700', color: Colors.text },
  weatherDesc: { fontSize: 14, color: Colors.textSecondary },
  weatherDetails: { flexDirection: 'row', gap: 16, marginLeft: 'auto' },
  weatherDetailItem: { fontSize: 14, color: Colors.textSecondary },
  forecastRow: { flexDirection: 'row', gap: 8, justifyContent: 'space-between' },
  forecastDay: {
    flex: 1, alignItems: 'center', padding: 10, borderRadius: 8, backgroundColor: Colors.background,
  },
  frostDay: { backgroundColor: '#E3F2FD', borderWidth: 1, borderColor: Colors.frost },
  forecastDayName: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginBottom: 4 },
  forecastTemp: { fontSize: 13, fontWeight: '600', color: Colors.text, marginTop: 4 },
  forecastRain: { fontSize: 11, color: Colors.rain },
  frostBadge: { fontSize: 12, marginTop: 2 },
  irrigationAlert: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 16, padding: 12, borderRadius: 8, backgroundColor: '#E3F2FD',
  },
  irrigationText: { fontSize: 13, color: Colors.info, flex: 1 },

  grovesCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: Colors.text, marginBottom: 16 },
  grovesTable: {},
  tableHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: Colors.border, paddingBottom: 8 },
  tableRow: {
    flexDirection: 'row', paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  tableCell: { flex: 1, fontSize: 14, color: Colors.text },
  tableCellHeader: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, textTransform: 'uppercase' as any },

  emptyCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: Colors.text },
  emptyDesc: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', maxWidth: 400 },
  emptyActions: { flexDirection: 'row', gap: 12, marginTop: 8 },

  heroSection: { marginBottom: 40, paddingVertical: 32 },
  heroText: { maxWidth: 600 },
  heroTitle: { fontSize: 32, fontWeight: '800', color: Colors.text, lineHeight: 40, marginBottom: 12 },
  heroSubtitle: { fontSize: 16, color: Colors.textSecondary, lineHeight: 24, marginBottom: 24 },
  heroCta: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  ctaPrimary: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  ctaPrimaryText: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  ctaSecondary: { paddingVertical: 12 },
  ctaSecondaryText: { fontSize: 14, color: Colors.primary },

  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    marginBottom: 32,
  },
  featureCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 24,
    width: '31%',
    minWidth: 260,
    flexGrow: 1,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  featureIcon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  featureTitle: { fontSize: 16, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  featureDesc: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  featureCta: { fontSize: 13, fontWeight: '600', marginTop: 10 },
});
