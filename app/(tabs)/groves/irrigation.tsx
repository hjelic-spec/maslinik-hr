import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useWeatherStore } from '../../../stores/weather';
import { useAuthStore } from '../../../stores/auth';
import { getSystemTypeLabel } from '../../../lib/api-irrigation';

const SOURCE_TYPES = [
  { key: 'manual', label: 'Ručno' },
  { key: 'automatic', label: 'Automatski' },
  { key: 'schedule', label: 'Raspored' },
] as const;

export default function IrrigationScreen() {
  const { groveId } = useLocalSearchParams<{ groveId: string }>();
  const router = useRouter();
  const { systems, irrigationLogs, loadSystems, loadIrrigationLogs, addIrrigationLog } = useWeatherStore();
  const { user } = useAuthStore();

  const [selectedSystem, setSelectedSystem] = useState('');
  const [duration, setDuration] = useState('');
  const [waterLiters, setWaterLiters] = useState('');
  const [source, setSource] = useState('manual');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!groveId) return;
    let cancelled = false;
    (async () => {
      await Promise.all([loadSystems(groveId), loadIrrigationLogs(groveId)]);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [groveId, loadSystems, loadIrrigationLogs]);

  const handleSave = async () => {
    if (!duration) {
      const msg = 'Unesite trajanje navodnjavanja';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      await addIrrigationLog({
        organization_id: user?.user_metadata?.organization_id,
        grove_id: groveId,
        system_id: selectedSystem || undefined,
        irrigated_at: new Date().toISOString(),
        duration_minutes: parseInt(duration, 10),
        water_liters: waterLiters ? parseFloat(waterLiters) : undefined,
        source: source as any,
        notes: notes.trim() || undefined,
      });
      router.back();
    } catch (e: any) {
      const msg = e.message || 'Greška pri spremanju';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Navodnjavanje' }} />

      <View style={styles.header}>
        <Ionicons name="water" size={28} color={Colors.info} />
        <Text style={styles.headerTitle}>Evidencija navodnjavanja</Text>
      </View>

      {systems.length > 0 && (
        <>
          <Text style={styles.label}>Sustav</Text>
          <View style={styles.chipRow}>
            {systems.map((s) => (
              <Pressable
                key={s.id}
                style={[styles.chip, selectedSystem === s.id && styles.chipActive]}
                onPress={() => setSelectedSystem(selectedSystem === s.id ? '' : s.id)}
              >
                <Text style={[styles.chipText, selectedSystem === s.id && styles.chipTextActive]}>
                  {s.zone_name || getSystemTypeLabel(s.system_type)}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <Text style={styles.label}>Način *</Text>
      <View style={styles.chipRow}>
        {SOURCE_TYPES.map((s) => (
          <Pressable
            key={s.key}
            style={[styles.chip, source === s.key && styles.chipActive]}
            onPress={() => setSource(s.key)}
          >
            <Text style={[styles.chipText, source === s.key && styles.chipTextActive]}>{s.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Trajanje (min) *</Text>
          <TextInput
            style={styles.input}
            value={duration}
            onChangeText={setDuration}
            placeholder="60"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Utrošak vode (L)</Text>
          <TextInput
            style={styles.input}
            value={waterLiters}
            onChangeText={setWaterLiters}
            placeholder="500"
            keyboardType="numeric"
          />
        </View>
      </View>

      {irrigationLogs.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Zadnja navodnjavanja</Text>
          {irrigationLogs.slice(0, 5).map((log) => (
            <View key={log.id} style={styles.logRow}>
              <Ionicons name="water" size={14} color={Colors.info} />
              <Text style={styles.logText}>
                {new Date(log.irrigated_at).toLocaleDateString('hr-HR')}
                {' · '}{log.duration_minutes} min
                {log.water_liters ? ` · ${log.water_liters} L` : ''}
              </Text>
            </View>
          ))}
        </>
      )}

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Stanje tla, napomene..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi navodnjavanje'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  label: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text, marginTop: Spacing.md, marginBottom: Spacing.xs },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: Spacing.md, fontSize: FontSize.md, color: Colors.text,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  halfField: { flex: 1 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  chipActive: { borderColor: Colors.info, backgroundColor: '#E3F2FD' },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.info, fontWeight: '600' },
  logRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingVertical: Spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  logText: { fontSize: FontSize.sm, color: Colors.text },
  saveButton: {
    backgroundColor: Colors.info, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
