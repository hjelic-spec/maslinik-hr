import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { usePhenologyStore } from '../../../stores/phenology';
import { useAuthStore } from '../../../stores/auth';

const FERTILIZER_TYPES = [
  'Mineralno', 'Organsko', 'Organsko-mineralno', 'Folijarno', 'Kompost', 'Stajsko gnojivo',
] as const;

export default function FertilizationScreen() {
  const { groveId, treeId } = useLocalSearchParams<{ groveId: string; treeId?: string }>();
  const router = useRouter();
  const { addFertilizationLog } = usePhenologyStore();
  const { user } = useAuthStore();

  const [fertilizerName, setFertilizerName] = useState('');
  const [fertilizerType, setFertilizerType] = useState('');
  const [doseKg, setDoseKg] = useState('');
  const [dosePerTree, setDosePerTree] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!fertilizerName.trim()) {
      const msg = 'Unesite naziv gnojiva';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      const parseNum = (v: string) => v ? parseFloat(v) : undefined;
      await addFertilizationLog({
        organization_id: user?.user_metadata?.organization_id,
        grove_id: groveId,
        tree_id: treeId,
        fertilizer_name: fertilizerName.trim(),
        fertilizer_type: fertilizerType || undefined,
        dose_kg: parseNum(doseKg),
        dose_per_tree_kg: parseNum(dosePerTree),
        applied_at: new Date().toISOString(),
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Gnojidba' }} />

      <View style={styles.header}>
        <Ionicons name="nutrition" size={28} color={Colors.secondary} />
        <Text style={styles.headerTitle}>Evidencija gnojidbe</Text>
      </View>

      <Text style={styles.label}>Naziv gnojiva *</Text>
      <TextInput
        style={styles.input}
        value={fertilizerName}
        onChangeText={setFertilizerName}
        placeholder="npr. NPK 7-14-21, Urea, Kompost"
      />

      <Text style={styles.label}>Vrsta gnojiva</Text>
      <View style={styles.chipRow}>
        {FERTILIZER_TYPES.map((ft) => (
          <Pressable
            key={ft}
            style={[styles.chip, fertilizerType === ft && styles.chipActive]}
            onPress={() => setFertilizerType(fertilizerType === ft ? '' : ft)}
          >
            <Text style={[styles.chipText, fertilizerType === ft && styles.chipTextActive]}>{ft}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Ukupna doza (kg)</Text>
          <TextInput
            style={styles.input}
            value={doseKg}
            onChangeText={setDoseKg}
            placeholder="50"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Po stablu (kg)</Text>
          <TextInput
            style={styles.input}
            value={dosePerTree}
            onChangeText={setDosePerTree}
            placeholder="0.5"
            keyboardType="numeric"
          />
        </View>
      </View>

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Način primjene, uvjeti, napomene..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi gnojidbu'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  halfField: { flex: 1 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: { borderColor: Colors.secondary, backgroundColor: '#FFF8E1' },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chipTextActive: { color: Colors.secondary, fontWeight: '600' },
  saveButton: {
    backgroundColor: Colors.secondary,
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
