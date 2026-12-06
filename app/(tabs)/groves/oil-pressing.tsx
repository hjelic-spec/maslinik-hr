import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useHarvestStore } from '../../../stores/harvest';
import { useAuthStore } from '../../../stores/auth';

const PRESSING_METHODS = [
  { key: 'cold_press', label: 'Hladno prešanje' },
  { key: 'centrifugal_2phase', label: '2-fazna centrifuga' },
  { key: 'centrifugal_3phase', label: '3-fazna centrifuga' },
  { key: 'traditional', label: 'Tradicionalno' },
] as const;

export default function OilPressingScreen() {
  const router = useRouter();
  const { pressings, loadPressings, addPressing } = useHarvestStore();
  const { user } = useAuthStore();

  const [millName, setMillName] = useState('');
  const [olivesKg, setOlivesKg] = useState('');
  const [oilLiters, setOilLiters] = useState('');
  const [method, setMethod] = useState('cold_press');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const orgId = user?.user_metadata?.organization_id ?? '';

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await loadPressings(orgId);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [orgId, loadPressings]);

  const yieldPct = olivesKg && oilLiters
    ? ((parseFloat(oilLiters) / parseFloat(olivesKg)) * 100).toFixed(1)
    : null;

  const handleSave = async () => {
    if (!millName.trim() || !olivesKg) {
      const msg = 'Unesite naziv uljare i količinu maslina';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      await addPressing({
        organization_id: orgId,
        mill_name: millName.trim(),
        pressed_at: new Date().toISOString(),
        olives_kg: parseFloat(olivesKg),
        oil_liters: oilLiters ? parseFloat(oilLiters) : undefined,
        oil_yield_pct: yieldPct ? parseFloat(yieldPct) : undefined,
        pressing_method: method as any,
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
      <Stack.Screen options={{ title: 'Prerada u uljari' }} />

      <View style={styles.header}>
        <Ionicons name="flask" size={28} color={Colors.secondary} />
        <Text style={styles.headerTitle}>Evidencija prerade</Text>
      </View>

      <Text style={styles.label}>Naziv uljare *</Text>
      <TextInput
        style={styles.input}
        value={millName}
        onChangeText={setMillName}
        placeholder="Uljara Brist, Uljara Mate..."
      />

      <Text style={styles.label}>Način prerade</Text>
      <View style={styles.chipRow}>
        {PRESSING_METHODS.map((m) => (
          <Pressable
            key={m.key}
            style={[styles.chip, method === m.key && styles.chipActive]}
            onPress={() => setMethod(m.key)}
          >
            <Text style={[styles.chipText, method === m.key && styles.chipTextActive]}>
              {m.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Količina maslina (kg) *</Text>
          <TextInput
            style={styles.input}
            value={olivesKg}
            onChangeText={setOlivesKg}
            placeholder="500"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Dobiveno ulje (L)</Text>
          <TextInput
            style={styles.input}
            value={oilLiters}
            onChangeText={setOilLiters}
            placeholder="75"
            keyboardType="numeric"
          />
        </View>
      </View>

      {yieldPct && (
        <View style={styles.yieldCard}>
          <Ionicons name="analytics" size={20} color={Colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.yieldTitle}>Randman: {yieldPct}%</Text>
            <Text style={styles.yieldHint}>
              {parseFloat(yieldPct) >= 15 ? 'Odličan randman' :
               parseFloat(yieldPct) >= 10 ? 'Dobar randman' : 'Nizak randman'}
            </Text>
          </View>
        </View>
      )}

      {pressings.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Prethodna prešanja</Text>
          {pressings.slice(0, 5).map((p) => (
            <View key={p.id} style={styles.logRow}>
              <Ionicons name="flask" size={14} color={Colors.secondary} />
              <Text style={styles.logText}>
                {new Date(p.pressed_at).toLocaleDateString('hr-HR')}
                {' · '}{p.mill_name}
                {' · '}{p.olives_kg} kg → {p.oil_liters ?? '?'} L
                {p.oil_yield_pct ? ` (${p.oil_yield_pct}%)` : ''}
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
        placeholder="Temperatura prešanja, temperatura paste..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi prešanje'}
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
  chipActive: { borderColor: Colors.secondary, backgroundColor: '#FFF8E1' },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.secondary, fontWeight: '600' },
  yieldCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: '#E8F5E9', borderRadius: 12, padding: Spacing.md, marginTop: Spacing.md,
  },
  yieldTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  yieldHint: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  logRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingVertical: Spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  logText: { fontSize: FontSize.sm, color: Colors.text },
  saveButton: {
    backgroundColor: Colors.secondary, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
