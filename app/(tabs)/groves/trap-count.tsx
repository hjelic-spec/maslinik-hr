import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useIPMStore } from '../../../stores/ipm';
import { useAuthStore } from '../../../stores/auth';

const PEST_SPECIES = [
  { key: 'bactrocera_oleae', label: 'Maslinin moljac (B. oleae)' },
  { key: 'prays_oleae', label: 'Maslinina moljac (P. oleae)' },
  { key: 'saissetia_oleae', label: 'Maslinin medić (S. oleae)' },
  { key: 'euphyllura_olivina', label: 'Maslinina buha (E. olivina)' },
] as const;

export default function TrapCountScreen() {
  const { groveId } = useLocalSearchParams<{ groveId: string }>();
  const router = useRouter();
  const { traps, recentCounts, thresholds, loadTraps, loadRecentCounts, loadThresholds, addTrapCount } = useIPMStore();
  const { user } = useAuthStore();

  const [selectedTrap, setSelectedTrap] = useState('');
  const [species, setSpecies] = useState('');
  const [count, setCount] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!groveId) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      await Promise.all([
        loadTraps(groveId),
        loadRecentCounts(groveId),
        loadThresholds(),
      ]);
      if (!cancelled) setLoading(false);
    })();

    return () => { cancelled = true; };
  }, [groveId, loadTraps, loadRecentCounts, loadThresholds]);

  const threshold = thresholds.find(
    (t) => t.pest_species === species && traps.find((tr) => tr.id === selectedTrap)?.trap_type === t.trap_type,
  );

  const recentTotal = recentCounts
    .filter((c) => c.trap_id === selectedTrap && c.pest_species === species)
    .reduce((sum, c) => sum + c.count, 0);

  const isAboveThreshold = threshold ? (recentTotal + (parseInt(count, 10) || 0)) >= threshold.threshold_count : false;

  const handleSave = async () => {
    if (!selectedTrap || !species || !count) {
      const msg = 'Odaberite lovku, vrstu štetnika i unesite broj';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      await addTrapCount({
        organization_id: user?.user_metadata?.organization_id,
        trap_id: selectedTrap,
        pest_species: species,
        count: parseInt(count, 10),
        counted_at: new Date().toISOString(),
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
      <Stack.Screen options={{ title: 'Evidencija ulova' }} />

      <View style={styles.header}>
        <Ionicons name="analytics" size={28} color={Colors.warning} />
        <Text style={styles.headerTitle}>Evidencija ulova</Text>
      </View>

      <Text style={styles.label}>Lovka *</Text>
      {traps.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Nema postavljenih lovki</Text>
          <Pressable
            style={styles.linkBtn}
            onPress={() => router.push({ pathname: '/(tabs)/groves/traps', params: { groveId } })}
          >
            <Text style={styles.linkBtnText}>+ Dodaj lovku</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.chipRow}>
          {traps.map((t) => (
            <Pressable
              key={t.id}
              style={[styles.chip, selectedTrap === t.id && styles.chipActive]}
              onPress={() => setSelectedTrap(t.id)}
            >
              <Text style={[styles.chipText, selectedTrap === t.id && styles.chipTextActive]}>
                {t.label || t.trap_type}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      <Text style={styles.label}>Vrsta štetnika *</Text>
      <View style={styles.chipRow}>
        {PEST_SPECIES.map((p) => (
          <Pressable
            key={p.key}
            style={[styles.chip, species === p.key && styles.chipActive]}
            onPress={() => setSpecies(p.key)}
          >
            <Text style={[styles.chipText, species === p.key && styles.chipTextActive]}>{p.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Broj uhvaćenih *</Text>
      <TextInput
        style={styles.input}
        value={count}
        onChangeText={setCount}
        placeholder="0"
        keyboardType="numeric"
      />

      {threshold && (
        <View style={[styles.thresholdCard, isAboveThreshold && styles.thresholdCardAlert]}>
          <Ionicons
            name={isAboveThreshold ? 'warning' : 'shield-checkmark'}
            size={20}
            color={isAboveThreshold ? Colors.error : Colors.success}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.thresholdTitle}>
              {isAboveThreshold ? 'PRAG PREMAŠEN!' : 'Ispod praga štetnosti'}
            </Text>
            <Text style={styles.thresholdText}>
              Prag: {threshold.threshold_count} / {threshold.threshold_period_days} dana
              {' · '}Ukupno zadnjih 7 dana: {recentTotal + (parseInt(count, 10) || 0)}
            </Text>
            {isAboveThreshold && threshold.action_recommendation && (
              <Text style={styles.thresholdAction}>{threshold.action_recommendation}</Text>
            )}
          </View>
        </View>
      )}

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Stanje lovke, vremenske prilike..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi ulov'}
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
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: Spacing.md, fontSize: FontSize.md, color: Colors.text,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  chipActive: { borderColor: Colors.warning, backgroundColor: '#FFF3E0' },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.warning, fontWeight: '600' },
  emptyCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.lg,
    alignItems: 'center', gap: Spacing.sm,
  },
  emptyText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  linkBtn: { paddingVertical: Spacing.xs },
  linkBtnText: { color: Colors.primary, fontWeight: '600', fontSize: FontSize.sm },
  thresholdCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm,
    backgroundColor: '#E8F5E9', borderRadius: 12, padding: Spacing.md, marginTop: Spacing.md,
  },
  thresholdCardAlert: { backgroundColor: '#FFEBEE' },
  thresholdTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  thresholdText: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  thresholdAction: { fontSize: FontSize.sm, color: Colors.error, fontWeight: '600', marginTop: Spacing.xs },
  saveButton: {
    backgroundColor: Colors.warning, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
