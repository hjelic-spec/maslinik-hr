import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../../lib/constants';
import { useHealthStore } from '../../../../stores/health';
import { useAuthStore } from '../../../../stores/auth';
import { getHealthStatusLabel, getHealthStatusColor, getHealthStatusIcon, getFruitLoadLabel } from '../../../../lib/api-health';

const HEALTH_STATUSES = [
  { key: 'healthy', label: 'Zdravo' },
  { key: 'warning', label: 'Upozorenje' },
  { key: 'diseased', label: 'Bolesno' },
  { key: 'dead', label: 'Mrtvo' },
  { key: 'unknown', label: 'Nepoznato' },
] as const;

const FRUIT_LOADS = [
  { key: 'none', label: 'Nema' },
  { key: 'low', label: 'Malo' },
  { key: 'medium', label: 'Srednje' },
  { key: 'high', label: 'Puno' },
  { key: 'very_high', label: 'Vrlo puno' },
] as const;

export default function ObservationScreen() {
  const { treeId } = useLocalSearchParams<{ treeId: string }>();
  const router = useRouter();
  const { observations, loadObservations, addObservation } = useHealthStore();
  const { user } = useAuthStore();

  const [healthStatus, setHealthStatus] = useState('healthy');
  const [fruitLoad, setFruitLoad] = useState('');
  const [pestObserved, setPestObserved] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!treeId) return;
    let cancelled = false;
    (async () => {
      await loadObservations(treeId);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [treeId, loadObservations]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await addObservation({
        organization_id: user?.user_metadata?.organization_id,
        tree_id: treeId,
        observed_by: user?.id,
        observed_at: new Date().toISOString(),
        health_status: healthStatus as any,
        fruit_load: fruitLoad as any || undefined,
        pest_observed: pestObserved.trim() || undefined,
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
      <Stack.Screen options={{ title: 'Zapažanje' }} />

      <View style={styles.header}>
        <Ionicons name="eye" size={28} color={Colors.primary} />
        <Text style={styles.headerTitle}>Zapažanje na terenu</Text>
      </View>

      <Text style={styles.label}>Zdravstveno stanje *</Text>
      <View style={styles.chipRow}>
        {HEALTH_STATUSES.map((s) => (
          <Pressable
            key={s.key}
            style={[styles.chip, healthStatus === s.key && { borderColor: getHealthStatusColor(s.key), backgroundColor: getHealthStatusColor(s.key) + '18' }]}
            onPress={() => setHealthStatus(s.key)}
          >
            <Ionicons
              name={getHealthStatusIcon(s.key) as any}
              size={14}
              color={healthStatus === s.key ? getHealthStatusColor(s.key) : Colors.textSecondary}
            />
            <Text style={[styles.chipText, healthStatus === s.key && { color: getHealthStatusColor(s.key), fontWeight: '600' }]}>
              {s.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Opterećenje plodovima</Text>
      <View style={styles.chipRow}>
        {FRUIT_LOADS.map((f) => (
          <Pressable
            key={f.key}
            style={[styles.chip, fruitLoad === f.key && styles.chipActive]}
            onPress={() => setFruitLoad(fruitLoad === f.key ? '' : f.key)}
          >
            <Text style={[styles.chipText, fruitLoad === f.key && styles.chipTextActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Uočeni štetnici</Text>
      <TextInput
        style={styles.input}
        value={pestObserved}
        onChangeText={setPestObserved}
        placeholder="Maslinin moljac, medić..."
      />

      {observations.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Prethodna zapažanja</Text>
          {observations.slice(0, 5).map((obs) => (
            <View key={obs.id} style={styles.logRow}>
              <Ionicons
                name={getHealthStatusIcon(obs.health_status || 'unknown') as any}
                size={14}
                color={getHealthStatusColor(obs.health_status || 'unknown')}
              />
              <Text style={styles.logText}>
                {new Date(obs.observed_at).toLocaleDateString('hr-HR')}
                {' · '}{getHealthStatusLabel(obs.health_status || 'unknown')}
                {obs.fruit_load ? ` · Plod: ${getFruitLoadLabel(obs.fruit_load)}` : ''}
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
        placeholder="Detalji o stanju stabla, listovi, kora..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi zapažanje'}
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
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  chipActive: { borderColor: Colors.primary, backgroundColor: '#E8F5E9' },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.primary, fontWeight: '600' },
  logRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingVertical: Spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  logText: { fontSize: FontSize.sm, color: Colors.text },
  saveButton: {
    backgroundColor: Colors.primary, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
