import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useHarvestStore } from '../../../stores/harvest';
import { useAuthStore } from '../../../stores/auth';
import { useGroveStore } from '../../../stores/grove';
import { getHarvestMethodLabel } from '../../../lib/api-harvest';

const HARVEST_METHODS = [
  { key: 'manual', label: 'Ručna', icon: 'hand-left' },
  { key: 'mechanical', label: 'Tresač', icon: 'construct' },
  { key: 'combing', label: 'Češljanje', icon: 'git-merge' },
  { key: 'netting', label: 'Mreže', icon: 'grid' },
  { key: 'mixed', label: 'Kombinirano', icon: 'shuffle' },
] as const;

export default function HarvestScreen() {
  const { groveId } = useLocalSearchParams<{ groveId: string }>();
  const router = useRouter();
  const { harvests, loadHarvests, addHarvest } = useHarvestStore();
  const { user } = useAuthStore();
  const { groves, loadGroves } = useGroveStore();

  const [selectedGrove, setSelectedGrove] = useState(groveId || '');
  const [quantityKg, setQuantityKg] = useState('');
  const [ripenessIndex, setRipenessIndex] = useState('');
  const [method, setMethod] = useState('manual');
  const [workersCount, setWorkersCount] = useState('');
  const [hoursSpent, setHoursSpent] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const orgId = user?.user_metadata?.organization_id ?? '';

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.all([
        loadGroves(orgId),
        loadHarvests(orgId),
      ]);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [orgId, loadGroves, loadHarvests]);

  const handleSave = async () => {
    if (!quantityKg) {
      const msg = 'Unesite količinu (kg)';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      await addHarvest({
        organization_id: orgId,
        grove_id: selectedGrove || undefined,
        harvested_at: new Date().toISOString(),
        quantity_kg: parseFloat(quantityKg),
        ripeness_index: ripenessIndex ? parseFloat(ripenessIndex) : undefined,
        harvest_method: method as any,
        workers_count: workersCount ? parseInt(workersCount, 10) : undefined,
        hours_spent: hoursSpent ? parseFloat(hoursSpent) : undefined,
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
      <Stack.Screen options={{ title: 'Evidencija berbe' }} />

      <View style={styles.header}>
        <Ionicons name="nutrition" size={28} color={Colors.primary} />
        <Text style={styles.headerTitle}>Nova berba</Text>
      </View>

      {groves.length > 0 && (
        <>
          <Text style={styles.label}>Maslinik</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            <View style={styles.chipRow}>
              {groves.map((g) => (
                <Pressable
                  key={g.id}
                  style={[styles.chip, selectedGrove === g.id && styles.chipActive]}
                  onPress={() => setSelectedGrove(selectedGrove === g.id ? '' : g.id)}
                >
                  <Text style={[styles.chipText, selectedGrove === g.id && styles.chipTextActive]}>
                    {g.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </>
      )}

      <Text style={styles.label}>Metoda berbe</Text>
      <View style={styles.chipRow}>
        {HARVEST_METHODS.map((m) => (
          <Pressable
            key={m.key}
            style={[styles.chip, method === m.key && styles.chipActive]}
            onPress={() => setMethod(m.key)}
          >
            <Ionicons
              name={m.icon as any}
              size={14}
              color={method === m.key ? Colors.primary : Colors.textSecondary}
            />
            <Text style={[styles.chipText, method === m.key && styles.chipTextActive]}>
              {m.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Količina (kg) *</Text>
      <TextInput
        style={styles.input}
        value={quantityKg}
        onChangeText={setQuantityKg}
        placeholder="250"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Indeks zrelosti (0-7)</Text>
      <TextInput
        style={styles.input}
        value={ripenessIndex}
        onChangeText={setRipenessIndex}
        placeholder="3.5"
        keyboardType="numeric"
      />
      <Text style={styles.hint}>0 = zelene, 3.5 = šarene, 7 = potpuno crne</Text>

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Broj radnika</Text>
          <TextInput
            style={styles.input}
            value={workersCount}
            onChangeText={setWorkersCount}
            placeholder="4"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Sati rada</Text>
          <TextInput
            style={styles.input}
            value={hoursSpent}
            onChangeText={setHoursSpent}
            placeholder="6"
            keyboardType="numeric"
          />
        </View>
      </View>

      {harvests.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Prethodne berbe</Text>
          {harvests.slice(0, 5).map((h) => (
            <View key={h.id} style={styles.logRow}>
              <Ionicons name="nutrition" size={14} color={Colors.primary} />
              <Text style={styles.logText}>
                {new Date(h.harvested_at).toLocaleDateString('hr-HR')}
                {' · '}{h.quantity_kg} kg
                {h.harvest_method ? ` · ${getHarvestMethodLabel(h.harvest_method)}` : ''}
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
        placeholder="Kvaliteta plodova, vremenske prilike..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi berbu'}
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
  hint: { fontSize: FontSize.xs, color: Colors.textLight, marginTop: 2 },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: Spacing.md, fontSize: FontSize.md, color: Colors.text,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  halfField: { flex: 1 },
  chipScroll: { marginBottom: Spacing.xs },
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
